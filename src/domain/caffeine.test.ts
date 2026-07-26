import { describe, expect, it } from "vitest";
import {
  activeDose,
  activeRangeAt,
  buildCurve,
  nextBedtime,
  totalDailyEstimate,
} from "./caffeine";
import type { DrinkEntry } from "./types";

const hour = 60 * 60 * 1000;

function entry(
  typicalMg: number,
  consumedAt = new Date(2026, 6, 26, 9, 0).getTime(),
): DrinkEntry {
  return {
    id: `entry-${typicalMg}-${consumedAt}`,
    label: "Test coffee",
    rawText: "Test coffee",
    consumedAt,
    attributes: { rawText: "Test coffee", product: "coffee" },
    estimate: {
      lowMg: typicalMg - 20,
      typicalMg,
      highMg: typicalMg + 20,
      confidence: "medium",
      source: { label: "Test source", kind: "project-reference" },
      assumptions: [],
    },
  };
}

describe("caffeine decay", () => {
  it("halves a dose after one selected half-life", () => {
    const consumedAt = new Date(2026, 6, 26, 9, 0).getTime();
    expect(activeDose(200, consumedAt, consumedAt + 5 * hour, 5)).toBeCloseTo(
      100,
    );
  });

  it("sums each timestamped drink independently", () => {
    const first = entry(100);
    const second = entry(100, first.consumedAt + 5 * hour);
    const at = first.consumedAt + 5 * hour;
    const active = activeRangeAt([first, second], at);

    expect(active.typicalMg).toBe(150);
    expect(active.lowMg).toBeLessThan(active.typicalMg);
    expect(active.highMg).toBeGreaterThan(active.typicalMg);
  });

  it("builds a bounded curve and daily total", () => {
    const item = entry(100);
    const curve = buildCurve(
      [item],
      item.consumedAt,
      item.consumedAt + 10 * hour,
      5,
    );

    expect(curve).toHaveLength(5);
    expect(curve[0].typicalMg).toBe(100);
    expect(curve[4].typicalMg).toBe(25);
    expect(totalDailyEstimate([item, item]).typicalMg).toBe(200);
  });
});

describe("bedtime selection", () => {
  it("uses tonight when bedtime is ahead", () => {
    const now = new Date(2026, 6, 26, 19, 0);
    expect(nextBedtime(now, "23:00").getDate()).toBe(26);
  });

  it("uses tomorrow after bedtime has passed", () => {
    const now = new Date(2026, 6, 26, 23, 30);
    const bedtime = nextBedtime(now, "23:00");
    expect(bedtime.getDate()).toBe(27);
    expect(bedtime.getHours()).toBe(23);
  });
});
