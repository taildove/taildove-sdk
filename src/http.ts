import { TaildoveApiError } from "./errors.js";
import type {
  PaginatedResponse,
  PaginationMeta,
  RateLimitInfo,
  RequestOptions,
  TaildoveClientOptions,
} from "./types.js";

interface ApiEnvelope<T> {
  data: T;
  meta?: unknown;
  errors?: string[];
  error?: string;
  domain_error?: string;
}

interface InternalRequestOptions extends RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: Record<string, unknown>;
  body?: unknown;
  retryable?: boolean;
}

const DEFAULT_BASE_URL = "https://app.taildove.com/api/v1";
const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_MAX_RETRIES = 2;
const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);

function parseRateLimit(headers: Headers): RateLimitInfo | undefined {
  const limitRaw = headers.get("x-ratelimit-limit");
  const remainingRaw = headers.get("x-ratelimit-remaining");
  const resetRaw = headers.get("x-ratelimit-reset");
  if (!limitRaw || !remainingRaw || !resetRaw) return undefined;

  const limit = Number(limitRaw);
  const remaining = Number(remainingRaw);
  const reset = Number(resetRaw);
  if (!Number.isFinite(limit) || !Number.isFinite(remaining) || !Number.isFinite(reset)) {
    return undefined;
  }
  return { limit, remaining, reset };
}

function parseRetryAfterSeconds(headers: Headers): number | undefined {
  const raw = headers.get("retry-after")?.trim();
  if (!raw) return undefined;

  const numeric = Number(raw);
  if (Number.isFinite(numeric) && numeric >= 0) {
    return numeric;
  }

  const parsedDate = Date.parse(raw);
  if (!Number.isNaN(parsedDate)) {
    return Math.max(0, Math.ceil((parsedDate - Date.now()) / 1000));
  }

  return undefined;
}

function normalizeApiKey(apiKey: string): string {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    throw new Error("Taildove API key is required.");
  }
  return trimmed;
}

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new DOMException("The operation was aborted.", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason ?? new DOMException("The operation was aborted.", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function buildRequestSignal(
  externalSignal: AbortSignal | undefined,
  timeoutMs: number,
): { signal: AbortSignal | undefined; cleanup: () => void } {
  if (timeoutMs <= 0 || !Number.isFinite(timeoutMs)) {
    return { signal: externalSignal, cleanup: () => {} };
  }

  const controller = new AbortController();
  const onExternalAbort = () => {
    controller.abort(
      externalSignal?.reason ?? new DOMException("The operation was aborted.", "AbortError"),
    );
  };

  if (externalSignal?.aborted) {
    onExternalAbort();
    return { signal: controller.signal, cleanup: () => {} };
  }

  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });
  const timer = setTimeout(() => {
    controller.abort(new DOMException("Taildove API request timed out.", "TimeoutError"));
  }, timeoutMs);

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      externalSignal?.removeEventListener("abort", onExternalAbort);
    },
  };
}

export class TaildoveHttpClient {
  private apiKey: string;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;
  private readonly defaultTimeoutMs: number;
  private readonly maxRetries: number;
  private readonly defaultHeaders: Record<string, string>;

  constructor(options: TaildoveClientOptions) {
    this.apiKey = normalizeApiKey(options.apiKey);
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.fetchImpl = options.fetch ?? fetch;
    this.defaultTimeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.maxRetries = Math.max(0, options.maxRetries ?? DEFAULT_MAX_RETRIES);
    this.defaultHeaders = { ...(options.headers ?? {}) };
  }

  setApiKey(apiKey: string): void {
    this.apiKey = normalizeApiKey(apiKey);
  }

  getAuthHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.apiKey}`,
    };
  }

  async requestRaw<T>(path: string, options: InternalRequestOptions = {}): Promise<T> {
    const method = options.method ?? "GET";
    const retryable =
      options.retryable ?? (method === "GET" || method === "PATCH" || method === "DELETE");

    const url = new URL(`${this.baseUrl}${path}`);
    if (options.query) {
      for (const [key, value] of Object.entries(options.query)) {
        if (value === undefined || value === null) continue;
        url.searchParams.set(key, String(value));
      }
    }

    const timeoutMs = options.timeoutMs ?? this.defaultTimeoutMs;
    const headers: Record<string, string> = {
      ...this.defaultHeaders,
      ...(options.headers ?? {}),
      ...this.getAuthHeaders(),
      Accept: "application/json",
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
    };
    const body = options.body !== undefined ? JSON.stringify(options.body) : undefined;

    let attempt = 0;
    while (true) {
      const { signal, cleanup } = buildRequestSignal(options.signal, timeoutMs);
      let response: Response;
      try {
        response = await this.fetchImpl(url.toString(), {
          method,
          headers,
          body,
          signal,
        });
      } catch (err) {
        cleanup();
        const isExternalAbort = options.signal?.aborted === true;
        if (!isExternalAbort && retryable && attempt < this.maxRetries) {
          attempt += 1;
          await sleepWithAbort(this.backoffMs(attempt), options.signal);
          continue;
        }
        throw err;
      }
      cleanup();

      if (response.status === 204) {
        return undefined as T;
      }

      const rateLimit = parseRateLimit(response.headers);
      const retryAfter = parseRetryAfterSeconds(response.headers);

      if (!response.ok) {
        if (retryable && attempt < this.maxRetries && RETRYABLE_STATUS_CODES.has(response.status)) {
          attempt += 1;
          const waitMs =
            response.status === 429 && retryAfter !== undefined
              ? Math.min(retryAfter * 1000, 30_000)
              : this.backoffMs(attempt);
          await sleepWithAbort(waitMs, options.signal);
          continue;
        }

        const payload = (await response.json().catch(() => null)) as ApiEnvelope<unknown> | null;
        const errors = Array.isArray(payload?.errors)
          ? payload.errors.map((e) => String(e))
          : payload?.error
            ? [String(payload.error)]
            : [];
        const message =
          errors.join(", ") || `Taildove API request failed with status ${response.status}`;

        throw new TaildoveApiError(message, {
          status: response.status,
          details: payload,
          errors,
          domainError: typeof payload?.domain_error === "string" ? payload.domain_error : undefined,
          retryAfter,
          rateLimit,
        });
      }

      const payload = (await response.json()) as T;
      return payload;
    }
  }

  async listData<T, M = PaginationMeta>(
    path: string,
    query?: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<PaginatedResponse<T, M>> {
    const response = await this.requestRaw<ApiEnvelope<T[]>>(path, {
      ...options,
      method: "GET",
      query,
    });
    return {
      data: response.data,
      meta: response.meta as M,
    };
  }

  async getData<T>(
    path: string,
    query?: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<T> {
    const response = await this.requestRaw<ApiEnvelope<T>>(path, {
      ...options,
      method: "GET",
      query,
    });
    return response.data;
  }

  async postData<T>(
    path: string,
    body: Record<string, unknown>,
    options?: RequestOptions & { wrap?: string; retryable?: boolean },
  ): Promise<T> {
    const response = await this.requestRaw<ApiEnvelope<T>>(path, {
      ...options,
      method: "POST",
      body: options?.wrap ? { [options.wrap]: body } : body,
      retryable: options?.retryable ?? false,
    });
    return response.data;
  }

  async patchData<T>(
    path: string,
    body: Record<string, unknown>,
    options?: RequestOptions & { wrap?: string },
  ): Promise<T> {
    const response = await this.requestRaw<ApiEnvelope<T>>(path, {
      ...options,
      method: "PATCH",
      body: options?.wrap ? { [options.wrap]: body } : body,
    });
    return response.data;
  }

  async delete(path: string, options?: RequestOptions): Promise<void> {
    await this.requestRaw<void>(path, {
      ...options,
      method: "DELETE",
    });
  }

  private backoffMs(attempt: number): number {
    return Math.min(250 * 2 ** (attempt - 1), 2000);
  }
}

