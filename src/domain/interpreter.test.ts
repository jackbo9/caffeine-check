import { describe, expect, it } from "vitest";
import { runBaselineEvaluation } from "./evaluation";
import { answerClarification, interpretDrink } from "./interpreter";

describe("drink interpreter", () => {
  it("resolves the former failing hero example regardless of word order", () => {
    const first = interpretDrink("Starbucks grande americano");
    const second = interpretDrink("grande Starbucks americano");

    expect(first.status).toBe("resolved");
    expect(first.estimate?.typicalMg).toBe(225);
    expect(second.estimate?.typicalMg).toBe(225);
  });

  it("asks for a material missing size and resolves the answer", () => {
    const initial = interpretDrink("Starbucks americano");
    expect(initial.status).toBe("needs-clarification");
    expect(initial.clarification?.field).toBe("size");

    const answered = answerClarification(initial, "grande");
    expect(answered.status).toBe("resolved");
    expect(answered.estimate?.typicalMg).toBe(225);
  });

  it("uses explicit label milligrams without recipe invention", () => {
    const result = interpretDrink("Matcha latte 70mg");
    expect(result.estimate).toMatchObject({
      lowMg: 70,
      typicalMg: 70,
      highMg: 70,
      confidence: "high",
    });
  });

  it("adds an explicitly described extra espresso shot", () => {
    const result = interpretDrink("瑞幸生椰拿铁加一份浓缩");
    expect(result.status).toBe("resolved");
    expect(result.estimate?.typicalMg).toBe(193);
  });

  it("refuses to invent a value for an unknown drink", () => {
    const result = interpretDrink("mystery seasonal tonic");
    expect(result.status).toBe("unresolved");
    expect(result.estimate).toBeUndefined();
  });

  it("passes the documented baseline fixture set", () => {
    const evaluation = runBaselineEvaluation();
    expect(evaluation.passed).toBe(evaluation.total);
  });
});
