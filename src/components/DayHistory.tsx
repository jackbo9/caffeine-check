import { activeRangeAt } from "../domain/caffeine";
import type { DrinkEntry } from "../domain/types";

interface DayHistoryProps {
  entries: DrinkEntry[];
  now: number;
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
  onRemove,
  onClear,
}: DayHistoryProps) {
  return (
    <section className="history-card" aria-labelledby="history-title">
      <div className="history-heading">
        <div>
          <span className="eyebrow">Today, cup by cup</span>
          <h2 id="history-title">What the curve remembers</h2>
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
              return (
                <li key={entry.id}>
                  <div className="history-time">
                    <time dateTime={new Date(entry.consumedAt).toISOString()}>
                      {formatTime(entry.consumedAt)}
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
                        {" · "}
                        about {active.typicalMg}mg active now
                      </p>
                    </div>
                    <button
                      type="button"
                      className="remove-button"
                      aria-label={`Remove ${entry.label}`}
                      onClick={() => onRemove(entry.id)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
        </ol>
      )}
    </section>
  );
}
