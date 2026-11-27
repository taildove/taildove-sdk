import type { TaildoveHttpClient } from "../http.js";
import type { DomainHealth, RequestOptions } from "../types.js";

export class DomainsResource {
  constructor(private readonly http: TaildoveHttpClient) {}

  list(options?: RequestOptions): Promise<DomainHealth[]> {
    return this.http.getData<DomainHealth[]>("/domains", undefined, options);
  }
}

