import {
  activeRangeAt,
  nextBedtime,
  totalDailyEstimate,
} from "../domain/caffeine";
import type { DrinkEntry } from "../domain/types";
import { CaffeineChart } from "./CaffeineChart";

interface ForecastPanelProps {
  entries: DrinkEntry[];
  bedtime: string;
  now: number;
}

function formatRange(low: number, high: number) {
  if (low === high) return `${low}mg`;
  return `${low}–${high}mg`;
}

function bedtimeMessage(highMg: number) {
  if (highMg < 30) {
    return "Likely a light trace by bedtime.";
  }
  if (highMg < 80) {
    return "A noticeable trace may still remain at bedtime.";
  }
  return "A substantial amount may still be active at bedtime.";
}

export function ForecastPanel({
  entries,
  bedtime,
  now,
}: ForecastPanelProps) {
  const bedtimeAt = nextBedtime(new Date(now), bedtime).getTime();
  const activeNow = activeRangeAt(entries, now);
  const bedtimeCurrent = activeRangeAt(entries, bedtimeAt);
  const daily = totalDailyEstimate(entries);
  const hoursUntilBedtime = Math.round(
    ((bedtimeAt - now) / (60 * 60 * 1000)) * 10,
  ) / 10;

  return (
    <section className="forecast-card" aria-labelledby="forecast-title">
      <div className="forecast-heading">
        <div>
          <span className="eyebrow">Your day, in motion</span>
          <h2 id="forecast-title">
            {entries.length ? "What may still be active" : "A calmer way to decide"}
          </h2>
        </div>
        <span className="time-to-bed">
          {hoursUntilBedtime}h to {bedtime}
        </span>
      </div>

      <div className="forecast-numbers">
        <div className="primary-forecast">
          <span className="metric-label">At bedtime</span>
          <strong>
            {formatRange(bedtimeCurrent.lowMg, bedtimeCurrent.highMg)}
          </strong>
          <p>{bedtimeMessage(bedtimeCurrent.highMg)}</p>
        </div>
        <dl className="forecast-facts">
          <div>
            <dt>Active now</dt>
            <dd>{formatRange(activeNow.lowMg, activeNow.highMg)}</dd>
          </div>
          <div>
            <dt>Today's intake</dt>
            <dd>{daily.typicalMg}mg</dd>
          </div>
        </dl>
      </div>

      <CaffeineChart
        entries={entries}
        now={now}
        bedtime={bedtimeAt}
      />

      <div className="forecast-note" aria-live="polite">
        <span className="note-swatch" />
        Each cup fades from the time you logged it; the band uses 4–6 hour
        half-life assumptions.
      </div>
    </section>
  );
}
