---
title: Design standard (summary)
sub: The 20 rules every screen is held to — full text in closet-heritage-app/DESIGN-STANDARD.md
---

Written 26 Nov 2026 after the founders' verdict that the app looked "cookie-cutter". Apple is the reference. The full document (principles, foundations, motion, haptics, states, copy, accessibility, review checklist, house conventions) lives in the app repo; this is the short version.

## Principles

1. **The garment is the interface.** Pictures first, chrome last; at least four full garment tiles above the fold.
2. **One primary action per screen**, cream and square. Secondary actions are underlined ink text. Never two filled buttons side by side, never accent-filled, never white text on a button.
3. **Reflect understanding.** If the user typed "green ankara peplum top", the green swatch is already selected and the palette is hidden behind "Colour · optional".
4. **Design the state machine before the screen.** List the states, what the user wants in each, and what the *next* state looks like. A decided state is visibly different and usually smaller.
5. **Chrome budget.** One compact bar that scrolls away, at most one sticky row, at most one bottom element.
6. **Type.** Playfair Display for titles; the platform sans for body (Fira Code, a monospace, was removed on 26 Nov); 11 pt uppercase eyebrows.
7. **Sheets** all use one component: safe-area top inset, keyboard-aware, handle visible, title left-aligned with no glyph beside it, one primary at the bottom.
8. **Warm garment tile** (`#F5EDE7` light, `#3A312C` dark) everywhere a piece appears.
9. **Haptics vocabulary:** selection on chips and swatches, light on picks and saves, success once per completed task, warning when something is refused, nothing on network errors.
10. **States every screen designs:** empty (content, not a box), loading (skeleton shaped like the content), error (one sentence + Retry), offline, zero results (closest matches + a way to create).
11. **Copy:** titles of three words or fewer, one body line, numbers over adjectives, French with "vous".
12. **Accessibility:** roles and states on every control, 44 pt targets, reduced motion respected.

## Rules added from founder feedback

- No automatic AI generation on search; generation always costs coins.
- Options cards (grouped rows with an icon tile, a one-line promise and a cost pill) for "ways forward".
- Request sheets refuse words we cannot act on and keep every outcome inside the sheet.
- Try-on never gates on a photo: a model of the user's gender is the default.
- A header bar with nothing in it takes no space; it fades in once the title scrolls away.

## How it is enforced

Every screen built since 26 Nov was checked against the review checklist on the iPhone 16 Pro simulator in light and dark, English and French, with screenshots saved under `research/<date>/simulator/`. Older screens were brought up in three waves (A: Home and tab bar; B: 34 files of buttons and colours; C: tab headers, profile sheets, offline banner, onboarding).
