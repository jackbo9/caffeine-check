import { useEffect, useMemo, useState } from "react";
import { activeRangeAt, nextBedtime } from "../domain/caffeine";
import { MANUAL_PRESETS } from "../domain/catalog";
import {
  defaultTimeForMode,
  modeForTimestamp,
  relativeDayLabel,
  resolveDecisionTimestamp,
  timeValue,
  type DecisionTimeMode,
} from "../domain/decisionTime";
import {
  answerClarification,
  interpretationFromPreset,
  interpretDrink,
} from "../domain/interpreter";
import type { DrinkEntry, Interpretation } from "../domain/types";
import { createEntryId } from "../domain/storage";

interface DrinkComposerProps {
  onAdd: (entry: DrinkEntry) => void;
  onPreviewChange: (entry: DrinkEntry | null) => void;
  entries: DrinkEntry[];
  bedtime: string;
  now: number;
  restoreDraft?: DrinkEntry | null;
  isEditing?: boolean;
}

const EXAMPLES = [
  "Starbucks grande americano",
  "瑞幸生椰拿铁加一份浓缩",
  "Double espresso",
  "Matcha latte 70mg",
];

function formatRange(lowMg: number, highMg: number) {
  return lowMg === highMg ? `${lowMg}mg` : `${lowMg}–${highMg}mg`;
}

function attributeChips(interpretation: Interpretation) {
  const { attributes } = interpretation;
  return [
    attributes.brand?.replace("-", " "),
    attributes.product?.replace("-", " "),
    attributes.size,
    attributes.shots ? `${attributes.shots} shots` : undefined,
    attributes.extraShots
      ? `+${attributes.extraShots} extra shot`
      : undefined,
  ].filter(Boolean);
}

