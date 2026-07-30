import { describe, expect, it } from "vitest";
import {
  createRecordedModelAdapter,
  interpretWithAdapter,
} from "./languageAdapter";

describe("language adapter trust boundary", () => {
  it("lets a recorded model supply attributes but not the caffeine value", () => {
    const adapter = createRecordedModelAdapter({
      "a large americano": {
        brand: "starbucks",
        product: "americano",
        size: "grande",
      },
    });

    const result = interpretWithAdapter(adapter, "a large americano");

    expect(result.engine).toBe("recorded-model");
    expect(result.estimate?.typicalMg).toBe(225);
    expect(result.estimate?.source.kind).toBe("manufacturer");
  });

  it("keeps an unrecognized recorded-model extraction unresolved", () => {
    const adapter = createRecordedModelAdapter({});
    const result = interpretWithAdapter(adapter, "unknown seasonal drink");

    expect(result.engine).toBe("recorded-model");
    expect(result.status).toBe("unresolved");
    expect(result.estimate).toBeUndefined();
  });
});
