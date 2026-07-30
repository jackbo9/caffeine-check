# Design Review: Caffeine Check

Reviewed against: the stated goal of turning the prototype into a thoughtful, demonstrable portfolio project rather than a production product

Date: 2026-07-26

## Screenshots Captured

| Screenshot | Viewport | Description |
| --- | --- | --- |
| `screenshots/review-setup-desktop-1280.jpg` | Desktop | First-run setup and personalised reference preview |
| `screenshots/review-setup-tablet-768.jpg` | Tablet | Setup layout at an intermediate width |
| `screenshots/review-setup-mobile-375.jpg` | Mobile | Complete first-run setup flow |
| `screenshots/review-dashboard-desktop-1280.jpg` | Desktop | Dashboard and empty natural-language input state |
| `screenshots/review-dashboard-tablet-768.jpg` | Tablet | Dashboard after logging a drink |
| `screenshots/review-dashboard-mobile-375.jpg` | Mobile | Dashboard after logging a drink |
| `screenshots/review-ai-parsed-desktop-1280.jpg` | Desktop | Natural-language parse and confirmation state |

## Executive Summary

Caffeine Check already has a coherent emotional position: help people make caffeine decisions without turning health tracking into punishment. Its warm editorial visual language, “soft guideline” copy, next-drink preview, bedtime context, and manual fallback are a stronger foundation than a generic intake tracker.

The gap is credibility. The current portfolio story implies personalised health guidance, active-caffeine modelling, and AI assistance, while the implementation uses an undocumented heuristic, a timestamp-insensitive bedtime estimate, and ordered regular expressions. The best next version should not add more features indiscriminately. It should make one differentiated loop rigorous and visible:

> Describe a drink naturally → resolve what it probably is → expose assumptions and uncertainty → let the user confirm → show what that drink means for the rest of the day and bedtime.

This would make the work feel considered because the AI is not decoration; it is responsible for ambiguity management and explanation.

## What Is Worth Keeping

1. **The non-anxious product voice.** “A soft guideline, not a ceiling” is a useful design constraint, not just pleasant copy.
2. **The next-cup decision model.** Previewing a drink before logging it is more useful and distinctive than merely counting past consumption.
3. **Human confirmation.** The parsed result can already be edited before logging. This is the right interaction contract for uncertain caffeine data.
4. **Manual fallback.** A credible AI experience should degrade gracefully instead of forcing natural-language input.
5. **The visual direction.** DM Serif Display, warm neutrals, restrained shadows, and friendly status language feel cohesive and appropriate.
6. **Local-first scope.** For a portfolio experiment, local persistence keeps the concept focused and avoids unnecessary account/backend work.

## Must Fix Before Calling It a Complete Work

### 1. The showcased “AI” example is wrong

The suggested example `Starbucks grande americano` resolves to `Starbucks (standard), 150mg`, although the drink database contains a Grande Americano at 225mg. The rules require “americano” to appear before “grande”; when that fails, the generic Starbucks rule wins.

Why it matters: this is the feature's hero example and immediately undermines trust.

Recommended response: replace ordered regex matching with structured extraction and entity resolution. Treat brand, product, size, shot count, preparation, and explicit milligrams as independent fields. Return an estimate or range plus assumptions and source provenance.

Relevant code: `index.html:107-190`, example at `index.html:557`.

### 2. “AI · beta” overstates what exists

The current parser is a local deterministic rule list with a comment describing a future API hook. Calling this AI without qualification makes the project feel less thoughtful, not more advanced.

Recommended response: either label the current state honestly as “smart entry” while developing, or implement a genuine model-assisted extraction step. The model should not invent caffeine values; it should extract attributes and decide which clarification to ask. A curated data layer should supply values and ranges.

Relevant code: `index.html:97-192`, badge at `index.html:614`.

### 3. The active-caffeine story does not match the calculation

The README says the app tracks active caffeine using a half-life model. The current bedtime estimate applies decay to the full daily consumed total as though every drink were consumed now; it does not use each log entry's timestamp. Earlier UI for active caffeine appears to have been removed.

Recommended response: make a timestamp-based caffeine curve the project's primary visual differentiator. Sum the remaining caffeine for each drink independently:

`remaining(t) = dose × 0.5 ^ ((t - consumedAt) / halfLife)`

Show “now”, bedtime, and a shaded uncertainty band rather than a single medically precise number.

Relevant code: `index.html:439-449`; claim in `README.md:15`.

### 4. Health guidance needs evidence and visible uncertainty

The daily reference is calculated as `weight × 4.5mg`, capped at 400mg, then reduced by fixed age and sensitivity multipliers. The interface presents the result as personalised even though the rationale and uncertainty are invisible.

Recommended response: document the sources and product reasoning in the case study; distinguish broad reference guidance from individual tolerance. Consider using user-reported sensitivity and sleep goal to tune warnings rather than implying a clinically personalised safe limit.

Relevant code: `index.html:197-203`.

### 5. Persistence has two correctness defects

- `todayStr()` uses UTC, so local-day rollover can be wrong for users outside UTC.
- IDs restart from `d-1` on every reload. New entries can collide with persisted entries and cause duplicate React keys or multiple deletions.

Recommended response: use a local calendar date and `crypto.randomUUID()`; add unit tests around local midnight, reload, add, remove, and next-day reset.

Relevant code: `index.html:25-38`, `index.html:281-282`.

## Should Fix for a Strong Portfolio Piece

### 1. Sharpen the product thesis

“Caffeine tracker” is a crowded category. The stronger framing is:

