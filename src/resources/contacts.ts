import type { TaildoveHttpClient } from "../http.js";
import type {
  Contact,
  ContactCreateInput,
  ContactListParams,
  ContactUpdateInput,
  PaginatedResponse,
  RequestOptions,
} from "../types.js";

export class ContactsResource {
  constructor(private readonly http: TaildoveHttpClient) {}

  list(
    params: ContactListParams = {},
    options?: RequestOptions,
  ): Promise<PaginatedResponse<Contact>> {
    return this.http.listData<Contact>(
      "/contacts",
      params as Record<string, unknown>,
      options,
    );
  }

  async *listAll(
    params: ContactListParams = {},
    options?: RequestOptions,
  ): AsyncGenerator<Contact, void, void> {
    let page = params.page ?? 1;
    while (true) {
      const response = await this.list({ ...params, page }, options);
      for (const contact of response.data) {
        yield contact;
      }
      const totalPages = response.meta?.total_pages ?? page;
      if (response.data.length === 0 || page >= totalPages) {
        break;
      }
      page += 1;
    }
  }

  get(id: string, options?: RequestOptions): Promise<Contact> {
    return this.http.getData<Contact>(
      `/contacts/${encodeURIComponent(id)}`,
      undefined,
      options,
    );
  }

  create(input: ContactCreateInput, options?: RequestOptions): Promise<Contact> {
    return this.http.postData<Contact>(
      "/contacts",
      input as unknown as Record<string, unknown>,
      options,
    );
  }

  update(
    id: string,
    input: ContactUpdateInput,
    options?: RequestOptions,
  ): Promise<Contact> {
    return this.http.patchData<Contact>(
      `/contacts/${encodeURIComponent(id)}`,
      input as Record<string, unknown>,
      options,
    );
  }

  delete(id: string, options?: RequestOptions): Promise<void> {
    return this.http.delete(`/contacts/${encodeURIComponent(id)}`, options);
  }
}