export function DrinkComposer({
  onAdd,
  onPreviewChange,
  entries,
  bedtime,
  now,
  restoreDraft = null,
  isEditing = false,
}: DrinkComposerProps) {
  const [mode, setMode] = useState<"describe" | "manual">("describe");
  const [text, setText] = useState("");
  const [interpretation, setInterpretation] =
    useState<Interpretation | null>(null);
  const [timeMode, setTimeMode] = useState<DecisionTimeMode>("now");
  const [time, setTime] = useState(() => timeValue(now));
  const [candidateId, setCandidateId] = useState(() => createEntryId());
  const [customMg, setCustomMg] = useState("");
  const [customMgError, setCustomMgError] = useState("");
  const [manualId, setManualId] = useState("");
  const [message, setMessage] = useState("");

  const chips = useMemo(
    () => (interpretation ? attributeChips(interpretation) : []),
    [interpretation],
  );
  const candidate = useMemo<DrinkEntry | null>(() => {
    if (!interpretation?.estimate) return null;
    return {
      id: candidateId,
      label: interpretation.label,
      rawText: interpretation.attributes.rawText,
      consumedAt: resolveDecisionTimestamp(timeMode, time, now),
      attributes: interpretation.attributes,
      estimate: interpretation.estimate,
    };
  }, [candidateId, interpretation, now, time, timeMode]);

  useEffect(() => {
    onPreviewChange(candidate);
  }, [candidate, onPreviewChange]);

  useEffect(() => {
    if (!restoreDraft) return;
    setCandidateId(restoreDraft.id);
    setText(restoreDraft.rawText);
    setInterpretation({
      status: "resolved",
      label: restoreDraft.label,
      attributes: restoreDraft.attributes,
      estimate: restoreDraft.estimate,
      explanation: "Restored from today's journal for review.",
      engine: "local-baseline",
    });
    const restoredMode = modeForTimestamp(restoreDraft.consumedAt, now);
    setTimeMode(restoredMode);
    setTime(timeValue(restoreDraft.consumedAt));
    setMessage("Draft restored. Review it before saving.");
  }, [now, restoreDraft]);

  const bedtimeImpact = useMemo(() => {
    if (!candidate) return null;
    const bedtimeAt = nextBedtime(new Date(now), bedtime).getTime();
    return {
      addition: activeRangeAt([candidate], bedtimeAt),
      total: activeRangeAt([...entries, candidate], bedtimeAt),
    };
  }, [bedtime, candidate, entries, now]);

  function parse(value = text) {
    const result = interpretDrink(value);
    setText(value);
    setInterpretation(result);
    setCustomMgError("");
    setMessage(
      result.status === "resolved"
        ? "Interpretation ready to review."
        : result.status === "needs-clarification"
          ? "One useful detail is missing."
          : "No value was invented. Add a label amount or use the list.",
    );
  }

  function chooseManual(id: string) {
    setManualId(id);
    const drink = MANUAL_PRESETS.find((candidate) => candidate.id === id);
    if (!drink) return;
    const result = interpretationFromPreset(drink);
    setInterpretation(result);
    setText(drink.label);
    setMessage("Curated reference selected.");
  }

  function resolveCustomAmount() {
    const amount = Number(customMg);
    if (!Number.isFinite(amount) || amount < 1 || amount > 1500) {
      const error = "Enter a label amount between 1 and 1500mg.";
      setCustomMgError(error);
      setMessage(error);
      return;
    }
    setCustomMgError("");
    parse(`${text || "Custom drink"} ${Math.round(amount)}mg`);
  }

  function logDrink() {
    if (!candidate) return;
    onAdd(candidate);
    setText("");
    setInterpretation(null);
    setCustomMg("");
    setCustomMgError("");
    setManualId("");
    setTimeMode("now");
    setTime(timeValue(now));
    setCandidateId(createEntryId());
    setMessage(`${candidate.label} added to today's curve.`);
  }

  return (
    <section
      className={`composer-card ${candidate ? "is-previewing" : ""}`}
      aria-labelledby="composer-title"
    >
      <div className="composer-heading">
        <div>
          <span className="eyebrow">Explainable entry</span>
          <h2 id="composer-title">
            {candidate ? "Adjust the preview" : "What is the next cup?"}
          </h2>
        </div>
        <span className="engine-badge" title="No remote model call is made">
          local baseline
        </span>
      </div>
      <p className="section-intro">
        {candidate
          ? "Nothing changes today's journal until you save."
          : "Describe the cup, then review the match before it changes the curve."}
      </p>

      <div className="mode-switch" role="group" aria-label="Drink entry method">
        <button
          type="button"
          aria-pressed={mode === "describe"}
          onClick={() => setMode("describe")}
        >
          Describe it
        </button>
        <button
          type="button"
          aria-pressed={mode === "manual"}
          onClick={() => setMode("manual")}
        >
          Choose a reference
        </button>
      </div>

      {mode === "describe" ? (
        <div className="entry-panel">
          <label htmlFor="drink-description">Drink description</label>
          <div className="composer-input-row">
            <input
              id="drink-description"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setInterpretation(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") parse();
              }}
              placeholder="e.g. Starbucks grande americano"
              autoComplete="off"
            />
            <button
              type="button"
              className="primary-button compact-button"
              onClick={() => parse()}
              disabled={!text.trim()}
            >
              Interpret
            </button>
          </div>
          {!interpretation && (
            <div className="example-list" aria-label="Example descriptions">
              {EXAMPLES.map((example) => (
                <button
                  type="button"
                  key={example}
                  onClick={() => parse(example)}
                >
                  {example}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="entry-panel">
          <label htmlFor="manual-drink">Curated drink reference</label>
          <select
            id="manual-drink"
            value={manualId}
            onChange={(event) => chooseManual(event.target.value)}
          >
            <option value="" disabled>
              Select a drink
            </option>
            {MANUAL_PRESETS.map((drink) => (
              <option key={drink.id} value={drink.id}>
                {drink.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {interpretation?.clarification && (
        <div className="clarification-card">
          <span className="status-dot status-dot-question" />
          <div>
            <h3>{interpretation.clarification.question}</h3>
            <p>{interpretation.clarification.reason}</p>
            <div className="clarification-options">
              {interpretation.clarification.options.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  onClick={() => {
                    const answered = answerClarification(
                      interpretation,
                      option.value,
                    );
                    setInterpretation(answered);
                    setMessage("Clarification applied. Review the estimate.");
                  }}
                >
                  <strong>{option.label}</strong>
                  {option.detail && <small>{option.detail}</small>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {interpretation?.status === "unresolved" && (
        <div className="unresolved-card">
          <div>
            <span className="eyebrow">No invented answer</span>
            <h3>Add the amount from the label</h3>
            <p>{interpretation.explanation}</p>
          </div>
          <div className="custom-mg-row">
            <label htmlFor="custom-caffeine">Caffeine</label>
            <div>
              <input
                id="custom-caffeine"
                type="number"
                inputMode="numeric"
                min="1"
                max="1500"
                value={customMg}
                aria-invalid={Boolean(customMgError)}
                aria-describedby={
                  customMgError ? "custom-caffeine-error" : undefined
                }
                onChange={(event) => {
                  setCustomMg(event.target.value);
                  setCustomMgError("");
                }}
              />
              <span>mg</span>
            </div>
            <button type="button" onClick={resolveCustomAmount}>
              Use amount
            </button>
            {customMgError && (
              <p id="custom-caffeine-error" className="field-error" role="alert">
                {customMgError}
              </p>
            )}
          </div>
        </div>
      )}

      {interpretation?.estimate && candidate && (
        <div className="interpretation-card compact-confirmation">
          <div className="preview-identity">
            <div>
              <span className="eyebrow">Preview · not saved</span>
              <h3>{interpretation.label}</h3>
            </div>
            <div className="estimate-amount">
              <strong>
                {interpretation.estimate.lowMg === interpretation.estimate.highMg
                  ? interpretation.estimate.typicalMg
                  : `${interpretation.estimate.lowMg}–${interpretation.estimate.highMg}`}
              </strong>
              <span>mg</span>
            </div>
          </div>

          <div className="decision-time-row">
            <span className="metric-label">When would you have this?</span>
            <div className="time-mode-switch" role="group" aria-label="Drink time">
              {(
                [
                  ["now", "Now"],
                  ["later", "Later"],
                  ["already-had", "Already had"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={timeMode === value}
                  onClick={() => {
                    setTimeMode(value);
                    setTime(defaultTimeForMode(value, now));
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            {timeMode !== "now" && (
              <label className="decision-time-input" htmlFor="decision-time">
                <span>{relativeDayLabel(candidate.consumedAt, now)}</span>
                <input
                  id="decision-time"
                  type="time"
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                />
              </label>
            )}
          </div>

          {bedtimeImpact && (
            <p className="compact-impact-copy">
              This cup adds {formatRange(
                bedtimeImpact.addition.lowMg,
                bedtimeImpact.addition.highMg,
              )} at bedtime; projected total {formatRange(
                bedtimeImpact.total.lowMg,
                bedtimeImpact.total.highMg,
              )}.
            </p>
          )}

          <details className="estimate-details">
            <summary>Sources & assumptions</summary>
            <div className="estimate-details-content">
              {chips.length > 0 && (
                <div className="attribute-list" aria-label="Extracted attributes">
                  {chips.map((chip) => (
                    <span key={chip}>{chip}</span>
                  ))}
                </div>
              )}
              <p className="interpretation-explanation">
                {interpretation.explanation}
              </p>
              <ul className="assumption-list">
                {interpretation.estimate.assumptions.map((assumption) => (
                  <li key={assumption}>{assumption}</li>
                ))}
              </ul>
              <div className="source-row">
                <span>
                  {interpretation.estimate.source.kind === "manufacturer"
                    ? "Manufacturer source"
                    : interpretation.estimate.source.kind === "research"
                      ? "Research source"
                      : "Working reference"}
                  {interpretation.estimate.source.accessedOn &&
                    ` · reviewed ${interpretation.estimate.source.accessedOn}`}
                </span>
                {interpretation.estimate.source.url ? (
                  <a
                    href={interpretation.estimate.source.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {interpretation.estimate.source.label}
                  </a>
                ) : (
                  <strong>{interpretation.estimate.source.label}</strong>
                )}
              </div>
            </div>
          </details>

          <button
            type="button"
            className="primary-button preview-save-button"
            onClick={logDrink}
          >
            {isEditing
              ? "Save changes"
              : timeMode === "later"
                ? "Save this plan"
                : "Add to today"}
          </button>
        </div>
      )}

      <p className="sr-status" aria-live="polite">
        {message}
      </p>
    </section>
  );
}
