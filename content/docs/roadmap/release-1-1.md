---
title: Roadmap — Release 1.1
sub: Where we are, what ships, what is decided, what is next (updated 1 Dec 2026)
---

**Release 1.1** is the first release since the June build. It restores the AI (Gemini billing), makes the app bilingual (English / French), replaces "upload photos first" with a clothing library you can shop from in two minutes, and rebuilds the home screen and the look of the whole app to one design standard. The source of truth for engineers is `RELEASE-1.1-PLAN.md` in the project root; this page is the founder-level view.

## Where we are (1 Dec 2026)

| Workstream | Status |
|---|---|
| Gemini AI outage | **Fixed 25 Nov.** Prepaid credit on Patience's billing account. A daily health probe now emails the founders if billing, quota or the API key breaks again. |
| English / French | **Done.** 2,300+ strings, a language switch before sign-in and in Profile, French item names for every piece (existing pieces were translated in one pass). |
| Clothing library ("I have this") | **Live in the database.** 105 pieces, 1,268 colour variants, 25 essentials. Onboarding is a short "closet interview"; the full grid is one tap away. |
| "Create it" (describe a piece, we draw it) | **Done.** 1 coin per drawing, never automatic, cached drawings are free. |
| "Ask us to add it" | **Done.** Requests are stored, the team is emailed, demand is counted (see the runbook). |
| "Search the web" (Google Images · Jumia · boutiques · paste a link) | **Done in the app.** You pick a photo, we make our own product shot; the web photo is never kept. Shop APIs and brand partnerships are deferred, not dropped. |
| Models for try-on | **Done.** No photo of you yet? Outfits are shown on a model of your gender by default; add your photo any time. The old "starter wardrobe" (nine demo pieces) is retired. |
| Home screen | **Rebuilt.** Today's looks, one tap to wear, then Try on · Change · Worn. |
| Design standard | **Written and applied** (20 rules; the whole app audited in three waves). |
| Security and coin fixes | **6 fixed** (refunds on failed try-ons, scoped updates, webhook dedupe, URL allow-list). |
| Backend deploy / store builds | **Not yet.** Everything above is on the `release/1.1` branches, uncommitted until Ryan's go. |
| Admin (info@ mailbox, RevenueCat ownership, Google Workspace) | **Ryan, by ≈3 Dec.** |

## What ships in 1.1

1. French and English, switchable anywhere.
2. The clothing library, the closet interview at onboarding, "Create it", "Ask us to add it", "Search the web".
3. Models for try-on; no more empty try-on dead ends.
4. The new Home (today's outfit as a state machine: choosing → chosen → worn).
5. Redesigned tabs (large titles, one button language, warm garment tiles everywhere), every sheet on one component, dark mode checked throughout.
6. Gemini model updates (uploads and "Create it" on `gemini-nano-banana-2.1`; the retiring `gemini-2.5-flash` replaced).
7. The AI health alert, refunds on failed try-ons, and the other security fixes.

## Release order

1. Production database — **done** (migrations 005–009 applied).
2. Backend — commit `release/1.1`, deploy to Railway, set `ALERT_EMAILS` and `LIBRARY_REQUEST_EMAILS`.
3. App — version **1.1.0**, EAS store builds (native changes: web view, localisation, store review, a context-menu patch). **No over-the-air update onto 1.0.0.**
4. Submit — accept the Apple agreement, then iOS and Android.

## Timeline

| Week | Code | Founders |
|---|---|---|
| 25 Nov – 1 Dec | Everything in "What ships" built and checked on the simulator | Gemini credit confirmed; admin items started |
| 2 – 8 Dec | Final device pass (EN + FR, light + dark), backend deploy, store builds | Patience reviews the catalog (names, essentials, what is missing for Cameroon/Ghana) and tests on her phone |
| 9 – 15 Dec | Fixes from the founders' testing; backend French messages | Test in EN + FR |
| 16 – 22 Dec | Submission | Accept the Apple agreement; submit |
| January (1.2) | Patience's styling rules, shop partnerships and APIs, weather, ratings/learning, Cameroon mobile money, more models | |

## Open questions for the founders

1. Gemini credit: who funds it, monthly budget, auto-reload on or off?
2. Catalog review by Patience: the 105 pieces, the essentials, the French names, anything missing.
3. Try-on model switch to `nano-banana-2.1` after a test with a real face photo.
4. The iOS **16+** age rating that an unrestricted in-app web view implies, or a fixed list of shops.
5. Web adds cost about $0.05 each: how many free per day (proposed 15), then coins?
6. Submission target 19–22 Dec: still right?

## Costs to know

| Item | Cost |
|---|---|
| One upload grid or one "Create it" drawing | ≈ $0.03–0.04 |
| One try-on | ≈ $0.13 (5 coins) |
| Library images, one-off | ≈ $4.60 (spent) |
| French name backfill, one-off | fractions of a cent |
