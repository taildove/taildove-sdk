import type { TaildoveHttpClient } from "../http.js";
import type { AnalyticsParams, AnalyticsReport, RequestOptions } from "../types.js";

export class AnalyticsResource {
  constructor(private readonly http: TaildoveHttpClient) {}

  get(
    params: AnalyticsParams = {},
    options?: RequestOptions,
  ): Promise<AnalyticsReport> {
    return this.http.getData<AnalyticsReport>(
      "/analytics",
      params as Record<string, unknown>,
      options,
    );
  }
}

