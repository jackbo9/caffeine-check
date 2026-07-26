import { interpretDrink } from "./interpreter";
import type { Interpretation } from "./types";

export interface EvaluationFixture {
  input: string;
  expectedStatus: Interpretation["status"];
  expectedTypicalMg?: number;
  note: string;
}

export const EVALUATION_FIXTURES: EvaluationFixture[] = [
  {
    input: "Starbucks grande americano",
    expectedStatus: "resolved",
    expectedTypicalMg: 225,
    note: "Hero example; attribute order must not matter.",
  },
  {
    input: "星巴克大杯美式",
    expectedStatus: "resolved",
    expectedTypicalMg: 225,
    note: "Chinese brand, size, and drink extraction.",
  },
  {
    input: "Starbucks americano",
    expectedStatus: "needs-clarification",
    note: "Size materially changes the recipe.",
  },
  {
    input: "Double espresso",
    expectedStatus: "resolved",
    expectedTypicalMg: 126,
    note: "Named shot count.",
  },
  {
    input: "2 shots espresso",
    expectedStatus: "resolved",
    expectedTypicalMg: 126,
    note: "Numeric shot count.",
  },
  {
    input: "瑞幸生椰拿铁加一份浓缩",
    expectedStatus: "resolved",
    expectedTypicalMg: 193,
    note: "Chinese drink synonym and extra shot.",
  },
  {
    input: "Matcha latte 70mg",
    expectedStatus: "resolved",
    expectedTypicalMg: 70,
    note: "User-supplied label amount takes precedence.",
  },
  {
    input: "Red Bull",
    expectedStatus: "resolved",
    expectedTypicalMg: 80,
    note: "Brand implies the product in the local reference set.",
  },
  {
    input: "Monster",
    expectedStatus: "resolved",
    expectedTypicalMg: 160,
    note: "Energy drink brand baseline.",
  },
  {
    input: "Cold brew",
    expectedStatus: "resolved",
    expectedTypicalMg: 65,
    note: "Variable preparation returns a range.",
  },
  {
    input: "Green tea",
    expectedStatus: "resolved",
    expectedTypicalMg: 30,
    note: "Tea baseline.",
  },
  {
    input: "mystery seasonal tonic",
    expectedStatus: "unresolved",
    note: "Unknown input must not receive an invented number.",
  },
];

export function runBaselineEvaluation() {
  const results = EVALUATION_FIXTURES.map((fixture) => {
    const interpretation = interpretDrink(fixture.input);
    const statusPass =
      interpretation.status === fixture.expectedStatus;
    const amountPass =
      fixture.expectedTypicalMg === undefined ||
      interpretation.estimate?.typicalMg === fixture.expectedTypicalMg;
    return {
      ...fixture,
      actualStatus: interpretation.status,
      actualTypicalMg: interpretation.estimate?.typicalMg,
      pass: statusPass && amountPass,
    };
  });

  return {
    passed: results.filter((result) => result.pass).length,
    total: results.length,
    clarificationCount: results.filter(
      (result) => result.expectedStatus === "needs-clarification",
    ).length,
    refusalCount: results.filter(
      (result) => result.expectedStatus === "unresolved",
    ).length,
    results,
  };
}
