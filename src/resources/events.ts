import type { TaildoveHttpClient } from "../http.js";
import type {
  EventDefinition,
  EventListParams,
  EventTrackInput,
  EventTrackResponse,
  RequestOptions,
} from "../types.js";

export class EventsResource {
  constructor(private readonly http: TaildoveHttpClient) {}

  list(
    params: EventListParams = {},
    options?: RequestOptions,
  ): Promise<EventDefinition[]> {
    return this.http.requestRaw<EventDefinition[]>("/events", {
      ...options,
      method: "GET",
      query: params as Record<string, unknown>,
    });
  }

  track(
    input: EventTrackInput,
    options?: RequestOptions,
  ): Promise<EventTrackResponse> {
    return this.http.requestRaw<EventTrackResponse>("/events", {
      ...options,
      method: "POST",
      body: input,
      retryable: Boolean(input.idempotency_key),
    });
  }
}

