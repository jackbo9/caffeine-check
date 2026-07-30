# Current Gaps Audit

Date: 2026-07-26

## Scope

Current recorded-day forecast and the next-cup interpretation flow.

## Overall verdict

The product surface is coherent and appropriately small. Its remaining gaps are mainly evidence, comparison, recovery, and delivery gaps—not missing feature areas.

## Flow health

1. Recorded-day forecast — healthy, but gives a total without a next action or comparison.
2. Next-cup interpretation — healthy, but shows the projected total rather than the cup's incremental bedtime contribution.
3. Confirmation — functional, but correction requires removal and re-entry.
4. Trust evidence — structurally strong, but several catalog values still use broad project references.
5. Portfolio delivery — incomplete until the local work is committed, reviewed on GitHub, and deployed.

## Priorities

### Resolved in the portfolio hardening pass

- The proposed cup now shows its incremental bedtime contribution and the
  projected total separately.
- Invalid custom values are visible, announced, and associated with the field.
- The manual selector resets after logging.
- Starbucks Latte, Red Bull, and Monster references now use manufacturer pages.
- Source type and review date are visible in the estimate disclosure.
- A provider-neutral language adapter and recorded-model contract tests prove
  that the model cannot author caffeine values.

## Deliberate non-goals

Accounts, cloud sync, streaks, recommendations, notifications, multi-day analytics, and a large drink catalog should remain out of scope unless evidence shows they improve the next-cup decision.

## Still requires external evidence

- Conduct the planned 3–5 participant usability sessions.
- Perform a formal assistive-technology audit if accessibility compliance
  becomes a project claim.
