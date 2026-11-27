import type { TaildoveHttpClient } from "../http.js";
import type {
  PaginatedResponse,
  RequestOptions,
  Segment,
  SegmentListMeta,
  SegmentListParams,
} from "../types.js";

export class SegmentsResource {
  constructor(private readonly http: TaildoveHttpClient) {}

  list(
    params: SegmentListParams = {},
    options?: RequestOptions,
  ): Promise<PaginatedResponse<Segment, SegmentListMeta>> {
    return this.http.listData<Segment, SegmentListMeta>(
      "/segments",
      params as Record<string, unknown>,
      options,
    );
  }

  get(id: string, options?: RequestOptions): Promise<Segment> {
    return this.http.getData<Segment>(
      `/segments/${encodeURIComponent(id)}`,
      undefined,
      options,
    );
  }
}

