import type { TaildoveHttpClient } from "../http.js";
import type {
  Campaign,
  CampaignCreateInput,
  CampaignListParams,
  CampaignUpdateInput,
  PaginatedResponse,
  RequestOptions,
} from "../types.js";

export class CampaignsResource {
  constructor(private readonly http: TaildoveHttpClient) {}

  list(
    params: CampaignListParams = {},
    options?: RequestOptions,
  ): Promise<PaginatedResponse<Campaign>> {
    return this.http.listData<Campaign>(
      "/campaigns",
      params as Record<string, unknown>,
      options,
    );
  }

  get(id: string, options?: RequestOptions): Promise<Campaign> {
    return this.http.getData<Campaign>(
      `/campaigns/${encodeURIComponent(id)}`,
      undefined,
      options,
    );
  }

  create(
    input: CampaignCreateInput,
    options?: RequestOptions,
  ): Promise<Campaign> {
    return this.http.postData<Campaign>(
      "/campaigns",
      input as unknown as Record<string, unknown>,
      { ...options, wrap: "campaign" },
    );
  }

  update(
    id: string,
    input: CampaignUpdateInput,
    options?: RequestOptions,
  ): Promise<Campaign> {
    return this.http.patchData<Campaign>(
      `/campaigns/${encodeURIComponent(id)}`,
      input as Record<string, unknown>,
      { ...options, wrap: "campaign" },
    );
  }

  delete(id: string, options?: RequestOptions): Promise<void> {
    return this.http.delete(`/campaigns/${encodeURIComponent(id)}`, options);
  }
}

