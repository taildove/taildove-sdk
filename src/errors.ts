import type { RateLimitInfo } from "./types.js";

export interface TaildoveApiErrorOptions {
  status: number;
  details: unknown;
  errors?: string[];
  domainError?: string;
  retryAfter?: number;
  rateLimit?: RateLimitInfo;
}

export class TaildoveApiError extends Error {
  readonly status: number;
  readonly details: unknown;
  readonly errors: string[];
  readonly domainError?: string;
  readonly retryAfter?: number;
  readonly rateLimit?: RateLimitInfo;

  constructor(message: string, options: TaildoveApiErrorOptions) {
    super(message);
    this.name = "TaildoveApiError";
    this.status = options.status;
    this.details = options.details;
    this.errors = options.errors ?? [];
    this.domainError = options.domainError;
    this.retryAfter = options.retryAfter;
    this.rateLimit = options.rateLimit;
  }
}

