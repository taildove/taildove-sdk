export { Taildove, TaildoveClient, createTaildoveClient } from "./client.js";
export { TaildoveApiError, type TaildoveApiErrorOptions } from "./errors.js";
export { AccountsResource } from "./resources/accounts.js";
export { AnalyticsResource } from "./resources/analytics.js";
export { CampaignsResource } from "./resources/campaigns.js";
export { ContactsResource } from "./resources/contacts.js";
export { DomainsResource } from "./resources/domains.js";
export { EmailsResource } from "./resources/emails.js";
export { EventsResource } from "./resources/events.js";
export { SegmentsResource } from "./resources/segments.js";
export { SequencesResource } from "./resources/sequences.js";
export type {
  Account,
  AccountUpdateInput,
  AnalyticsEmailFunnel,
  AnalyticsParams,
  AnalyticsReport,
  AnalyticsSequenceSummary,
  AnalyticsTimeSeriesPoint,
  Campaign,
  CampaignCreateInput,
  CampaignListParams,
  CampaignStatus,
  CampaignUpdateInput,
  Contact,
  ContactCreateInput,
  ContactListParams,
  ContactUpdateInput,
  DomainHealth,
  EventDefinition,
  EventListParams,
  EventTrackInput,
  EventTrackResponse,
  PaginatedResponse,
  PaginationMeta,
  RateLimitInfo,
  RequestOptions,
  Segment,
  SegmentListMeta,
  SegmentListParams,
  SendEmailInput,
  SendEmailResponse,
  Sequence,
  SequenceCreateInput,
  SequenceListParams,
  SequenceStatus,
  SequenceStep,
  SequenceStepInput,
  SequenceUpdateInput,
  TaildoveClientOptions,
} from "./types.js";

