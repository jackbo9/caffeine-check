# Caffeine Check

**Make the next cup fit the night you want.**

Caffeine Check is an explainable caffeine decision tool. Instead of treating a daily reference as a quota, it helps someone understand what a drink probably contains, which assumptions matter, and how much caffeine may still be active at their chosen bedtime.

**[View the live project](https://jackbo9.github.io/caffeine-check/)**

The GitHub Pages workflow builds and deploys the Vite app from `main`.

![Caffeine Check desktop forecast](.design/next-cup-sleep/audit-round-2/10-after-desktop-logged.png)

## Why this version exists

The original prototype had a coherent visual voice and a useful “next cup” preview, but its strongest claims were ahead of its implementation:

- the “AI” input was an ordered regular-expression list;
- its own `Starbucks grande americano` example returned the wrong value;
- the bedtime estimate treated the entire daily total as one dose;
- “active caffeine” was claimed without using each drink's timestamp;
- a personalised-looking limit was produced by an unexplained formula.

Version 2 reframes the work as a portfolio experiment in responsible AI interaction design, quantitative uncertainty, and calmer health communication.

## The product thesis

> A model may understand language and ask a better question. It never authors the caffeine number.

The current app uses a deterministic local extraction baseline so the full trust contract can be inspected and tested before a remote model is introduced.

```mermaid
flowchart LR
    A["Natural drink description"] --> B["Attribute extraction"]
    B --> C{"Material detail missing?"}
    C -->|"Yes"| D["Ask one focused question"]
    D --> B
    C -->|"No"| E["Curated caffeine resolver"]
    E --> F["Range + source + assumptions"]
    F --> G["User confirmation"]
    G --> H["Timestamped caffeine curve"]
```

A future model adapter may replace **attribute extraction** and **question phrasing**. The curated resolver, visible assumptions, refusal behavior, and user confirmation remain unchanged.

## What the experience demonstrates

- Natural English and Chinese drink descriptions
- Order-independent structured extraction for brand, drink, size, and shots
- One-question clarification when a missing attribute materially changes the estimate
- Explicit refusal to invent a value for an unknown drink
- A provider-neutral language adapter that cannot author caffeine values
- Manual fallback using the same resolver and confirmation contract
- Manufacturer or project-reference provenance
- Visible source type and review date
- Per-drink, timestamp-based caffeine decay
- A visible range based on 4–6 hour half-life assumptions
- Bedtime and current-active estimates
- Local-day rollover, v1 migration, and browser-only persistence
- Responsive editorial layout, dark mode, reduced motion, keyboard access, and 44px touch targets

## Evaluation

The documented local baseline currently passes **12/12 representative fixtures**, including:

- `Starbucks grande americano` → Grande Americano, typical 225mg
- `星巴克大杯美式` → Grande Americano, typical 225mg
- `Starbucks americano` → asks for size
- `瑞幸生椰拿铁加一份浓缩` → base estimate plus one shot
- `mystery seasonal tonic` → unresolved; no caffeine value invented

The fixture set is deliberately small and is not presented as a general language benchmark. The important failure metric for the next model layer is **confidently choosing the wrong drink without asking**.

See [the full evaluation](.design/next-cup-sleep/EVALUATION.md) and [automated tests](src).

## Calculation model

Every logged drink is calculated independently:

```text
remaining(t) = dose × 0.5 ^ (elapsedHours / halfLifeHours)
```

The lower and upper curve bounds combine:

- the low/high caffeine estimate for each drink;
- a 4-hour half-life for the lower trace;
- a 6-hour half-life for the upper trace.

This is an awareness model, not a measurement of an individual's metabolism or a prediction of sleep quality.

The app uses the FDA's 400mg/day figure only as general context for most healthy adults—not as a personalised allowance. The FDA also stresses that sensitivity and elimination vary widely:

- [FDA: Spilling the Beans—How Much Caffeine Is Too Much?](https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much)
- [Starbucks Caffè Americano nutrition reference](https://www.starbucks.com/menu/product/406/hot/nutrition)
- [Systematic review of caffeine safety](https://pubmed.ncbi.nlm.nih.gov/28438661/)

## Run locally

Requires a current Node.js release.

```bash
npm install
npm run dev
```

Then open the URL printed by Vite.

## Verify

```bash
npm test
npm run build
```

## Project structure

```text
src/
├── ai/
│   ├── languageAdapter.ts
│   └── languageAdapter.test.ts
├── components/
│   ├── CaffeineChart.tsx
│   ├── DayHistory.tsx
│   ├── DrinkComposer.tsx
│   └── ForecastPanel.tsx
├── domain/
│   ├── caffeine.ts
│   ├── catalog.ts
│   ├── evaluation.ts
│   ├── interpreter.ts
│   ├── storage.ts
│   └── *.test.ts
├── App.tsx
├── main.tsx
└── styles.css
```

Design evidence lives in:

- [Design brief](.design/next-cup-sleep/DESIGN_BRIEF.md)
- [Build tasks](.design/next-cup-sleep/TASKS.md)
- [Evaluation report](.design/next-cup-sleep/EVALUATION.md)
- [Design review](.design/next-cup-sleep/DESIGN_REVIEW.md)
- [UX/UI consolidation audit](.design/next-cup-sleep/UX_AUDIT_ROUND_2.md)
- [AI boundary](.design/next-cup-sleep/AI_BOUNDARY.md)
- [Source policy](.design/next-cup-sleep/SOURCE_POLICY.md)
- [Usability test plan](.design/next-cup-sleep/USABILITY_TEST_PLAN.md)
- [Original prototype review](DESIGN_REVIEW.md)

## Deliberate limitations

- The current extractor is an honest local baseline, not a remote AI model.
- The catalog is intentionally small and requires a sourcing/maintenance policy.
- No account, cloud sync, diagnosis, pregnancy guidance, medication advice, or guarantee about sleep is provided.
- The curve does not learn an individual's half-life.
- GitHub Pages is client-only; a future model integration needs a server-side boundary so credentials are never shipped to the browser.
