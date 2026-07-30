# UX/UI Audit — Round 2

Date: 2026-07-26

Mode: Combined UX and accessibility review

Scope: first visit → describe a drink → clarify or refuse unknown data → review the estimate → add the drink → inspect and correct today's record

## User goal and accessibility target

The primary user goal is to decide whether a specific next cup fits the sleep outcome they want tonight. The interface should expose uncertainty before saving anything, keep the proposed cup distinct from recorded history, and remain understandable with keyboard and screen-reader navigation.

This is a focused product experiment, not a medical product. The review checks likely accessibility risks and semantic quality, but does not claim full WCAG conformance.

## Strengths retained

- The product has one clear thesis: the next cup should be evaluated against tonight, not against a gamified consumption score.
- Unknown drinks do not receive invented caffeine values.
- Ambiguous descriptions produce a useful clarification step.
- Caffeine estimates retain source and assumption information.
- Recorded data remains local and can be removed.
- Controls use visible labels, strong focus treatment, and touch-friendly sizing.
- Light and dark themes preserve the same hierarchy and interaction path.

## UX risks found

### Structural

1. The first action appeared after an empty forecast. A technically correct `0mg` chart took more space than the task that creates value.
2. On mobile, the project thesis, bedtime question, empty chart, and history empty state pushed the input far below the first view.
3. The most decision-relevant result — likely caffeine remaining at bedtime — lived in the chart, away from the confirmation action.
4. The resolved interpretation expanded all attributes, assumptions, and source detail at once, making the confirmation card feel heavier than the decision.
5. First-time and returning users received the same hierarchy even though their immediate needs differ.

### Polish

- The bedtime question had too much visual ceremony for a single setting.
- Trust language was repeated in both the project rail and the input card.
- The mobile theme control competed with the wordmark.

## Accessibility risks found

- The two entry modes used tab semantics without implementing the full keyboard interaction expected of a tab interface.
- Long, always-expanded estimate evidence increased reading effort before the primary action.
- No formal assistive-technology or automated contrast audit was run, so screen-reader announcements and contrast remain verification gaps rather than compliance claims.

## Changes made

1. Removed the forecast and history empty states from first visit.
2. Made the drink composer the first task surface for a new user.
3. Kept the forecast first once at least one drink has been recorded.
4. Reduced bedtime setup to a compact “Tonight / Sleep target” row.
5. Added the projected bedtime range directly to the proposed interpretation, before confirmation.
6. Moved extracted attributes, assumptions, and source into an expandable “Why this estimate?” disclosure.
7. Replaced tab semantics with an honest pressed-button group for the two entry methods.
8. Shortened repeated explanatory copy and tightened the mobile thesis.
9. Replaced the symbolic theme icon with compact text labels.

## Result

The experience now adapts without adding features:

- New user: set sleep target → describe cup → review bedtime impact → add.
- Returning user: inspect current forecast → describe another cup → review impact → add or remove records.

The proposal and the saved day now have distinct roles. Before saving, the compact proposal answers the decision question. After saving, the full chart becomes the day-level record.

## Evidence

- Before, mobile empty state: `audit-round-2/02-before-mobile-first-view.png`
- Before, resolved interpretation: `audit-round-2/04-before-mobile-resolved.png`
- Before, desktop empty state: `audit-round-2/05-before-desktop-empty.png`
- After, desktop first visit: `audit-round-2/06-after-desktop-empty.png`
- After, mobile first visit: `audit-round-2/07-after-mobile-first-view.png`
- After, compact decision result: `audit-round-2/08-after-mobile-resolved.png`
- After, recorded history: `audit-round-2/09-after-mobile-logged.png`
- After, returning desktop state: `audit-round-2/10-after-desktop-logged.png`
- After, mobile dark theme: `audit-round-2/11-after-mobile-dark.png`

## Verification

- Baseline resolver suite: 13 tests passing.
- Production build: passing.
- Browser flow: resolved input, ambiguity clarification, unknown-value refusal, estimate disclosure, add, forecast, and history verified.
- Accepted responsive samples: 320px, 390px, and 1440px widths without horizontal overflow.
- Dark theme: stable computed foreground color and final rendered screenshot checked.

## Remaining opportunities

These are intentionally not implemented:

- Real model-backed language understanding. The local resolver is sufficient to demonstrate the trust contract.
- Accounts, cloud sync, recommendations, streaks, notifications, and multi-day analytics.
- Editing a saved record in place. Removal and re-entry are adequate for this portfolio scope.
- A broader drink database. Expanding references should follow documented evidence, not feature count.
