import { useId } from "react";
import { activeRangeAt, buildCurve } from "../domain/caffeine";
import type { DrinkEntry } from "../domain/types";

interface CaffeineChartProps {
  entries: DrinkEntry[];
  projectedEntry?: DrinkEntry;
  now: number;
  bedtime: number;
}

const WIDTH = 760;
const HEIGHT = 332;
const PLOT = { left: 48, right: 112, top: 30, bottom: 44 };

function formatTime(value: number) {
  return new Date(value).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function toPath(
  values: Array<{ at: number; value: number }>,
  startAt: number,
  endAt: number,
  maxValue: number,
) {
  const plotWidth = WIDTH - PLOT.left - PLOT.right;
  const plotHeight = HEIGHT - PLOT.top - PLOT.bottom;
  return values
    .map(({ at, value }, index) => {
      const x =
        PLOT.left + ((at - startAt) / (endAt - startAt || 1)) * plotWidth;
      const y =
        PLOT.top + plotHeight - (value / (maxValue || 1)) * plotHeight;
      return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

function toBandPath(
  values: Array<{ at: number; low: number; high: number }>,
  startAt: number,
  endAt: number,
  maxValue: number,
) {
  const upper = toPath(
    values.map((point) => ({ at: point.at, value: point.high })),
    startAt,
    endAt,
    maxValue,
  );
  const lower = toPath(
    [...values]
      .reverse()
      .map((point) => ({ at: point.at, value: point.low })),
    startAt,
    endAt,
    maxValue,
  ).replace(/^M/, "L");
  return `${upper} ${lower} Z`;
}

export function CaffeineChart({
  entries,
  projectedEntry,
  now,
  bedtime,
}: CaffeineChartProps) {
  const titleId = useId();
  const descriptionId = useId();
  const allEntries = projectedEntry ? [...entries, projectedEntry] : entries;
  const earliestEntry = allEntries.length
    ? Math.min(...allEntries.map((entry) => entry.consumedAt))
    : now;
  const fourHours = 4 * 60 * 60 * 1000;
  const startAt = Math.min(now - fourHours, earliestEntry);
  const endAt = Math.max(bedtime, now + 2 * 60 * 60 * 1000);
  const curve = buildCurve(allEntries, startAt, endAt, 40);
  const currentCurve = projectedEntry
    ? buildCurve(entries, startAt, endAt, 40)
    : null;
  const maxValue = Math.max(80, ...curve.map((point) => point.highMg)) * 1.12;
  const plotWidth = WIDTH - PLOT.left - PLOT.right;
  const plotHeight = HEIGHT - PLOT.top - PLOT.bottom;
  const toX = (at: number) =>
    PLOT.left + ((at - startAt) / (endAt - startAt || 1)) * plotWidth;
  const toY = (value: number) =>
    PLOT.top + plotHeight - (value / (maxValue || 1)) * plotHeight;
  const typicalPath = toPath(
    curve.map((point) => ({ at: point.at, value: point.typicalMg })),
    startAt,
    endAt,
    maxValue,
  );
  const currentPath = currentCurve
    ? toPath(
        currentCurve.map((point) => ({
          at: point.at,
          value: point.typicalMg,
        })),
        startAt,
        endAt,
        maxValue,
      )
    : null;
  const bandPath = toBandPath(
    curve.map((point) => ({
      at: point.at,
      low: point.lowMg,
      high: point.highMg,
    })),
    startAt,
    endAt,
    maxValue,
  );
  const nowX = toX(now);
  const bedtimeX = toX(bedtime);
  const cupX = projectedEntry ? toX(projectedEntry.consumedAt) : null;
  const currentAtBedtime = activeRangeAt(entries, bedtime).typicalMg;
  const projectedAtBedtime = activeRangeAt(allEntries, bedtime).typicalMg;
  const currentLabelY = toY(currentAtBedtime);
  const projectedLabelY = toY(projectedAtBedtime);
  const labelsAreClose = Math.abs(projectedLabelY - currentLabelY) < 22;
  const directLabelX = Math.min(bedtimeX + 10, WIDTH - PLOT.right + 12);
  const ticks = Array.from({ length: 4 }, (_, index) => {
    const at = startAt + ((endAt - startAt) * index) / 3;
    const x =
      PLOT.left +
      (index / 3) * (WIDTH - PLOT.left - PLOT.right);
    return { at, x };
  });

  return (
    <div className="chart-shell">
      <svg
        className="caffeine-chart"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-labelledby={`${titleId} ${descriptionId}`}
      >
        <title id={titleId}>Estimated active caffeine over time</title>
        <desc id={descriptionId}>
          The line shows the typical estimate. The shaded area shows a range
          created with four to six hour half-life assumptions. Markers identify
          now and the selected bedtime.
        </desc>
        <defs>
          <linearGradient id="caffeine-band" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-band)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--chart-band)" stopOpacity="0.04" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((ratio) => {
          const y =
            PLOT.top +
            (1 - ratio) * (HEIGHT - PLOT.top - PLOT.bottom);
          return (
            <g key={ratio}>
              <line
                x1={PLOT.left}
                x2={WIDTH - PLOT.right}
                y1={y}
                y2={y}
                className="chart-grid"
              />
              <text
                x={PLOT.left - 8}
                y={y + 4}
                textAnchor="end"
                className="chart-axis-label"
              >
                {Math.round(maxValue * ratio)}
              </text>
            </g>
          );
        })}

        <path d={bandPath} fill="url(#caffeine-band)" />
        {currentPath && (
          <path d={currentPath} className="chart-current-path" />
        )}
        <path
          d={typicalPath}
          className={projectedEntry ? "chart-projected-path" : "chart-path"}
        />

        <line
          x1={nowX}
          x2={nowX}
          y1={PLOT.top}
          y2={HEIGHT - PLOT.bottom}
          className="chart-marker chart-marker-now"
        />
        {cupX !== null && cupX >= PLOT.left && cupX <= WIDTH - PLOT.right && (
          <>
            <line
              x1={cupX}
              x2={cupX}
              y1={PLOT.top}
              y2={HEIGHT - PLOT.bottom}
              className="chart-marker chart-marker-cup"
            />
            <circle
              cx={cupX}
              cy={toY(activeRangeAt(allEntries, projectedEntry!.consumedAt).typicalMg)}
              r="5"
              className="chart-cup-dot"
            />
            <text
              x={cupX + 6}
              y={HEIGHT - PLOT.bottom - 9}
              className="chart-marker-label"
            >
              cup
            </text>
          </>
        )}
        <line
          x1={bedtimeX}
          x2={bedtimeX}
          y1={PLOT.top}
          y2={HEIGHT - PLOT.bottom}
          className="chart-marker chart-marker-bedtime"
        />
        <text x={nowX + 6} y={PLOT.top + 12} className="chart-marker-label">
          now
        </text>
        <text
          x={Math.min(bedtimeX - 8, WIDTH - PLOT.right)}
          y={PLOT.top + 12}
          textAnchor="end"
          className="chart-marker-label"
        >
          bedtime
        </text>

        {projectedEntry && (
          <>
            <text
              x={directLabelX}
              y={projectedLabelY + (labelsAreClose ? -7 : 4)}
              className="chart-direct-label chart-direct-label-projected"
            >
              with cup
            </text>
            <text
              x={directLabelX}
              y={currentLabelY + (labelsAreClose ? 13 : 4)}
              className="chart-direct-label chart-direct-label-current"
            >
              baseline
            </text>
          </>
        )}

        {ticks.map((tick) => (
          <text
            key={tick.at}
            x={tick.x}
            y={HEIGHT - 13}
            textAnchor={
              tick.x === PLOT.left
                ? "start"
                : tick.x === WIDTH - PLOT.right
                  ? "end"
                  : "middle"
            }
            className="chart-axis-label"
          >
            {formatTime(tick.at)}
          </text>
        ))}
      </svg>
      <div className="chart-legend" aria-hidden="true">
        <span>
          <i className="legend-band" /> plausible range
        </span>
        {!projectedEntry && (
          <span>
            <i className="legend-line" /> typical estimate
          </span>
        )}
      </div>
    </div>
  );
}
