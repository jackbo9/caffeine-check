import { describe, expect, it } from "vitest";
import {
  modeForTimestamp,
  relativeDayLabel,
  resolveDecisionTimestamp,
} from "./decisionTime";

describe("decision time", () => {
  const now = new Date(2026, 7, 8, 15, 0).getTime();

  it("freezes now at the supplied timestamp", () => {
    expect(resolveDecisionTimestamp("now", "23:00", now)).toBe(now);
  });

  it("moves a later time to tomorrow when today's time has passed", () => {
    const result = resolveDecisionTimestamp("later", "14:30", now);
    expect(new Date(result).getDate()).toBe(9);
    expect(relativeDayLabel(result, now)).toBe("Tomorrow");
  });

  it("moves an already-had time to yesterday when needed", () => {
    const result = resolveDecisionTimestamp("already-had", "23:30", now);
    expect(new Date(result).getDate()).toBe(7);
    expect(relativeDayLabel(result, now)).toBe("Yesterday");
  });

  it("infers the right mode for restored entries", () => {
    expect(modeForTimestamp(now, now)).toBe("now");
    expect(modeForTimestamp(now + 60 * 60 * 1000, now)).toBe("later");
    expect(modeForTimestamp(now - 60 * 60 * 1000, now)).toBe("already-had");
  });
});
