import { activeRangeAt } from "../domain/caffeine";
import { relativeDayLabel } from "../domain/decisionTime";
import type { DrinkEntry } from "../domain/types";

interface DayHistoryProps {
  entries: DrinkEntry[];
  now: number;
  onEdit: (entry: DrinkEntry) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

function formatTime(value: number) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function DayHistory({
  entries,
  now,
  onEdit,
  onRemove,
  onClear,
}: DayHistoryProps) {
  return (
    <section className="history-card" aria-labelledby="history-title">
      <div className="history-heading">
        <div>
          <span className="eyebrow">Today · {entries.length} {entries.length === 1 ? "cup" : "cups"}</span>
          <h2 id="history-title">Your caffeine journal</h2>
        </div>
        {entries.length > 0 && (
          <button type="button" className="quiet-button" onClick={onClear}>
            Clear today
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="empty-history">
          <span aria-hidden="true">· · ·</span>
          <p>No drinks logged. Previewing a cup does not save it.</p>
        </div>
      ) : (
        <ol className="history-list">
          {[...entries]
            .sort((a, b) => b.consumedAt - a.consumedAt)
            .map((entry) => {
              const active = activeRangeAt([entry], now);
              const isPlanned = entry.consumedAt > now + 60_000;
              return (
                <li key={entry.id}>
                  <div className="history-time">
                    <time dateTime={new Date(entry.consumedAt).toISOString()}>
                      {isPlanned
                        ? `${relativeDayLabel(entry.consumedAt, now)} · ${formatTime(entry.consumedAt)}`
                        : formatTime(entry.consumedAt)}
                    </time>
                    <span />
                  </div>
                  <div className="history-content">
                    <div>
                      <h3>{entry.label}</h3>
                      <p>
                        {entry.estimate.lowMg === entry.estimate.highMg
                          ? `${entry.estimate.typicalMg}mg logged`
                          : `${entry.estimate.lowMg}–${entry.estimate.highMg}mg estimated`}
                        {isPlanned ? (
                          " · planned; starts at that time"
                        ) : (
                          <> · about {active.typicalMg}mg active now</>
                        )}
                      </p>
                    </div>
                    <div className="history-actions">
                      <button
                        type="button"
                        className="edit-button"
                        aria-label={`Edit ${entry.label}`}
                        onClick={() => onEdit(entry)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="remove-button"
                        aria-label={`Remove ${entry.label}`}
                        onClick={() => onRemove(entry.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
        </ol>
      )}
    </section>
  );
}
