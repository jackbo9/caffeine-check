# Design Brief: Compact Next-Cup Decision Journal

Date: 2026-08-08

## Goal

Turn Caffeine Check into a mobile-first next-cup decision tool whose complete core decision fits within a 390×844 viewport: bedtime context, unsaved preview state, this cup's bedtime increment, projected total, one before/after curve, the primary action, and a compact summary of today's logged cups.

## Selected Visual Target

- `selected-mobile-target.png`
- Direction: Compact Decision Journal
- Existing product language to preserve: Warm Editorial Utility, warm paper, coffee-brown ink, muted sage, DM Serif Display + DM Sans, sourced ranges, non-medical copy.

The mock's line labels are conceptual only. The implementation must preserve the mathematical invariant that the projected “with this cup” curve is never below the current baseline.

## Primary User Outcome

In under 60 seconds, a user can describe or select a drink, understand the added bedtime caffeine and projected total, adjust when it was/will be consumed, and deliberately save or abandon the preview.

## State Contract

1. **Empty**: compact thesis, bedtime, and drink entry are immediately visible.
2. **Clarification / unresolved**: ask one material question or request a sourced label amount; no invented value.
3. **Preview · not saved**: candidate is excluded from storage and Today count; show baseline, increment, projected total, and a direct-labelled chart.
4. **Saving**: disable duplicate submission and retain a stable candidate ID.
5. **Saved**: preserve layout position, show visible confirmation, append one entry, and offer Undo.
6. **Editing**: update the same entry ID and exclude the original entry from preview calculations to prevent double-counting.

## Time Semantics

- **Now**: preview tracks current time; save freezes the actual timestamp.
- **Later**: preview may use a future time and contributes only from that time onward. In phase one it saves as a normal timestamped entry with a visibly future time; a richer planned-state model can follow.
- **Already had**: selected time must resolve to a past timestamp.
- Cross-midnight labels must say Today, Tomorrow, or Yesterday rather than silently guessing.

## Mobile Information Order

1. Compact header: brand, bedtime, theme.
2. Next-cup preview identity, time mode, and `Not saved` state.
3. Added-at-bedtime and projected-total metrics.
4. One 170–190px chart with baseline/projected line styles, mg scale, now/cup/bedtime markers, and direct labels.
5. Primary save action and secondary adjust action.
6. Latest one or two logged cups; additional items may collapse.
7. Sources, assumptions, and portfolio evidence in disclosures below the decision surface.

## Desktop Expansion

Use the same content order in a wider editorial ledger: decision summary on the left, chart on the right, history as hairline-separated rows below. Do not restore the permanent giant Evidence Rail.

## Accessibility and Trust

- 44px minimum touch targets and 14px minimum functional text.
- Differences cannot rely on color alone.
- Visible focus, polite live feedback, and correct focus movement after save.
- Chart meaning duplicated in text.
- Unknown drinks never receive invented values.
- No red/green permission signal, personalised safe-dose claim, quota, or sleep diagnosis.

## Out of Scope

- Accounts, cloud sync, streaks, reminders, social features, multi-day analytics, and real model integration.
- Medical recommendations or “drink / do not drink” verdicts.
- A separate mobile application runtime; this remains the existing responsive Vite web app.
