import { useCallback, useEffect, useMemo, useState } from "react";
import { DayHistory } from "./components/DayHistory";
import { DrinkComposer } from "./components/DrinkComposer";
import { ForecastPanel } from "./components/ForecastPanel";
import { FDA_REFERENCE } from "./domain/catalog";
import { runBaselineEvaluation } from "./domain/evaluation";
import {
  loadStoredDay,
  localDateKey,
  saveStoredDay,
} from "./domain/storage";
import type { DrinkEntry, StoredDay } from "./domain/types";

type Theme = "light" | "dark";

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

function EvidenceRail() {
  const evaluation = useMemo(() => runBaselineEvaluation(), []);

  return (
    <aside className="evidence-rail" aria-label="Project thesis and evidence">
      <div className="rail-sticky">
        <p className="folio">Field note / 02</p>
        <h1>
          Make the next cup fit the night you want.
        </h1>
        <p className="rail-lede">
          Preview how a cup may shape tonight before it becomes part of your
          day.
        </p>

        <div className="rail-rule" />

        <dl className="evidence-grid">
          <div>
            <dt>{evaluation.passed}/{evaluation.total}</dt>
            <dd>documented baseline cases passing</dd>
          </div>
          <div>
            <dt>4–6h</dt>
            <dd>half-life range visualised</dd>
          </div>
          <div>
            <dt>0</dt>
            <dd>unknown drinks assigned invented values</dd>
          </div>
        </dl>

        <div className="trust-contract">
          <span className="eyebrow">The AI trust contract</span>
          <p>
            A model may understand language and ask a better question. It never
            authors the caffeine number.
          </p>
        </div>

        <p className="rail-caption">
          A portfolio experiment in responsible AI interaction design,
          quantitative uncertainty, and calmer health communication.
        </p>
      </div>
    </aside>
  );
}

export default function App() {
  const [day, setDay] = useState<StoredDay>(() =>
    loadStoredDay(window.localStorage),
  );
  const [now, setNow] = useState(() => Date.now());
  const [theme, setTheme] = useState<Theme>(initialTheme);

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

  const handleAdd = useCallback((entry: DrinkEntry) => {
    setDay((current) => ({
      ...current,
      entries: [...current.entries, entry],
    }));
  }, []);

  const handleRemove = useCallback((id: string) => {
    setDay((current) => ({
      ...current,
      entries: current.entries.filter((entry) => entry.id !== id),
    }));
  }, []);

  function clearToday() {
    if (
      window.confirm(
        "Clear all of today's drinks? Your bedtime setting will stay.",
      )
    ) {
      setDay((current) => ({ ...current, entries: [] }));
    }
  }

  const forecast = (
    <ForecastPanel
      entries={day.entries}
      bedtime={day.context.bedtime}
      now={now}
    />
  );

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
          <span className="local-note">Your data stays in this browser</span>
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

      <main id="top" className="page-grid">
        <EvidenceRail />

        <div className="tool-column">
          <section className="context-strip" aria-label="Tonight's sleep target">
            <div>
              <span className="eyebrow">Tonight</span>
              <strong>Sleep target</strong>
            </div>
            <div className="bedtime-control">
              <label htmlFor="bedtime">Bedtime</label>
              <input
                id="bedtime"
                type="time"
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
          </section>

          {day.entries.length > 0 && forecast}

          <DrinkComposer
            onAdd={handleAdd}
            entries={day.entries}
            bedtime={day.context.bedtime}
            now={now}
          />

          {day.entries.length > 0 && (
            <DayHistory
              entries={day.entries}
              now={now}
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
            <span>Designed as an explainable product experiment.</span>
          </footer>
        </div>
      </main>
    </>
  );
}
