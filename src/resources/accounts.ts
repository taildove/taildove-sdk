import type { TaildoveHttpClient } from "../http.js";
import type { Account, AccountUpdateInput, RequestOptions } from "../types.js";

export class AccountsResource {
  constructor(private readonly http: TaildoveHttpClient) {}

  me(options?: RequestOptions): Promise<Account> {
    return this.http.getData<Account>("/me", undefined, options);
  }

  get(id: string, options?: RequestOptions): Promise<Account> {
    return this.http.getData<Account>(
      `/accounts/${encodeURIComponent(id)}`,
      undefined,
      options,
    );
  }

  update(
    id: string,
    input: AccountUpdateInput,
    options?: RequestOptions,
  ): Promise<Account> {
    return this.http.patchData<Account>(
      `/accounts/${encodeURIComponent(id)}`,
      input as Record<string, unknown>,
      options,
    );
  }
}

