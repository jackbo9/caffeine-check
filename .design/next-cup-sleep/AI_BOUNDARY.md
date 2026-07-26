# AI Boundary

Status: implemented as a provider-neutral contract with a recorded-model test adapter.

## Contract

Language understanding may provide:

- brand
- product
- size
- shot count
- a focused clarification

Language understanding may not provide:

- caffeine milligrams
- source provenance
- decay calculations
- a health recommendation

The curated resolver owns those values. Unknown attributes remain unresolved.

## Code boundary

`src/ai/languageAdapter.ts` defines a `LanguageAdapter` that returns only
`DrinkAttributes`. `resolveDrinkAttributes` then resolves those attributes
against the curated catalog.

The recorded-model adapter exists to test the integration contract without
shipping a remote model, API key, or generated caffeine value.

## Acceptance cases

1. A recorded model can identify a Starbucks Grande Americano, but the
   resolver supplies the 225mg reference and manufacturer source.
2. A recorded model that cannot identify a drink produces no estimate.
3. Clarification answers return to the same resolver.

These cases run in `src/ai/languageAdapter.test.ts`.

## Future remote adapter

A remote adapter would require a server-side credential boundary and an
evaluation against the same fixtures before it could replace the local
baseline. It would not change the resolver contract.
