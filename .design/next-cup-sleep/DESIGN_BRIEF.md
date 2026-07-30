# Design Brief: Next Cup, Tonight's Sleep

## Problem

People rarely need another caffeine counter. They need help at the moment of decision: “If I have this drink now, how is it likely to affect the rest of my day and the sleep I want tonight?”

Real-world drink descriptions are ambiguous. Recipes vary by brand, size, preparation, and extra shots. Existing trackers often hide that uncertainty behind a single precise number, while health dashboards turn awareness into judgement. The user needs an estimate they can understand, correct, and trust without feeling policed.

The portfolio problem is equally important: the work must demonstrate product judgement, responsible AI interaction design, quantitative reasoning, and honest evaluation—not merely attach an AI badge to a text field.

## Solution

Caffeine Check turns a natural drink description into a transparent decision preview.

The user describes a drink in their own words. The system extracts structured attributes, resolves them against a curated drink source, asks one clarification only when it materially improves the estimate, and shows a caffeine range with assumptions. After confirmation, the drink appears on a time-based caffeine curve that explains the likely amount remaining now and at bedtime.

The user always retains control: they can correct the drink, edit the amount, or use the manual flow. The system uses model assistance for language understanding only; caffeine values come from a traceable data layer.

## Primary User and Job

- **Primary user**: a coffee drinker who enjoys caffeine but wants to protect sleep without adopting a clinical or restrictive tracking routine.
- **Job to be done**: “Before I order or log this drink, help me understand what it probably contains and what that means for tonight.”
- **Portfolio viewer**: a designer, product leader, or engineer evaluating whether the project demonstrates clear reasoning and responsible AI design.

## Success Criteria

1. A first-time visitor can understand the product thesis within ten seconds.
2. A user can describe, verify, and log a drink without interpreting technical jargon.
3. Ambiguity is made visible through ranges, assumptions, sources, or a focused clarification question.
4. The bedtime impact uses each drink's timestamp rather than treating the daily total as one dose.
5. Every core calculation and parser case is independently testable.
6. The repository explains the chosen model boundary, evaluation set, failure cases, and limitations.

## Experience Principles

1. **Confidence over false precision** — Prefer a sourced range and a useful question over a confident but invented number.
2. **Agency over automation** — AI proposes structured understanding; the user confirms what becomes part of the forecast.
3. **Awareness over judgement** — Explain trade-offs and timing without turning a reference value into a quota or moral score.

## AI Responsibility Boundary

The language layer may:

- extract brand, product, size, preparation, shot count, explicit milligrams, and time;
- identify missing attributes that materially affect the estimate;
- rank possible drink matches;
- phrase a concise clarification question.

The language layer may not:

- invent caffeine values;
- present a medical diagnosis or a personalised safe dose;
- silently choose among materially different interpretations;
- hide the source, range, or assumptions behind an unexplained confidence score.

The curated resolver owns caffeine ranges and source metadata. The deterministic local extractor remains available as an honest baseline and offline fallback.

## Aesthetic Direction

- **Philosophy**: Warm Editorial Utility — editorial typography and evidence-led composition, softened by Scandinavian warmth and restraint.
- **Tone**: calm, candid, companionable, quietly intelligent.
- **Reference points**: a well-edited independent magazine, a bedside weather instrument, a thoughtful coffee notebook.
- **Anti-references**: clinical dashboards, gamified wellness rings, generic purple-gradient AI interfaces, neon biohacking aesthetics, moralising red-alert health UI.
- **Visual metaphor**: the day as a piece of paper and caffeine as a fading ink trace across time.

## Existing Patterns

- **Typography**: DM Serif Display for editorial emphasis and DM Sans for interface copy.
- **Colors**: warm paper backgrounds, coffee browns, muted sage, ochre, and brick for semantic states.
- **Spacing**: generous single-column mobile rhythm with rounded cards.
- **Components**: setup card, daily balance card, natural-language input, manual drink picker, drink log, and local persistence.
- **Behavior worth extending**: next-drink preview, editable parsed result, bedtime setting, local-first storage, gentle language.
- **Patterns to replace**: inline one-off color values, false “AI beta” labelling, quota-led hierarchy, fixed mobile column on desktop, inaccessible form labels, and purely decorative stagger animations.

