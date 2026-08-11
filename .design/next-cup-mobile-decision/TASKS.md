# Build Tasks: Compact Next-Cup Decision Journal

Generated from: `.design/next-cup-mobile-decision/DESIGN_BRIEF.md`
Date: 2026-08-08

## Foundation

- [x] **Lift the preview candidate into the app shell**: Modify `DrinkComposer` and `App` so a resolved candidate can drive the forecast without entering storage, with a stable ID and duplicate-save protection. _Modifies existing components and reuses `DrinkEntry`, resolver, storage, and caffeine math._
- [x] **Formalize decision time modes**: Add Now/Later/Already-had timestamp resolution with explicit Today/Tomorrow/Yesterday labels and tests for future and cross-midnight cases. _Modifies `DrinkComposer`; creates a small tested time helper._

## Core UI

- [x] **Build the compact preview decision surface**: Modify `ForecastPanel` to show `Not saved`, cup identity, added-at-bedtime, projected total, and saved-state feedback while reusing the current range language. _Depends on lifted preview candidate._
- [x] **Make the chart compare baseline and projection directly**: Modify `CaffeineChart` to render correct direct labels, mg ticks, cup marker, and line styles where projected is never below baseline. _Reuses existing curve math and SVG chart._
- [x] **Turn history into a compact corrective journal**: Modify `DayHistory` into hairline rows with the latest cups visible, edit/remove controls, and an Undo region. _Reuses existing entries and active calculations._

## Interactions & States

- [x] **Make save, undo, and edit non-destructive**: Modify `App` state handlers so save is idempotent, Undo restores the preview/input, and editing updates the same ID without double-counting. _Modifies existing local state and persistence._
- [x] **Preserve clarification and refusal paths**: Verify resolved, one-question clarification, unknown-label fallback, invalid amount, manual reference, preview, saving, saved, edit, and undo states remain reachable. _Modifies `DrinkComposer` state presentation only where needed._

## Responsive & Polish

- [x] **Implement the 390×844 mobile-first composition**: Modify `styles.css` so all core decision information fits one mobile viewport with 14px functional text, 44px targets, a 170–190px chart, and collapsed evidence/method content. _Reuses and retunes existing Warm Editorial Utility tokens._
- [x] **Expand into the desktop ledger**: At 1100px+, use summary/chart columns and hairline history rows without restoring the giant evidence rail. _Modifies existing desktop media query._
- [x] **Accessibility pass**: Verify keyboard completion, visible focus, live save/undo feedback, 200% zoom, non-color chart distinctions, labels, and reduced motion. _Modifies all affected components and tokens._

## Verification

- [x] **Automated verification**: Run unit tests and production build; add tests for time resolution and idempotent update behavior where logic is extracted.
- [x] **Design QA**: Compare the rendered 390×844 preview state against `selected-mobile-target.png`, fix P0/P1/P2 issues, and save `design-qa.md` with `final result: passed`.
