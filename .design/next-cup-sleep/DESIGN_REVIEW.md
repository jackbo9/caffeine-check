# Design Review: Next Cup, Tonight's Sleep

Reviewed against: `.design/next-cup-sleep/DESIGN_BRIEF.md`

Philosophy: Warm Editorial Utility

Date: 2026-07-26

## Screenshots Captured

| Screenshot | Breakpoint/state | Description |
| --- | --- | --- |
| `screenshots/review-v2-empty-desktop-1280.jpg` | Desktop, empty | Thesis, context, empty forecast, and composer |
| `screenshots/review-v2-resolved-desktop-1280.jpg` | Desktop, resolved | Sourced interpretation and next-cup preview |
| `screenshots/review-v2-logged-desktop-1280.jpg` | Desktop, logged | Timestamped curve after confirmation |
| `screenshots/review-v2-logged-tablet-768.jpg` | Tablet, logged | Condensed editorial introduction and forecast |
| `screenshots/review-v2-logged-mobile-375.jpg` | Mobile, logged | Mobile-first hierarchy and forecast entry |
| `screenshots/review-v2-logged-dark-desktop-1280.jpg` | Desktop, dark | Warm-charcoal theme |
| `screenshots/review-v2-logged-dark-mobile-375.jpg` | Mobile, dark | Dark mobile composition |

## Summary

The implementation now expresses the brief's product thesis immediately and consistently. The desktop layout behaves like an editorial case-study spread rather than a centred phone mockup; mobile and tablet compress the supporting evidence so the actual decision tool appears in the first viewport. The core interaction visibly separates language interpretation, source-backed resolution, user confirmation, and the resulting time-based forecast.

The review found one mobile hierarchy issue during the first pass: the complete evidence rail pushed the tool below the initial viewport. This was corrected by reserving detailed evidence metrics and the AI contract block for the desktop rail while retaining the thesis and short explanation on smaller breakpoints.

## Must Fix

No broken core interaction, horizontal overflow, build failure, console error, or blocking accessibility issue was observed in the reviewed vertical slice.

## Should Fix in the Next Slice

1. **Logged-entry correction**: removal is supported, but changing time or dose requires removing and re-adding the entry. Add an edit flow only if correction testing shows meaningful friction.
2. **Catalog sourcing depth**: the Starbucks Americano entry has a manufacturer source; several broad category and brand references remain explicitly labelled project references. Expand sources before expanding catalog breadth.
3. **Model adapter evidence**: the current UI is intentionally labelled `local baseline`. A remote model should only be added with a separately measured extraction evaluation and server-side credential boundary.
4. **Full history insight**: the brief proposes a seven-day reflection only if it strengthens the sleep-decision thesis. The current slice remains day-local.

## Could Improve

1. Add a short case-study recording showing unknown → refusal, ambiguous → clarification, and resolved → curve.
2. Let the chart expose a selected point on keyboard focus if future usability testing shows that the textual summary is insufficient.
3. Add a maintained source-review date and stale-data indicator to each catalog record.
4. Evaluate whether bilingual interface copy is valuable; current bilingual support is intentionally limited to drink descriptions.

## What Works Well

- The large editorial headline and restrained utility column establish a memorable, project-specific identity.
- The forecast gives uncertainty the highest visual priority without making the screen feel clinical.
- The `local baseline` badge is more credible than the previous `AI · beta` claim.
- Sourced ranges, assumptions, clarification, manual entry, and preview all share one contract.
- Empty, resolved, clarification, unresolved, previewed, confirmed, and persisted states are distinct and understandable.
- The mobile view has no horizontal overflow; all inspected interactive controls are at least 44×44px.
- Inputs have programmatic labels, mode controls expose tab state, theme exposes pressed state, remove controls have contextual names, and the chart includes a text alternative.
- Light and dark themes preserve the warm editorial tone rather than using a simple inversion.
- Reduced-motion preferences disable nonessential transitions.

## Verification

- `npm test`: 3 files, 13 tests passed
- `npm run build`: production build passed
- Browser console: no errors or warnings in the reviewed flow
- Viewports inspected: 375×812, 768×1024, 1280×800
- States inspected: empty, resolved, clarification, confirmed/logged, manual fallback, light theme, dark theme
