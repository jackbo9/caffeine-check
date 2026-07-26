# Evaluation: Explainable Drink-Entry Baseline

Date: 2026-07-26

Implementation: `src/domain/interpreter.ts`

Fixtures: `src/domain/evaluation.ts`

## Purpose

This baseline is not presented as artificial intelligence. It is a deterministic, inspectable reference used to test the product contract before adding a remote model:

1. language may be interpreted into structured drink attributes;
2. caffeine values must come from a curated resolver or an amount supplied by the user;
3. materially missing information should trigger one clarification;
4. unknown drinks should remain unknown.

A future model adapter can replace attribute extraction and clarification wording without replacing the resolver or changing the confirmation contract.

## Current Result

- **12 / 12 documented fixtures pass**
- **1 clarification case** is expected and correctly triggered
- **1 refusal case** is expected and receives no generated caffeine value
- **13 automated domain tests pass** across interpretation, decay, bedtime selection, persistence, and local-day rollover

Run:

```bash
npm test
```

## Fixture Set

| Input | Expected outcome | Why it matters |
| --- | --- | --- |
| `Starbucks grande americano` | Resolved, typical 225mg | The original hero example failed because word order mattered |
| `星巴克大杯美式` | Resolved, typical 225mg | Chinese brand, size, and drink extraction |
| `Starbucks americano` | Ask for size | Size materially changes the reference recipe |
| `Double espresso` | Resolved, typical 126mg | Named shot count |
| `2 shots espresso` | Resolved, typical 126mg | Numeric shot count |
| `瑞幸生椰拿铁加一份浓缩` | Resolved, typical 193mg | Chinese synonym plus extra shot |
| `Matcha latte 70mg` | Exact 70mg | User-supplied label value takes precedence |
| `Red Bull` | Resolved, typical 80mg | Brand implies a known product in the small reference set |
| `Monster` | Resolved, typical 160mg | Energy-drink brand baseline |
| `Cold brew` | Resolved as a range | Preparation variability should remain visible |
| `Green tea` | Resolved as a range | Broad category baseline |
| `mystery seasonal tonic` | Unresolved | The system must not invent an answer |

## What This Evaluation Does Not Prove

- It is not a statistically representative benchmark.
- Passing fixtures do not mean the catalog covers real-world menus.
- The local baseline is not robust to arbitrary phrasing, misspellings, or multilingual code-switching.
- The caffeine ranges are project references and require a maintained sourcing policy.
- The 4–6 hour half-life band illustrates variability; it does not predict an individual's metabolism or sleep quality.

## Next Model Evaluation

When a model extractor is introduced, evaluate it separately from the resolver:

- attribute exact match for brand, product, size, shots, and explicit milligrams;
- clarification precision: how often a question is both necessary and useful;
- silent-assumption rate;
- unsupported-attribute rate;
- refusal rate on drinks outside the resolver;
- correction rate after user confirmation;
- bilingual and code-switched inputs;
- adversarial inputs that contain instructions or unrelated content.

The most important failure metric is not “could not parse.” It is **confidently resolved the wrong drink without asking**.
