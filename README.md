# taildove

Official zero-dependency TypeScript SDK for the Taildove email marketing and transactional API (`/api/v1`).

Works in Node.js 18+, Bun, Deno, Cloudflare Workers, and modern browsers.

## Installation

```bash
npm install taildove
# or
pnpm add taildove
```

## Quickstart

```ts
import { Taildove } from "taildove";

const taildove = new Taildove({
  apiKey: process.env.TAILDOVE_API_KEY!,
});

// Send a transactional email
await taildove.emails.send({
  to: "user@example.com",
  template_id: "tmpl_welcome",
  variables: { first_name: "Jane" },
});

// Upsert/create a contact
const contact = await taildove.contacts.create({
  email: "jane@example.com",
  first_name: "Jane",
  tags: ["newsletter"],
});

// Track an automation event (with optional idempotency key)
await taildove.events.track({
  event: "user.signed_up",
  email: "jane@example.com",
  idempotency_key: `signup_${contact.id}`,
  properties: { plan: "Pro" },
});
```

## Resources

- `taildove.emails.send(input)` (alias `taildove.send(input)`) — `POST /send`
- `taildove.contacts` — `list`, `listAll` (async generator), `get`, `create`, `update`, `delete`
- `taildove.campaigns` — `list`, `get`, `create`, `update`, `delete`
- `taildove.sequences` — `list`, `get`, `create`, `update`, `delete`
- `taildove.events` — `list`, `track`
- `taildove.segments` — `list`, `get`
- `taildove.domains` — `list`
- `taildove.accounts` — `me`, `get`, `update`
- `taildove.analytics` — `get`

## Publishing (Monorepo)

```bash
pnpm --filter taildove build
pnpm --filter taildove check-types
pnpm --filter taildove test
cd packages/sdk && npm publish --access public
```

