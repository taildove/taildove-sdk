import type { TaildoveHttpClient } from "../http.js";
import type { RequestOptions, SendEmailInput, SendEmailResponse } from "../types.js";

export class EmailsResource {
  constructor(private readonly http: TaildoveHttpClient) {}

  send(
    input: SendEmailInput,
    options?: RequestOptions,
  ): Promise<SendEmailResponse> {
    return this.http.requestRaw<SendEmailResponse>("/send", {
      ...options,
      method: "POST",
      body: input,
      retryable: false,
    });
  }
}

