# Vestaboard Brain — v1

Sources submit normalised events; the Brain decides what owns the board.
It does not scrape anything, poll anything, or know about any specific
integration (Curzon, Coming Home, WHOOP, deliveries). It only understands
priority, expiry, deduplication, and interruption rules.

This is a standalone Worker. **It does not touch `curzon-vestaboard` or
`coming-home`** — nothing about those two changes by deploying this.

## Why you're deploying this yourself

The Cloudflare MCP connector available in this session can read Workers
(list them, fetch their code) but has no tool to create/deploy a Worker,
create a Durable Object binding, or set a secret. So this couldn't be
pushed live automatically — the three commands below take a couple of
minutes.

## Deploy

```
cd vestaboard-brain
npx wrangler deploy
```

That's it for v1 in preview-only mode. `/events`, `/status`, `/preview`,
and `/diagnostics` all work immediately — nothing reaches the physical
board yet.

## Going live (optional, whenever you're ready)

```
npx wrangler secret put VESTABOARD_TOKEN
```

Paste the same Vestaboard token already used by `curzon-vestaboard` /
`coming-home` (from your Vestaboard account, not from either existing
Worker — secret values can't be read back out of Cloudflare). Once this
secret exists, any event that becomes the current display is written to
the physical Vestaboard the moment it's accepted, using the same
curtain/fast transition as the existing Workers.

## API

### `POST /events`

```json
{
  "source": "whoop",
  "type": "recovery_insight",
  "priority": 30,
  "expiresAt": "2026-08-23T09:00:00Z",
  "interruptible": true,
  "minDisplaySeconds": 8,
  "dedupeKey": "whoop-recovery-2026-08-22",
  "payload": {
    "lines": ["RECOVERY 92%", "YOU'RE FLYING TODAY"]
  }
}
```

- `source`, `type`, `priority`, `expiresAt`, `payload.lines` are required.
- `interruptible` defaults to `true`. Set `false` for a protected,
  user-triggered display (e.g. Coming Home) that routine content must not
  overwrite until it expires.
- `minDisplaySeconds` (default 8) is a grace period even for interruptible
  events — a higher-priority event can't bump it off within that window.
- `dedupeKey`, if given, suppresses a resubmission of the same key while
  the original hasn't expired — stops "still out for delivery" from
  re-announcing itself every ten minutes.
- `payload.lines` is up to 6 strings, one per Vestaboard row. Longer than
  22 characters gets hard-cut for now — smarter shortening (à la Curzon's
  `shortenTitle`) is a v2 concern once more sources exist to shape it
  around.

Response:

```json
{ "ok": true, "accepted": true, "willDisplay": true, "currentOwner": "whoop" }
```

### `GET /status`

Current display owner, since when, and what's queued behind it.

### `GET /preview`

Text-rendered 6×22 grid of whatever is currently "on the board" —
useful for checking a source's formatting before it ever reaches
`VESTABOARD_TOKEN`.

### `GET /diagnostics`

Last 50 accepted / rejected / queued / deduplicated / expired events,
each with a reason — answers "why isn't my event showing?" without
needing to guess.

## Try it (no RTT, no Vestaboard involved)

```
curl -X POST https://vestaboard-brain.<your-subdomain>.workers.dev/events \
  -H "Content-Type: application/json" \
  -d '{
    "source": "manual",
    "type": "test",
    "priority": 50,
    "expiresAt": "'"$(date -u -d '+5 minutes' +%Y-%m-%dT%H:%M:%SZ)"'",
    "payload": { "lines": ["HELLO BRAIN", "THIS IS A TEST"] }
  }'

curl https://vestaboard-brain.<your-subdomain>.workers.dev/preview
```

## What's deliberately not in v1

- No Curzon/Coming Home/WHOOP/deliveries integration — those keep writing
  directly to Vestaboard exactly as they do today, until you decide to
  migrate one across (see the handover's phased plan).
- No AI/LLM in the arbitration path — priority, expiry, dedup and
  interruption are all plain deterministic rules, per the handover's
  "automation vs intelligence" principle.
- No Cron Trigger — the Brain is purely reactive to `/events` right now.
  A periodic sweep isn't needed yet because every read path
  (`/status`, `/preview`, `/diagnostics`) sweeps expired events lazily
  before responding.
