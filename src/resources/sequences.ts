import type { TaildoveHttpClient } from "../http.js";
import type {
  PaginatedResponse,
  RequestOptions,
  Sequence,
  SequenceCreateInput,
  SequenceListParams,
  SequenceUpdateInput,
} from "../types.js";

export class SequencesResource {
  constructor(private readonly http: TaildoveHttpClient) {}

  list(
    params: SequenceListParams = {},
    options?: RequestOptions,
  ): Promise<PaginatedResponse<Sequence>> {
    return this.http.listData<Sequence>(
      "/sequences",
      params as Record<string, unknown>,
      options,
    );
  }

  get(id: string, options?: RequestOptions): Promise<Sequence> {
    return this.http.getData<Sequence>(
      `/sequences/${encodeURIComponent(id)}`,
      undefined,
      options,
    );
  }

  create(
    input: SequenceCreateInput,
    options?: RequestOptions,
  ): Promise<Sequence> {
    return this.http.postData<Sequence>(
      "/sequences",
      input as unknown as Record<string, unknown>,
      { ...options, wrap: "sequence" },
    );
  }

  update(
    id: string,
    input: SequenceUpdateInput,
    options?: RequestOptions,
  ): Promise<Sequence> {
    return this.http.patchData<Sequence>(
      `/sequences/${encodeURIComponent(id)}`,
      input as Record<string, unknown>,
      { ...options, wrap: "sequence" },
    );
  }

  delete(id: string, options?: RequestOptions): Promise<void> {
    return this.http.delete(`/sequences/${encodeURIComponent(id)}`, options);
  }
}

