import type {
  ActiveRange,
  CaffeineEstimate,
  CurvePoint,
  DrinkEntry,
} from "./types";

const HOUR_MS = 60 * 60 * 1000;

export function activeDose(
  doseMg: number,
  consumedAt: number,
  at: number,
  halfLifeHours: number,
): number {
  if (at < consumedAt || doseMg <= 0 || halfLifeHours <= 0) return 0;
  const elapsedHours = (at - consumedAt) / HOUR_MS;
  return doseMg * Math.pow(0.5, elapsedHours / halfLifeHours);
}

export function activeRangeAt(entries: DrinkEntry[], at: number): ActiveRange {
  const range = entries.reduce(
    (total, entry) => ({
      lowMg:
        total.lowMg +
        activeDose(entry.estimate.lowMg, entry.consumedAt, at, 4),
      typicalMg:
        total.typicalMg +
        activeDose(entry.estimate.typicalMg, entry.consumedAt, at, 5),
      highMg:
        total.highMg +
        activeDose(entry.estimate.highMg, entry.consumedAt, at, 6),
    }),
    { lowMg: 0, typicalMg: 0, highMg: 0 },
  );

  return {
    lowMg: Math.round(range.lowMg),
    typicalMg: Math.round(range.typicalMg),
    highMg: Math.round(range.highMg),
  };
}

export function nextBedtime(now: Date, bedtime: string): Date {
  const [hours, minutes] = bedtime.split(":").map(Number);
  const target = new Date(now);
  target.setHours(
    Number.isFinite(hours) ? hours : 23,
    Number.isFinite(minutes) ? minutes : 0,
    0,
    0,
  );
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return target;
}

export function buildCurve(
  entries: DrinkEntry[],
  startAt: number,
  endAt: number,
  points = 32,
): CurvePoint[] {
  const safePoints = Math.max(2, points);
  return Array.from({ length: safePoints }, (_, index) => {
    const progress = index / (safePoints - 1);
    const at = Math.round(startAt + (endAt - startAt) * progress);
    return { at, ...activeRangeAt(entries, at) };
  });
}

export function totalDailyEstimate(entries: DrinkEntry[]): ActiveRange {
  return entries.reduce(
    (total, entry) => ({
      lowMg: total.lowMg + entry.estimate.lowMg,
      typicalMg: total.typicalMg + entry.estimate.typicalMg,
      highMg: total.highMg + entry.estimate.highMg,
    }),
    { lowMg: 0, typicalMg: 0, highMg: 0 },
  );
}

export function combineEstimates(
  base: CaffeineEstimate,
  addition: CaffeineEstimate,
  assumption: string,
): CaffeineEstimate {
  return {
    lowMg: base.lowMg + addition.lowMg,
    typicalMg: base.typicalMg + addition.typicalMg,
    highMg: base.highMg + addition.highMg,
    confidence:
      base.confidence === "low" || addition.confidence === "low"
        ? "low"
        : "medium",
    source: base.source,
    assumptions: [...base.assumptions, ...addition.assumptions, assumption],
  };
}
