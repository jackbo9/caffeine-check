import type { DrinkEntry, StoredDay, UserContext } from "./types";

export const STORAGE_KEY = "caffeine-check-v2";
const LEGACY_PROFILE_KEY = "cc_profile_v1";
const LEGACY_LOG_KEY = "cc_log_v1";
const LEGACY_DATE_KEY = "cc_date_v1";

export function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createEntryId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `drink-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function defaultState(now: Date): StoredDay {
  return {
    version: 2,
    dateKey: localDateKey(now),
    context: { bedtime: "23:00" },
    entries: [],
  };
}

function migrateLegacy(storage: Storage, now: Date): StoredDay | null {
  const rawProfile = storage.getItem(LEGACY_PROFILE_KEY);
  const rawLog = storage.getItem(LEGACY_LOG_KEY);
  if (!rawProfile && !rawLog) return null;

  try {
    const profile = rawProfile ? JSON.parse(rawProfile) : {};
    const legacyDate = storage.getItem(LEGACY_DATE_KEY);
    const entries: DrinkEntry[] =
      legacyDate === localDateKey(now) && rawLog
        ? JSON.parse(rawLog).map(
            (
              entry: {
                id?: string;
                name?: string;
                timestamp?: number;
                caffeineMg?: number;
              },
              index: number,
            ) => {
              const mg = Number(entry.caffeineMg) || 0;
              return {
                id: `migrated-${entry.timestamp ?? now.getTime()}-${index}`,
                label: entry.name || "Migrated drink",
                rawText: entry.name || "Migrated drink",
                consumedAt: entry.timestamp || now.getTime(),
                attributes: { rawText: entry.name || "Migrated drink" },
                estimate: {
                  lowMg: mg,
                  typicalMg: mg,
                  highMg: mg,
                  confidence: "low" as const,
                  source: {
                    label: "Migrated from the original prototype",
                    kind: "project-reference" as const,
                  },
                  assumptions: [
                    "The original single-value estimate was preserved.",
                  ],
                },
              };
            },
          )
        : [];

    return {
      version: 2,
      dateKey: localDateKey(now),
      context: { bedtime: profile.bedtime || "23:00" },
      entries,
    };
  } catch {
    return null;
  }
}

export function loadStoredDay(
  storage: Storage,
  now = new Date(),
): StoredDay {
  const fallback = defaultState(now);
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return migrateLegacy(storage, now) ?? fallback;
    const parsed = JSON.parse(raw) as Partial<StoredDay>;
    const context: UserContext = {
      bedtime: parsed.context?.bedtime || "23:00",
    };
    return {
      version: 2,
      dateKey: localDateKey(now),
      context,
      entries:
        parsed.dateKey === localDateKey(now) && Array.isArray(parsed.entries)
          ? parsed.entries
          : [],
    };
  } catch {
    return fallback;
  }
}

export function saveStoredDay(storage: Storage, state: StoredDay): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}
