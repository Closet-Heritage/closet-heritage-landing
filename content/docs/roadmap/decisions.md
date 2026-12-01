---
title: Decisions log
sub: Product and technical decisions, with dates, since the restoration
---

| Date | Decision | Why |
|---|---|---|
| 25 Nov 2026 | Gemini restored with prepaid credit on Patience's billing account; a daily health probe emails the founders on billing/quota/auth failures. | A silent 402 took the AI down for weeks. |
| 25 Nov | Release 1.1 = French + clothing library + fixes; admin work limited to info@, RevenueCat, Workspace. | Momentum on code; the rest is paperwork. |
| 25 Nov | Uploads and drawings move to `gemini-nano-banana-2.1`; `gemini-2.5-flash` replaced before its retirement. Try-on stays on the pro model until a real-face test. | Price and the retirement date. |
| 26 Nov | Recolouring edits the actual image pixels (lightness remap of a neutral base), not a database field. | "I meant literally changing the colour of the image." |
| 26 Nov | No image-search API (Google CSE closing, Bing retired, scrapers violate terms, Brave/Shopify forbid copying images). Instead: library + a premium in-app "Search the web" where the user picks, + "Create it". | Legal and quality. |
| 26 Nov | **No automatic AI generation on search.** "Create it" only on request and **always costs coins**; a cached drawing is free. | Cost control and honesty. |
| 26 Nov | Shop cards and APIs **deferred, not dropped**: later, create accounts, test free APIs, pursue brand partnerships (Claude drafts outreach, Ryan sends). Rule: only show what can be added. | "Don't scrap it, plan it." |
| 26 Nov | Onboarding = closet interview first, full grid one tap away. | Fastest route to a first outfit with real pieces. |
| 26 Nov | A written design standard, applied retroactively to everything built before it. | "Premium and undebatably great." |
| 26 Nov | Body font changed from Fira Code (monospace) to the platform sans. | It read as a terminal and made status lines overflow in French. |
| 26 Nov | "Ask us to add it" becomes a real request: stored, emailed, demand counted; vague text refused. | The button previously did nothing. |
| 26 Nov | Item names are returned in the request language; a French name is stored for every piece. | French users saw English captions. |
| 27 Nov | Home designed as a state machine: choosing → chosen (Try on · Change · Worn) → worn. | "When this happens, what next should happen?" |
| 27 Nov | **Models replace the starter wardrobe.** No photo → outfits shown on a model of the user's gender by default; the four persona photos are the launch models; a woman is offered women only. | The nine-piece demo wardrobe conflicted with the library; the photos were the useful part. |
| 27 Nov | Outfits are captioned by their pieces, never by the generator's style tag. | "Refined" tells the user nothing. |
| 1 Dec | Control panel: per-person logins (Patience, Ryan) stored hashed in the database, with lockout and a change-password page; the shared password remains only as a fallback. | Simple access for both founders without sharing one secret. |

## Still to decide

See the open questions on the Release 1.1 page.
