import {
  extractDrinkAttributes,
  resolveDrinkAttributes,
} from "../domain/interpreter";
import type {
  DrinkAttributes,
  Interpretation,
  InterpretationEngine,
} from "../domain/types";

export interface LanguageAdapter {
  id: InterpretationEngine;
  extract(rawText: string): DrinkAttributes;
}

export const localBaselineAdapter: LanguageAdapter = {
  id: "local-baseline",
  extract: extractDrinkAttributes,
};

export function createRecordedModelAdapter(
  fixtures: Record<string, Omit<DrinkAttributes, "rawText">>,
): LanguageAdapter {
  return {
    id: "recorded-model",
    extract(rawText) {
      return {
        rawText,
        ...fixtures[rawText],
      };
    },
  };
}

export function interpretWithAdapter(
  adapter: LanguageAdapter,
  rawText: string,
): Interpretation {
  return resolveDrinkAttributes(adapter.extract(rawText), adapter.id);
}
