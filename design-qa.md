# Design QA: Compact Next-Cup Decision Journal

Date: 2026-08-08

## Comparison setup

- Selected target: `.design/next-cup-mobile-decision/selected-mobile-target.png`
- Final implementation capture: `.design/next-cup-mobile-decision/qa/implementation-mobile-final-pass.png`
- Same-frame comparison: `.design/next-cup-mobile-decision/qa/mobile-comparison-final.png`
- Primary viewport: 390×844
- Resilience checks: 320×720, 768×900, and 1440×1000

## Findings resolved

1. **P1 · Core information fell below the mobile decision viewport.** The first pass repeated the cup identity and source details in a second card, pushing the journal out of view. The mobile preview now keeps identity and sourced range in the forecast, collapses duplicate evidence, and retains the time controls plus save action before the journal.
2. **P1 · 320px header overflow.** The bedtime and theme controls extended 11px beyond the viewport. The mobile header now uses a 74px time field, a 44px theme target, and compact gaps; measured document width now equals the 320px viewport.
3. **P2 · Bedtime metrics wrapped awkwardly.** Added and projected values split across lines at 390px. Mobile metric sizing and no-wrap treatment now keep both values intact.
4. **P2 · Ambiguous curve labels in the visual target.** The generated target placed “with this cup” below the baseline. The implementation intentionally corrects this: dashed is baseline, solid plus band is with-cup, and the projected curve remains at or above baseline.

## Functional and accessibility evidence

- Save is idempotent by stable entry ID; Undo restores the unsaved preview; Edit updates the original ID without double-counting it in the projection.
- Now, Later, and Already had resolve to explicit timestamps with Today/Tomorrow/Yesterday labels; cross-midnight cases are unit tested.
- Resolved, clarification, unknown drink, invalid custom amount, manual reference, preview, saved, edit, and undo states were exercised in the browser.
- Visible mobile buttons measured 44–48px high; chart differences use solid/dashed line styles and direct text labels instead of color alone.
- No horizontal overflow at 320px, 390px, 768px, or desktop width. Reduced-motion and visible-focus rules remain in place.
- Desktop expands the same content into summary/chart columns and does not restore the previous evidence rail.

## Residual differences

- The implementation preserves the existing product's full interactive time mode selector instead of the visual target's single compact time chip.
- On a 390×844 viewport, the journal heading and first entry begin in the initial viewport; additional history remains below the fold to preserve 44px targets and readable functional text.

final result: passed
