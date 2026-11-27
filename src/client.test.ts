import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  Taildove,
  TaildoveApiError,
  createTaildoveClient,
} from "./index.js";

type CapturedCall = {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: unknown;
};

function mockFetch(
  handler: (call: CapturedCall, attempt: number) => Response | Promise<Response>,
) {
  const calls: CapturedCall[] = [];
  let attempt = 0;

  const fetchImpl: typeof fetch = async (input, init) => {
    attempt += 1;
    const headers: Record<string, string> = {};
    if (init?.headers) {
      for (const [k, v] of Object.entries(init.headers as Record<string, string>)) {
        headers[k.toLowerCase()] = v;
      }
    }
    const rawBody = typeof init?.body === "string" ? init.body : undefined;
    const call: CapturedCall = {
      url: String(input),
      method: init?.method ?? "GET",
      headers,
      body: rawBody ? JSON.parse(rawBody) : undefined,
    };
    calls.push(call);
    return handler(call, attempt);
  };

  return { fetchImpl, calls };
}

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      ...headers,
    },
  });
}

describe("taildove TypeScript SDK", () => {
  it("validates non-empty apiKey and manages auth headers", () => {
    assert.throws(() => createTaildoveClient("   "), /API key is required/i);

    const client = new Taildove("hz_initial");
    assert.deepEqual(client.getAuthHeaders(), {
      Authorization: "Bearer hz_initial",
    });

    client.setApiKey("  hz_rotated  ");
    assert.deepEqual(client.getAuthHeaders(), {
      Authorization: "Bearer hz_rotated",
    });
  });

  it("handles enveloped accounts, contacts, campaigns, sequences, segments, domains, and analytics", async () => {
    const { fetchImpl, calls } = mockFetch((call) => {
      if (call.url.endsWith("/me") && call.method === "GET") {
        return jsonResponse({ data: { id: "acc_1", domain: "mail.acme.com", domain_verified: true } });
      }
      if (call.url.endsWith("/accounts/acc%2F1") && call.method === "PATCH") {
        return jsonResponse({ data: { id: "acc/1", company_name: "Acme Inc" } });
      }
      if (call.url.includes("/contacts?") && call.method === "GET") {
        return jsonResponse({
          data: [{ id: "c_1", email: "jane@acme.com" }],
          meta: { current_page: 1, total_pages: 1, total_count: 1, per_page: 10 },
        });
      }
      if (call.url.endsWith("/contacts") && call.method === "POST") {
        return jsonResponse({ data: { id: "c_2", email: "bob@acme.com", tags: ["vip"] } }, 201);
      }
      if (call.url.endsWith("/campaigns") && call.method === "POST") {
        return jsonResponse({ data: { id: "cmp_1", status: "draft" } }, 201);
      }
      if (call.url.endsWith("/sequences/seq_1") && call.method === "PATCH") {
        return jsonResponse({ data: { id: "seq_1", status: "active" } });
      }
      if (call.url.endsWith("/segments") && call.method === "GET") {
        return jsonResponse({
          data: [{ id: "seg_1", name: "Active", contact_count: 12 }],
          meta: { total_count: 1 },
        });
      }
      if (call.url.endsWith("/domains") && call.method === "GET") {
        return jsonResponse({
          data: [{ domain: "mail.acme.com", status: "verified", spf: "valid", dkim: "valid", dmarc: "valid", reputation: 98 }],
        });
      }
      if (call.url.endsWith("/analytics?range=14") && call.method === "GET") {
        return jsonResponse({
          data: {
            workspace: { name: "Acme", domain: "mail.acme.com" },
            metrics: { total_contacts: 1, total_campaigns: 1, total_sequences: 1, active_sequences: 1, email_funnel: { sent: 10, delivered: 10, opens: 5, clicks: 2, delivery_rate: 100, open_rate: 50, click_rate: 20 } },
            time_series: [],
            top_sequences: [],
            analytics_range: 14,
          },
        });
      }
      if (call.url.endsWith("/contacts/c_2") && call.method === "DELETE") {
        return new Response(null, { status: 204 });
      }
      throw new Error(`Unexpected call: ${call.method} ${call.url}`);
    });

    const client = createTaildoveClient({
      apiKey: "hz_test",
      baseUrl: "https://api.example.test/api/v1/",
      fetch: fetchImpl,
    });

    const me = await client.accounts.me();
    assert.equal(me.id, "acc_1");

    const updatedAcct = await client.accounts.update("acc/1", { company_name: "Acme Inc" });
    assert.equal(updatedAcct.company_name, "Acme Inc");

    const listedContacts = await client.contacts.list({ q: "jane", per_page: 10, subscribed: true });
    assert.equal(listedContacts.data[0]?.email, "jane@acme.com");
    assert.equal(listedContacts.meta.total_count, 1);

    const createdContact = await client.contacts.create({
      email: "bob@acme.com",
      tags: ["vip"],
    });
    assert.equal(createdContact.id, "c_2");

    const campaign = await client.campaigns.create({
      name: "Launch",
      title: "Hello",
      content: "<p>Hi</p>",
    });
    assert.equal(campaign.id, "cmp_1");

    const sequence = await client.sequences.update("seq_1", { status: "active" });
    assert.equal(sequence.status, "active");

    const segments = await client.segments.list();
    assert.equal(segments.data[0]?.name, "Active");
    assert.equal(segments.meta.total_count, 1);

    const domains = await client.domains.list();
    assert.equal(domains[0]?.reputation, 98);

    const report = await client.analytics.get({ range: 14 });
    assert.equal(report.analytics_range, 14);

    await client.contacts.delete("c_2");

    assert.equal(calls.find((c) => c.url.endsWith("/campaigns"))?.body && typeof calls.find((c) => c.url.endsWith("/campaigns"))?.body, "object");
    assert.deepEqual(calls.find((c) => c.url.endsWith("/campaigns"))?.body, {
      campaign: { name: "Launch", title: "Hello", content: "<p>Hi</p>" },
    });
    assert.deepEqual(calls.find((c) => c.url.endsWith("/sequences/seq_1"))?.body, {
      sequence: { status: "active" },
    });
    assert.deepEqual(calls.find((c) => c.method === "POST" && c.url.endsWith("/contacts"))?.body, {
      email: "bob@acme.com",
      tags: ["vip"],
    });
  });

  it("handles raw (non-enveloped) responses for events and transactional sends", async () => {
    const { fetchImpl } = mockFetch((call) => {
      if (call.url.endsWith("/events") && call.method === "GET") {
        return jsonResponse([
          { id: "ev_1", name: "signup", description: null, schema: [], status: "observed", source: "api", occurrences_count: 4 },
        ]);
      }
      if (call.url.endsWith("/events") && call.method === "POST") {
        return jsonResponse({ id: "occ_1", status: "created" }, 201);
      }
      if (call.url.endsWith("/send") && call.method === "POST") {
        return jsonResponse(
          { id: "msg_abc", status: "queued", queued_at: "2026-11-26T00:00:00Z" },
          202,
        );
      }
      throw new Error(`Unexpected call: ${call.method} ${call.url}`);
    });

    const client = createTaildoveClient({ apiKey: "hz_test", fetch: fetchImpl });

    const events = await client.events.list();
    assert.equal(events[0]?.name, "signup");

    const tracked = await client.events.track({
      event: "signup",
      email: "jane@acme.com",
    });
    assert.deepEqual(tracked, { id: "occ_1", status: "created" });

    const sent = await client.send({
      to: "jane@acme.com",
      template_id: "tmpl_1",
      variables: { name: "Jane" },
    });
    assert.equal(sent.id, "msg_abc");
    assert.equal(sent.status, "queued");
  });

  it("paginates all contacts with contacts.listAll()", async () => {
    const { fetchImpl } = mockFetch((call) => {
      const page = new URL(call.url).searchParams.get("page");
      if (page === "1") {
        return jsonResponse({
          data: [{ id: "1", email: "a@acme.com" }, { id: "2", email: "b@acme.com" }],
          meta: { current_page: 1, total_pages: 2, total_count: 3, per_page: 2 },
        });
      }
      return jsonResponse({
        data: [{ id: "3", email: "c@acme.com" }],
        meta: { current_page: 2, total_pages: 2, total_count: 3, per_page: 2 },
      });
    });

    const client = createTaildoveClient({ apiKey: "hz_test", fetch: fetchImpl });
    const emails: string[] = [];
    for await (const contact of client.contacts.listAll({ per_page: 2 })) {
      emails.push(contact.email);
    }

    assert.deepEqual(emails, ["a@acme.com", "b@acme.com", "c@acme.com"]);
  });

  it("extracts domainError, retryAfter, and rateLimit metadata into TaildoveApiError", async () => {
    const { fetchImpl } = mockFetch(() =>
      jsonResponse(
        {
          errors: ["Email domain fake.invalid has no MX record"],
          domain_error: "no_mx",
        },
        422,
        {
          "x-ratelimit-limit": "1000",
          "x-ratelimit-remaining": "999",
          "x-ratelimit-reset": "1795556400",
          "retry-after": "60",
        },
      ),
    );

    const client = createTaildoveClient({ apiKey: "hz_test", fetch: fetchImpl, maxRetries: 0 });
    await assert.rejects(
      () => client.contacts.create({ email: "bad@fake.invalid" }),
      (err: unknown) => {
        if (!(err instanceof TaildoveApiError)) return false;
        assert.equal(err.status, 422);
        assert.equal(err.domainError, "no_mx");
        assert.equal(err.retryAfter, 60);
        assert.deepEqual(err.errors, ["Email domain fake.invalid has no MX record"]);
        assert.deepEqual(err.rateLimit, {
          limit: 1000,
          remaining: 999,
          reset: 1795556400,
        });
        return true;
      },
    );
  });

  it("retries idempotent requests on 429/503 but never retries non-idempotent POST /send", async () => {
    const { fetchImpl: retryFetch, calls: retryCalls } = mockFetch((_call, attempt) => {
      if (attempt === 1) {
        return jsonResponse(
          { error: "Rate limited" },
          429,
          { "retry-after": "0" },
        );
      }
      return jsonResponse({ id: "occ_idem", status: "created" }, 201);
    });

    const retryClient = createTaildoveClient({
      apiKey: "hz_test",
      fetch: retryFetch,
      maxRetries: 2,
    });
    const ev = await retryClient.events.track({
      event: "order.paid",
      email: "buyer@acme.com",
      idempotency_key: "ord_123",
    });
    assert.equal(ev.id, "occ_idem");
    assert.equal(retryCalls.length, 2);

    const { fetchImpl: sendFetch, calls: sendCalls } = mockFetch(() =>
      jsonResponse({ error: "Upstream unavailable" }, 503),
    );
    const sendClient = createTaildoveClient({
      apiKey: "hz_test",
      fetch: sendFetch,
      maxRetries: 3,
    });
    await assert.rejects(
      () => sendClient.emails.send({ to: "u@acme.com", template_id: "t_1" }),
      (err: unknown) => err instanceof TaildoveApiError && err.status === 503,
    );
    assert.equal(sendCalls.length, 1);
  });
});
