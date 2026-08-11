import { useCallback, useEffect, useState } from "react";
import { DayHistory } from "./components/DayHistory";
import { DrinkComposer } from "./components/DrinkComposer";
import { ForecastPanel } from "./components/ForecastPanel";
import { FDA_REFERENCE } from "./domain/catalog";
import {
  loadStoredDay,
  localDateKey,
  saveStoredDay,
} from "./domain/storage";
import type { DrinkEntry, StoredDay } from "./domain/types";

type Theme = "light" | "dark";

type UndoAction =
  | { type: "add"; entry: DrinkEntry }
  | { type: "remove"; entry: DrinkEntry }
  | { type: "edit"; before: DrinkEntry; after: DrinkEntry };

function initialTheme(): Theme {
  const stored = window.localStorage.getItem("caffeine-check-theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function MethodPanel() {
  return (
    <details className="method-panel">
      <summary>
        <span>
          <strong>How this estimate works</strong>
          <small>Sources, assumptions, and limits</small>
        </span>
        <span aria-hidden="true">+</span>
      </summary>
      <div className="method-content">
        <section>
          <span className="method-number">01</span>
          <div>
            <h3>Language is not the data source</h3>
            <p>
              The local baseline extracts brand, drink, size, and shots. It
              resolves those attributes against a curated reference. Unknown
              drinks are left unknown.
            </p>
          </div>
        </section>
        <section>
          <span className="method-number">02</span>
          <div>
            <h3>Every cup fades from its own time</h3>
            <p>
              Each logged dose is modelled independently. The visible band uses
              4–6 hour half-life assumptions to show variability instead of a
              false single prediction.
            </p>
          </div>
        </section>
        <section>
          <span className="method-number">03</span>
          <div>
            <h3>A reference is not a target</h3>
            <p>
              The 400mg daily reference is general context for most healthy
              adults, not a personalised allowance, diagnosis, or instruction
              to consume more.
            </p>
            <a href={FDA_REFERENCE.url} target="_blank" rel="noreferrer">
              Read the FDA reference
            </a>
          </div>
        </section>
      </div>
    </details>
  );
}

export default function App() {
  const [day, setDay] = useState<StoredDay>(() =>
    loadStoredDay(window.localStorage),
  );
  const [now, setNow] = useState(() => Date.now());
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [previewEntry, setPreviewEntry] = useState<DrinkEntry | null>(null);
  const [restoreDraft, setRestoreDraft] = useState<DrinkEntry | null>(null);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [undoAction, setUndoAction] = useState<UndoAction | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    saveStoredDay(window.localStorage, day);
  }, [day]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const nextNow = new Date();
      setNow(nextNow.getTime());
      setDay((current) =>
        current.dateKey === localDateKey(nextNow)
          ? current
          : {
              ...current,
              dateKey: localDateKey(nextNow),
              entries: [],
            },
      );
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("caffeine-check-theme", theme);
  }, [theme]);

  const handleAdd = useCallback(
    (entry: DrinkEntry) => {
      const existing = day.entries.find((item) => item.id === entry.id);
      setUndoAction(
        existing
          ? { type: "edit", before: existing, after: entry }
          : { type: "add", entry },
      );
      setDay((current) => ({
        ...current,
        entries: current.entries.some((item) => item.id === entry.id)
          ? current.entries.map((item) =>
              item.id === entry.id ? entry : item,
            )
          : [...current.entries, entry],
      }));
      setPreviewEntry(null);
      setRestoreDraft(null);
      setEditingEntryId(null);
      setNotice(
        editingEntryId
          ? `${entry.label} updated.`
          : entry.consumedAt > now + 60_000
            ? `${entry.label} saved as a future plan.`
          : `${entry.label} added to today's curve.`,
      );
    },
    [day.entries, editingEntryId, now],
  );

  const handleRemove = useCallback(
    (id: string) => {
      const removed = day.entries.find((entry) => entry.id === id);
      if (!removed) return;
      setUndoAction({ type: "remove", entry: removed });
      setNotice(`${removed.label} removed.`);
      setDay((current) => ({
        ...current,
        entries: current.entries.filter((entry) => entry.id !== id),
      }));
    },
    [day.entries],
  );

  const handleEdit = useCallback((entry: DrinkEntry) => {
    setEditingEntryId(entry.id);
    setRestoreDraft(entry);
    setNotice(`${entry.label} opened for editing.`);
    window.requestAnimationFrame(() => {
      document.getElementById("composer-title")?.scrollIntoView({
        block: "start",
        behavior: "smooth",
      });
    });
  }, []);

  function undoLastAction() {
    if (!undoAction) return;

    if (undoAction.type === "add") {
      setDay((current) => ({
        ...current,
        entries: current.entries.filter(
          (entry) => entry.id !== undoAction.entry.id,
        ),
      }));
      setRestoreDraft(undoAction.entry);
      setEditingEntryId(null);
      setNotice("Addition undone. The cup is back in preview.");
    } else if (undoAction.type === "remove") {
      setDay((current) => ({
        ...current,
        entries: [...current.entries, undoAction.entry],
      }));
      setNotice(`${undoAction.entry.label} restored.`);
    } else {
      setDay((current) => ({
        ...current,
        entries: current.entries.map((entry) =>
          entry.id === undoAction.after.id ? undoAction.before : entry,
        ),
      }));
      setNotice("Edit undone.");
    }

    setUndoAction(null);
  }

  function clearToday() {
    if (
      window.confirm(
        "Clear all of today's drinks? Your bedtime setting will stay.",
      )
    ) {
      setDay((current) => ({ ...current, entries: [] }));
      setUndoAction(null);
      setNotice("Today's journal cleared.");
    }
  }

  const calculationEntries = editingEntryId
    ? day.entries.filter((entry) => entry.id !== editingEntryId)
    : day.entries;

  const forecast = (
    <ForecastPanel
      entries={calculationEntries}
      projectedEntry={previewEntry ?? undefined}
      bedtime={day.context.bedtime}
      now={now}
    />
  );

  const handlePreviewChange = useCallback((entry: DrinkEntry | null) => {
    setPreviewEntry(entry);
  }, []);

  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Caffeine Check home">
          <span className="wordmark-mark" aria-hidden="true">
            cc
          </span>
          <span>
            Caffeine Check
            <small>next cup / tonight's sleep</small>
          </span>
        </a>
        <div className="header-tools">
          <div className="bedtime-control header-bedtime">
            <label htmlFor="bedtime">Bedtime</label>
            <input
              id="bedtime"
              type="time"
              aria-label="Bedtime"
              value={day.context.bedtime}
              onChange={(event) =>
                setDay((current) => ({
                  ...current,
                  context: {
                    ...current.context,
                    bedtime: event.target.value,
                  },
                }))
              }
            />
          </div>
          <button
            type="button"
            className="theme-button"
            aria-label={`Use ${theme === "light" ? "dark" : "light"} theme`}
            aria-pressed={theme === "dark"}
            onClick={() =>
              setTheme((current) => (current === "light" ? "dark" : "light"))
            }
          >
            <span className="theme-short">
              {theme === "light" ? "Dark" : "Light"}
            </span>
            <span className="theme-label">
              {theme === "light" ? "Night" : "Day"}
            </span>
          </button>
        </div>
      </header>

      <main
        id="top"
        className={`page-grid ${previewEntry ? "has-preview" : ""}`}
      >
        <div className="tool-column">
          {day.entries.length === 0 && !previewEntry && (
            <section className="compact-intro" aria-labelledby="intro-title">
              <span className="eyebrow">Next cup / tonight's sleep</span>
              <h1 id="intro-title">Make the next cup fit the night you want.</h1>
              <p>
                Preview the bedtime impact before the cup becomes part of your
                day.
              </p>
            </section>
          )}

          {(previewEntry || day.entries.length > 0) && forecast}

          <DrinkComposer
            onAdd={handleAdd}
            onPreviewChange={handlePreviewChange}
            entries={calculationEntries}
            bedtime={day.context.bedtime}
            now={now}
            restoreDraft={restoreDraft}
            isEditing={Boolean(editingEntryId)}
          />

          {notice && (
            <div className="action-notice" role="status" aria-live="polite">
              <span>{notice}</span>
              {undoAction && (
                <button type="button" onClick={undoLastAction}>
                  Undo
                </button>
              )}
            </div>
          )}

          {day.entries.length > 0 && (
            <DayHistory
              entries={day.entries}
              now={now}
              onEdit={handleEdit}
              onRemove={handleRemove}
              onClear={clearToday}
            />
          )}

          <MethodPanel />

          <footer className="project-footer">
            <p>
              Estimates support awareness, not diagnosis. Sensitivity,
              medication, pregnancy, health conditions, and preparation can
              change how caffeine affects you.
            </p>
            <span>Responsible AI case study · Your data stays in this browser</span>
          </footer>
        </div>
      </main>
    </>
  );
}
