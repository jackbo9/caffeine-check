export type DecisionTimeMode = "now" | "later" | "already-had";

const DAY_MS = 24 * 60 * 60 * 1000;

export function timeValue(timestamp: number): string {
  const date = new Date(timestamp);
  return `${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes(),
  ).padStart(2, "0")}`;
}
export function defaultTimeForMode(
  mode: DecisionTimeMode,
  now: number,
): string {
  if (mode !== "later") return timeValue(now);
  return timeValue(now + 60 * 60 * 1000);
}

export function resolveDecisionTimestamp(
  mode: DecisionTimeMode,
  value: string,
  now: number,
): number {
  if (mode === "now") return now;

  const [hours, minutes] = value.split(":").map(Number);
  const selected = new Date(now);
  selected.setHours(
    Number.isFinite(hours) ? hours : selected.getHours(),
    Number.isFinite(minutes) ? minutes : selected.getMinutes(),
    0,
    0,
  );

  if (mode === "later" && selected.getTime() <= now) {
    selected.setDate(selected.getDate() + 1);
  }

  if (mode === "already-had" && selected.getTime() > now) {
    selected.setDate(selected.getDate() - 1);
  }

  return selected.getTime();
}

export function relativeDayLabel(timestamp: number, now: number): string {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const target = new Date(timestamp);
  target.setHours(0, 0, 0, 0);
  const dayOffset = Math.round((target.getTime() - start.getTime()) / DAY_MS);

  if (dayOffset === -1) return "Yesterday";
  if (dayOffset === 0) return "Today";
  if (dayOffset === 1) return "Tomorrow";

  return new Date(timestamp).toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
}

export function modeForTimestamp(
  timestamp: number,
  now: number,
): DecisionTimeMode {
  const distance = timestamp - now;
  if (Math.abs(distance) < 2 * 60 * 1000) return "now";
  return distance > 0 ? "later" : "already-had";
}
