import {
  activeRangeAt,
  nextBedtime,
  totalDailyEstimate,
} from "../domain/caffeine";
import { relativeDayLabel, timeValue } from "../domain/decisionTime";
import type { DrinkEntry } from "../domain/types";
import { CaffeineChart } from "./CaffeineChart";

interface ForecastPanelProps {
  entries: DrinkEntry[];
  projectedEntry?: DrinkEntry;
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
  projectedEntry,
  bedtime,
  now,
}: ForecastPanelProps) {
  const bedtimeAt = nextBedtime(new Date(now), bedtime).getTime();
  const allEntries = projectedEntry ? [...entries, projectedEntry] : entries;
  const activeNow = activeRangeAt(allEntries, now);
  const bedtimeCurrent = activeRangeAt(entries, bedtimeAt);
  const bedtimeProjected = activeRangeAt(allEntries, bedtimeAt);
  const bedtimeAddition = projectedEntry
    ? activeRangeAt([projectedEntry], bedtimeAt)
    : null;
  const daily = totalDailyEstimate(allEntries);
  const hoursUntilBedtime = Math.round(
    ((bedtimeAt - now) / (60 * 60 * 1000)) * 10,
  ) / 10;

  return (
    <section
      className={`forecast-card ${projectedEntry ? "forecast-preview" : ""}`}
      aria-labelledby="forecast-title"
    >
      <div className="forecast-heading">
        <div>
          <span className="eyebrow">
            {projectedEntry ? "Next cup preview" : "Your day, in motion"}
          </span>
          <h2 id="forecast-title">
            {projectedEntry?.label ?? "What may still be active"}
          </h2>
        </div>
        <div className="preview-status-stack">
          <span className="time-to-bed">
            {hoursUntilBedtime}h to {bedtime}
          </span>
          {projectedEntry && <span className="not-saved-badge">Not saved</span>}
        </div>
      </div>

      {projectedEntry && (
        <div className="preview-time-summary">
          <span>
            {relativeDayLabel(projectedEntry.consumedAt, now)} ·{" "}
            {timeValue(projectedEntry.consumedAt)}
          </span>
          <span>
            Sourced range {formatRange(
              projectedEntry.estimate.lowMg,
              projectedEntry.estimate.highMg,
            )}
          </span>
        </div>
      )}

      <div className="forecast-decision-grid">
        <div className="forecast-summary-column">
          <div className="forecast-numbers">
            {bedtimeAddition ? (
              <>
                <div className="primary-forecast">
                  <span className="metric-label">Added caffeine at bedtime</span>
                  <strong>
                    +{formatRange(bedtimeAddition.lowMg, bedtimeAddition.highMg)}
                  </strong>
                  <p>From this cup, using the same 4–6 hour range.</p>
                </div>
                <div className="primary-forecast projected-total">
                  <span className="metric-label">Projected total at bedtime</span>
                  <strong>
                    {formatRange(bedtimeProjected.lowMg, bedtimeProjected.highMg)}
                  </strong>
                  <p>Including today's current baseline.</p>
                </div>
              </>
            ) : (
              <div className="primary-forecast">
                <span className="metric-label">At bedtime</span>
                <strong>
                  {formatRange(bedtimeCurrent.lowMg, bedtimeCurrent.highMg)}
                </strong>
                <p>{bedtimeMessage(bedtimeCurrent.highMg)}</p>
              </div>
            )}
          </div>

          {!projectedEntry && (
            <dl className="forecast-facts">
              <div>
                <dt>Active now</dt>
                <dd>{formatRange(activeNow.lowMg, activeNow.highMg)}</dd>
              </div>
              <div>
                <dt>Logged amount</dt>
                <dd>{daily.typicalMg}mg</dd>
              </div>
            </dl>
          )}
        </div>

        <CaffeineChart
          entries={entries}
          projectedEntry={projectedEntry}
          now={now}
          bedtime={bedtimeAt}
        />
      </div>

      <div className="forecast-note" aria-live="polite">
        <span className="note-swatch" />
        {projectedEntry
          ? "The dashed line is your current baseline. The solid line and band include this unsaved cup."
          : "Each cup fades from the time you logged it; the band uses 4–6 hour half-life assumptions."}
      </div>
    </section>
  );
}
