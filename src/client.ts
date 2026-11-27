import { TaildoveHttpClient } from "./http.js";
import { AccountsResource } from "./resources/accounts.js";
import { AnalyticsResource } from "./resources/analytics.js";
import { CampaignsResource } from "./resources/campaigns.js";
import { ContactsResource } from "./resources/contacts.js";
import { DomainsResource } from "./resources/domains.js";
import { EmailsResource } from "./resources/emails.js";
import { EventsResource } from "./resources/events.js";
import { SegmentsResource } from "./resources/segments.js";
import { SequencesResource } from "./resources/sequences.js";
import type {
  RequestOptions,
  SendEmailInput,
  SendEmailResponse,
  TaildoveClientOptions,
} from "./types.js";

export class TaildoveClient {
  readonly accounts: AccountsResource;
  readonly contacts: ContactsResource;
  readonly campaigns: CampaignsResource;
  readonly sequences: SequencesResource;
  readonly events: EventsResource;
  readonly segments: SegmentsResource;
  readonly domains: DomainsResource;
  readonly emails: EmailsResource;
  readonly analytics: AnalyticsResource;

  private readonly http: TaildoveHttpClient;

  constructor(options: TaildoveClientOptions | string) {
    const resolved = typeof options === "string" ? { apiKey: options } : options;
    this.http = new TaildoveHttpClient(resolved);

    this.accounts = new AccountsResource(this.http);
    this.contacts = new ContactsResource(this.http);
    this.campaigns = new CampaignsResource(this.http);
    this.sequences = new SequencesResource(this.http);
    this.events = new EventsResource(this.http);
    this.segments = new SegmentsResource(this.http);
    this.domains = new DomainsResource(this.http);
    this.emails = new EmailsResource(this.http);
    this.analytics = new AnalyticsResource(this.http);
  }

  send(input: SendEmailInput, options?: RequestOptions): Promise<SendEmailResponse> {
    return this.emails.send(input, options);
  }

  setApiKey(apiKey: string): void {
    this.http.setApiKey(apiKey);
  }

  getAuthHeaders(): Record<string, string> {
    return this.http.getAuthHeaders();
  }
}

export { TaildoveClient as Taildove };

export function createTaildoveClient(
  options: TaildoveClientOptions | string,
): TaildoveClient {
  return new TaildoveClient(options);
}