## Component Inventory

| Component | Status | Notes |
| --- | --- | --- |
| App shell and editorial header | Modify | Add thesis, desktop evidence rail, semantic landmarks |
| Context setup | Modify | Explain why bedtime and sensitivity matter; correct labels |
| Day forecast | Replace | Focus on active caffeine now and bedtime, with daily reference secondary |
| Caffeine timeline | New | Time-based curve with uncertainty band, current time and bedtime markers |
| Natural drink composer | Modify | Honest “explainable entry” baseline, model-ready extraction boundary |
| Interpretation card | New | Structured attributes, estimate range, source, assumptions, confidence |
| Clarification prompt | New | Ask one high-impact question when needed |
| Manual drink entry | Modify | Use the same resolver and preview output as natural-language entry |
| Drink history | Modify | Show time, dose/range, source, edit/remove controls |
| Method drawer/panel | New | Explain calculation, half-life assumption, limitations, and data provenance |
| Case-study evidence rail | New | Desktop-only summary of design principles and evaluation metrics |
| Theme control | New | Light/dark preference with system support |

## Key Interactions

1. **Try before setup**: a visitor can inspect a sample decision immediately. Personal context is introduced when it improves the forecast.
2. **Describe**: the user enters a drink naturally or selects a realistic example.
3. **Interpret**: the system shows extracted attributes and a resolved caffeine range rather than silently logging.
4. **Clarify when material**: if size or shot count materially changes the estimate, the system asks one focused question.
5. **Confirm**: the user accepts or edits the amount and time.
6. **Forecast**: the timeline updates, including active caffeine now, estimated range at bedtime, and a plain-language interpretation.
7. **Inspect reasoning**: the user can reveal source notes, assumptions, and the half-life model.
8. **Correct**: logged items can be edited or removed without losing the day's other data.

## Responsive Behavior

- **Mobile, 375px+**: one decision at a time; forecast first, composer second, history third. All controls are at least 44px high. Evidence/method content appears in collapsible sections.
- **Tablet, 768px+**: forecast and composer remain a focused column while interpretation details can sit beside inputs when space permits.
- **Desktop, 1100px+**: two-column editorial spread. The left column holds thesis, method, and evidence; the right column contains the interactive decision tool. The product no longer looks like a phone mockup floating in unused space.
- Breakpoints use mobile-first `min-width` queries.

## Accessibility Requirements

- WCAG AA contrast for all text and controls.
- Correct document language; bilingual examples do not change page language.
- Programmatically associated labels, descriptions, errors, and units.
- Semantic `main`, `header`, `section`, `aside`, and ordered headings.
- Tabs expose `tablist`, `tab`, and selected state or use an equally clear button group.
- Toggles expose pressed state and text alternatives.
- Icon-only controls receive contextual accessible names.
- Keyboard access and visible focus for every action.
- Status changes use a polite live region; errors receive assertive announcement only when needed.
- Touch targets are at least 44×44px.
- Motion respects `prefers-reduced-motion`.
- Chart information is duplicated in text and does not rely on color alone.

## Content and Evidence

- Curated sample drink data is real project content, not placeholder copy.
- Source fields may initially describe manufacturer menu data, broad category references, or an explicit project assumption. Unsupported claims are labelled as assumptions.
- The evaluation set contains representative English and Chinese descriptions, expected structured fields, and documented failure modes.
- Health copy consistently says “estimate”, “reference”, and “likely”, avoiding “safe”, “detox”, diagnosis, or medical certainty.

## Out of Scope

- Accounts, cloud sync, social sharing, leaderboards, streaks, and notifications.
- Clinical recommendations, diagnosis, medication interactions, pregnancy guidance, or guarantees about sleep quality.
- A comprehensive global beverage database.
- Image recognition, barcode scanning, voice input, or wearables in the first vertical slice.
- Automatic model training on user data.
- Hiding API keys in a client-only GitHub Pages deployment.
- Production operations, billing, analytics infrastructure, or app-store packaging.
