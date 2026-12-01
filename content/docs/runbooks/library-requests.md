---
title: Handle a library request
sub: A user tapped "Ask us to add it" — where it lands and how to add the piece
---

When the clothing library has no match, a user can describe the piece and ask us to add it. Since 26 Nov 2026 that is a real request.

## Where it lands

1. **Email** to `LIBRARY_REQUEST_EMAILS` (falls back to `ALERT_EMAILS`), subject `Library request: "…"`, with the description, who wears it, language, what the user searched for, what the app parsed (colour, print, kind) and how many different users have asked for the same thing.
2. **Supabase → Table editor → `catalog_requests`**, `status = new`. The view **`catalog_requests_popular`** ranks open requests by number of users.
3. **PostHog** event `library_request_submitted`.

Vague text ("zzqx") is refused by the API before it gets here; repeats by the same user do not email twice.

## Triage

- Set `status` to **planned** when we decide to draw it, **declined** with a short `team_note` when we will not (keep it polite; the user never sees the note today).
- Prefer pieces several users asked for (the view), then pieces that fill a gap for Cameroon/Ghana dress.

## Add the piece to the library

1. In `ch-backend-main/src/data/catalog.ts`, add an entry (sku, names EN/FR, group, category, occasions, seasons, essential flag, colour keys). Keep names short, Title Case in English, noun first in French.
2. Generate and preview: `npx tsx scripts/seed-catalog.ts --phase=generate --sku=<sku>` then `--phase=preview` (opens a contact sheet). About $0.03 per base image.
3. Publish: `npx tsx scripts/seed-catalog.ts --phase=publish --sku=<sku>` (idempotent; re-run on a network blip).
4. Back in `catalog_requests`, set `status = added` and `catalog_sku_id = <sku>`.

The app's library refreshes within ten minutes (ETag cache). Users who asked are not notified automatically yet; a "your piece is in" push is on the 1.2 list.
