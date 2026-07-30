# Build Tasks: Next Cup, Tonight's Sleep

Generated from: `.design/next-cup-sleep/DESIGN_BRIEF.md`

Date: 2026-07-26

## Foundation

- [x] **Create the honest domain core**: Implement typed drink estimates, timestamped log entries, local-calendar persistence, UUID identity, and per-dose half-life calculations with unit tests. _Modifies: existing calculation and storage helpers._
- [x] **Build the resolver and evaluation baseline**: Separate attribute extraction from caffeine-value resolution, add ranges, sources, assumptions, clarification decisions, and a bilingual fixture set. _Modifies: existing NLP rules; creates a model-ready extraction boundary._
- [x] **Establish Warm Editorial Utility tokens**: Convert the warm palette, type scale, spacing, focus, motion, light theme, and warm-charcoal dark theme into reusable CSS variables with AA contrast. _Modifies: existing inline design vocabulary._

## Core UI

- [x] **Build the decision forecast spread**: Create the responsive app shell, active-caffeine summary, bedtime forecast, and accessible timeline as the primary visual statement. _Modifies: dashboard; creates timeline and desktop evidence rail._
- [x] **Build the explainable drink composer**: Let users enter a natural description, see structured attributes/range/source/assumptions, answer one clarification, edit the result, and confirm it. _Modifies: NLP panel; creates interpretation and clarification components._
- [x] **Unify the manual fallback**: Route manual selection through the same estimate preview and confirmation contract as natural-language entry. _Modifies: manual drink panel._
- [x] **Build trustworthy day history**: Show time, estimate, active remainder, provenance, and labelled edit/remove actions. _Modifies: drink log._
- [x] **Build context and method controls**: Add editable bedtime context plus an accessible explanation of the curve, half-life assumption, reference intake, and limitations. _Modifies: setup/reset; creates method panel._

## Interactions & States

- [x] **Complete interpretation states**: Cover empty, resolved, clarification required, low-confidence manual confirmation, invalid amount, confirmed, and offline/local-baseline states. _Creates state contract shared by composer and resolver._
- [x] **Complete forecast states**: Cover no drinks, future drink preview, bedtime already passed, next-day bedtime, and zero/invalid data without alarmist language. _Modifies forecast and timeline._
- [x] **Make persistence corrective**: Support remove, local-day rollover, migration from v1 data, and non-destructive bedtime editing. _Modifies reducer/storage._

## Responsive & Polish

- [x] **Compose mobile, tablet, and desktop layouts**: Verify 375×812, 768×1024, and 1280×800; introduce the desktop editorial evidence column instead of centring the mobile UI. _Modifies app shell and all key views._
- [x] **Accessibility pass**: Verify labels, heading order, landmarks, keyboard flow, focus, live regions, contrast, touch targets, reduced motion, chart text alternative, and dark mode. _Modifies all interactive components and tokens._

## Portfolio Evidence

- [x] **Publish the evaluation evidence**: Document the bilingual fixture set, parser/resolver score, clarification rate, known failures, and why a model may extract language but never author caffeine values. _Creates evaluation report._
- [x] **Rewrite the project narrative**: Replace the broken screenshot and feature list with problem, thesis, system boundary, design decisions, test commands, screenshots, limitations, and next experiments. _Modifies README._

## Review

- [x] **Design review**: Run the structured design review against this brief with desktop, tablet, mobile, interaction, and dark-mode screenshots.
