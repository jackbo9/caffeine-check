import { describe, expect, it } from "vitest";
import {
  STORAGE_KEY,
  loadStoredDay,
  localDateKey,
  saveStoredDay,
} from "./storage";
import type { StoredDay } from "./types";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();

  get length() {
    return this.values.size;
  }

  clear() {
    this.values.clear();
  }

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  key(index: number) {
    return [...this.values.keys()][index] ?? null;
  }

  removeItem(key: string) {
    this.values.delete(key);
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }
}

describe("local-day storage", () => {
  it("formats the local calendar date instead of UTC", () => {
    expect(localDateKey(new Date(2026, 6, 26, 0, 30))).toBe("2026-07-26");
  });

  it("keeps context but clears entries on a new local day", () => {
    const storage = new MemoryStorage();
    const dayOne = new Date(2026, 6, 26, 22, 0);
    const stored: StoredDay = {
      version: 2,
      dateKey: localDateKey(dayOne),
      context: { bedtime: "22:30" },
      entries: [
        {
          id: "unique-id",
          label: "Coffee",
          rawText: "Coffee",
          consumedAt: dayOne.getTime(),
          attributes: { rawText: "Coffee", product: "coffee" },
          estimate: {
            lowMg: 80,
            typicalMg: 95,
            highMg: 120,
            confidence: "medium",
            source: {
              label: "Test source",
              kind: "project-reference",
            },
            assumptions: [],
          },
        },
      ],
    };
    saveStoredDay(storage, stored);

    const loaded = loadStoredDay(storage, new Date(2026, 6, 27, 0, 30));
    expect(loaded.context.bedtime).toBe("22:30");
    expect(loaded.entries).toEqual([]);
    expect(storage.getItem(STORAGE_KEY)).not.toBeNull();
  });
});