> Caffeine Check helps you decide whether the next drink fits the day you want—especially the sleep you want tonight.

This gives the setup, next-cup preview, AI interpretation, and caffeine curve one shared purpose.

### 2. Make AI a trust interaction, not a text shortcut

A portfolio-quality AI flow should demonstrate:

1. **Extraction:** “瑞幸大杯生椰拿铁，加一份浓缩” becomes brand, drink, size, and extra shot.
2. **Resolution:** match those attributes against a small curated source set.
3. **Clarification:** ask one high-impact question only when it materially changes the estimate.
4. **Uncertainty:** show a range when recipes vary.
5. **Provenance:** say where the value came from and which assumptions were made.
6. **Confirmation:** let the user edit before the record affects the forecast.
7. **Learning without pretending:** remember confirmed personal shortcuts locally, without claiming the model “knows” the user.

The evaluation artifact is part of the work: create a small bilingual test set of real drink descriptions and report extraction accuracy, clarification rate, and harmful overconfidence cases.

### 3. Replace “remaining allowance” with a more nuanced decision view

The largest dashboard message is “306mg left”. Even with gentle copy, this can read like a quota to consume. Give equal or greater prominence to:

- estimated active caffeine now;
- likely caffeine remaining at bedtime;
- when the curve returns to the user's preferred level;
- uncertainty and factors that change the estimate.

Keep daily intake as context, not the sole definition of safety.

### 4. Add memory only where it produces insight

The log is deliberately cleared each day, so the app cannot produce any reflection. A lightweight seven-day local history would be enough to support one meaningful output:

> “On days you logged caffeine after 4pm, your bedtime estimate was usually above your preferred range.”

No account, sync, social features, or comprehensive analytics are needed.

### 5. Let desktop tell more of the story

The narrow single-column interface is strong on mobile, but desktop leaves most of the canvas unused. For the portfolio version, keep the phone-like interaction column and use a second column for the live caffeine curve, assumptions, or “how this estimate was made.” Tablet and desktop should reorganise, not merely centre the mobile layout.

### 6. Repair accessibility fundamentals

Observed issues:

- The document language is `zh-CN` while the interface is English.
- Visible labels are not programmatically associated with inputs.
- The sensitivity toggle does not expose pressed/selected state.
- Mode-switch buttons do not use tab semantics or selected state.
- The remove button's accessible name is only `×`.
- Many mobile touch targets are below 44×44px; the reset control is about 31×16px and example chips are about 28px high.
- Several muted colours fail WCAG AA: `#C4B8AD` on white is approximately 1.94:1; `#AFA39A` on white is approximately 2.46:1.
- No reduced-motion mode is provided.
- The dashboard has no clear page-level heading or semantic landmarks.

Relevant code: `index.html:2`, setup inputs at `index.html:361-389`, delete control at `index.html:999-1002`, motion at `index.html:1054-1068`.

## Could Improve

1. **Progressive onboarding:** let visitors try a sample drink before asking for age and weight, then explain why context improves the estimate.
2. **Language strategy:** choose a primary language or make bilingual use an intentional part of the concept; currently the Chinese document metadata and English UI are accidental.
3. **Data-source storytelling:** show recipe variability instead of presenting brand values as universal constants.
4. **Error and loading states:** a real AI call needs latency, timeout, offline, partial-match, and correction states.
5. **Reset safety:** distinguish “edit profile”, “clear today”, and “erase everything”; confirm destructive resets.
6. **Repository presentation:** add the missing `screenshot.png`, a concise problem/decision/learning narrative, architecture notes, limitations, and the AI evaluation set.
7. **Code structure:** move from a 1,240-line HTML file and runtime Babel to a small React/TypeScript project with separate domain logic, data, components, and tests. This is for legibility and proof, not production ceremony.

## Recommended Scope

### Phase 1 — Define the work

Deliverables:

- one-sentence thesis and target moment;
- three representative user scenarios;
- evidence/source policy for caffeine estimates;
- AI responsibility boundary;
- success criteria for the prototype and its case study.

Decision to make together: whether the centre of the work is **“next cup vs. tonight's sleep”** (recommended) or broader daily caffeine awareness.

### Phase 2 — Build the credible core

Deliverables:

- structured drink schema and curated sample dataset;
- timestamp-correct caffeine curve with uncertainty;
- real model-assisted extraction or an explicitly labelled deterministic baseline;
- clarification and confirmation flow;
- manual fallback;
- test suite for calculations, persistence, and at least 30–50 representative bilingual drink descriptions.

### Phase 3 — Turn the prototype into a demonstrable experience

Deliverables:

- revised responsive composition;
- complete empty, loading, uncertain, confirmed, corrected, and error states;
- accessibility pass;
- a seven-day local reflection, only if it strengthens the thesis;
- an in-product “How this estimate works” view.

### Phase 4 — Package the case study

Deliverables:

- before/after narrative;
- problem framing and rejected directions;
- system diagram for model extraction, database resolution, and user confirmation;
- evaluation results and failure cases;
- a short screen recording or guided demo;
- README with screenshots, limitations, and learning.

## Recommendation

Do not start by migrating frameworks or wiring an LLM endpoint. First lock the thesis and the trust model. Then rebuild one vertical slice:

> Enter an ambiguous real-world drink → AI extracts what it can → the app asks the one useful question → the user confirms a sourced range → the caffeine curve explains the effect at bedtime.

If that slice is convincing, the rest of the project becomes a coherent supporting system instead of a feature list.
