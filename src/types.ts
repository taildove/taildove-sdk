export interface PaginationMeta {
  current_page: number;
  total_pages: number;
  total_count: number;
  per_page: number;
}

export type SegmentListMeta = PaginationMeta | { total_count: number };

export interface PaginatedResponse<T, M = PaginationMeta> {
  data: T[];
  meta: M;
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
}

export interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
  headers?: Record<string, string>;
}

export interface TaildoveClientOptions {
  apiKey: string;
  baseUrl?: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
  maxRetries?: number;
  headers?: Record<string, string>;
}

export interface Account {
  id: string;
  domain: string | null;
  domain_verified: boolean;
  company_name: string | null;
  physical_address: string | null;
  currency: string | null;
  mail_from: string | null;
  reply_to: string | null;
  sending_paused: boolean;
  created_at: string | null;
  updated_at: string | null;
}

export interface AccountUpdateInput {
  company_name?: string | null;
  physical_address?: string | null;
  currency?: string;
  mail_from?: string | null;
  reply_to?: string | null;
}

export interface Contact {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  subscribed: boolean;
  bounced: boolean;
  source: string | null;
  tags: string[];
  custom_properties: Record<string, unknown>;
  created_at: string | null;
  updated_at: string | null;
}

export interface ContactListParams {
  page?: number;
  per_page?: number;
  q?: string;
  subscribed?: boolean;
  bounced?: boolean;
}

export interface ContactCreateInput {
  email: string;
  first_name?: string;
  last_name?: string;
  subscribed?: boolean;
  source?: string;
  tags?: string[];
  custom_properties?: Record<string, unknown>;
}

export type ContactUpdateInput = Partial<ContactCreateInput>;

export type CampaignStatus =
  | "draft"
  | "scheduled"
  | "sent"
  | "failed"
  | "approved"
  | "sending";

export interface Campaign {
  id: string;
  name: string | null;
  title: string | null;
  status: CampaignStatus | string;
  preview_text: string | null;
  reply_to: string | null;
  content: string | null;
  email_styles: string | null;
  emails_sent: number | null;
  emails_failed: number | null;
  total_recipients: number | null;
  unsubscribes_count: number | null;
  segment_ids: string[];
  audience_filters: Array<Record<string, unknown>>;
  send_at: string | null;
  sent_at: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface CampaignListParams {
  page?: number;
  per_page?: number;
  q?: string;
  status?: CampaignStatus | string;
}

export interface CampaignCreateInput {
  name: string;
  title: string;
  content: string;
  reply_to?: string;
  preview_text?: string;
  email_styles?: string;
  template_id?: string;
  send_at?: string;
  segment_ids?: string[];
  audience_filters?: Array<Record<string, unknown>>;
}

export type CampaignUpdateInput = Partial<CampaignCreateInput>;

export type SequenceStatus = "draft" | "active" | "paused" | "archived";

export interface SequenceStep {
  id: string;
  name: string | null;
  subject: string;
  preview_text: string | null;
  content: string | null;
  email_styles: string | null;
  position: number;
  delay_hours: number;
  delay_unit: string;
  trigger_type: string;
  trigger_config: Record<string, unknown>;
  step_kind: string;
  ab_test_enabled: boolean;
  ab_test_config: Record<string, unknown>;
  conditions: Array<Record<string, unknown>>;
  parent_step_id: string | null;
  branch_condition: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface Sequence {
  id: string;
  name: string;
  description: string | null;
  status: SequenceStatus | string;
  trigger_type: string;
  trigger_config: Record<string, unknown>;
  conditions: Array<Record<string, unknown>>;
  exit_conditions: Record<string, unknown> | Array<Record<string, unknown>>;
  primary_goal_id: string | null;
  goal_action: string | null;
  reply_to: string | null;
  sending_window: Record<string, unknown>;
  reentry_policy: Record<string, unknown>;
  workflow_layout: Record<string, unknown>;
  enrollments_count: number;
  created_at: string | null;
  updated_at: string | null;
  steps?: SequenceStep[];
}

export interface SequenceListParams {
  page?: number;
  per_page?: number;
  q?: string;
  status?: SequenceStatus | string;
}

export interface SequenceStepInput {
  id?: string;
  name?: string;
  subject: string;
  preview_text?: string;
  content?: string;
  email_styles?: string;
  position?: number;
  delay_hours?: number;
  delay_unit?: string;
  trigger_type?: string;
  trigger_config?: Record<string, unknown>;
  step_kind?: string;
  ab_test_enabled?: boolean;
  ab_test_config?: Record<string, unknown>;
  conditions?: Array<Record<string, unknown>>;
  parent_step_id?: string | null;
  branch_condition?: string | null;
  _destroy?: boolean;
}

export interface SequenceCreateInput {
  name: string;
  description?: string;
  trigger_type?: string;
  trigger_config?: Record<string, unknown>;
  conditions?: Array<Record<string, unknown>>;
  exit_conditions?: Record<string, unknown> | Array<Record<string, unknown>>;
  primary_goal_id?: string | null;
  goal_action?: string;
  reply_to?: string | null;
  sending_window?: Record<string, unknown>;
  reentry_policy?: Record<string, unknown>;
  workflow_layout?: Record<string, unknown>;
  steps?: SequenceStepInput[];
}

export type SequenceUpdateInput = Partial<SequenceCreateInput> & {
  status?: SequenceStatus;
};

export interface EventDefinition {
  id: string;
  name: string;
  description: string | null;
  schema: unknown[];
  status: "configured" | "observed";
  source: string | null;
  occurrences_count: number;
}

export interface EventListParams {
  archived?: boolean;
}

export interface EventTrackInput {
  event: string;
  email?: string;
  contact_id?: string;
  external_id?: string;
  idempotency_key?: string;
  occurred_at?: string;
  contact?: { external_id?: string };
  properties?: Record<string, unknown>;
}

export interface EventTrackResponse {
  id: string;
  status: "created" | "duplicate_ignored";
}

export interface Segment {
  id: string;
  name: string;
  contact_count: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface SegmentListParams {
  page?: number;
  per_page?: number;
}

export interface DomainHealth {
  domain: string | null;
  status: "verified" | "unverified";
  spf: "valid" | "invalid" | "unknown";
  dkim: "valid" | "unknown";
  dmarc: "valid" | "unknown";
  reputation: number;
}

export interface SendEmailInput {
  to: string;
  template_id: string;
  from?: string;
  subject?: string;
  variables?: Record<string, unknown>;
}

export interface SendEmailResponse {
  id: string;
  status: "queued";
  queued_at: string;
}

export interface AnalyticsParams {
  range?: number;
}

export interface AnalyticsEmailFunnel {
  sent: number;
  delivered: number;
  opens: number;
  clicks: number;
  delivery_rate: number;
  open_rate: number;
  click_rate: number;
}

export interface AnalyticsTimeSeriesPoint {
  date: string;
  enrolled: number;
}

export interface AnalyticsSequenceSummary {
  id: string;
  name: string;
  status: SequenceStatus | string;
  total_enrolled: number;
  completion_rate: number;
  open_rate: number;
  click_rate: number;
}

export interface AnalyticsReport {
  workspace: {
    name: string | null | undefined;
    domain: string | null;
  };
  metrics: {
    total_contacts: number;
    total_campaigns: number;
    total_sequences: number;
    active_sequences: number;
    email_funnel: AnalyticsEmailFunnel;
  };
  time_series: AnalyticsTimeSeriesPoint[];
  top_sequences: AnalyticsSequenceSummary[];
  analytics_range: number;
}

