export type Confidence = "high" | "medium" | "low";
export type InterpretationEngine = "local-baseline" | "recorded-model";

export type DrinkSize = "tall" | "grande" | "venti" | "small" | "medium" | "large";

export interface SourceNote {
  label: string;
  url?: string;
  accessedOn?: string;
  kind: "manufacturer" | "research" | "project-reference";
}

export interface CaffeineEstimate {
  lowMg: number;
  typicalMg: number;
  highMg: number;
  confidence: Confidence;
  source: SourceNote;
  assumptions: string[];
}

export interface DrinkAttributes {
  rawText: string;
  brand?: "starbucks" | "luckin" | "red-bull" | "monster";
  product?:
    | "americano"
    | "latte"
    | "espresso"
    | "cold-brew"
    | "matcha"
    | "green-tea"
    | "black-tea"
    | "milk-tea"
    | "energy-drink"
    | "coffee";
  size?: DrinkSize;
  shots?: number;
  extraShots?: number;
  explicitMg?: number;
}

export interface ClarificationOption {
  label: string;
  value: string;
  detail?: string;
}

export interface Clarification {
  field: "size" | "shots";
  question: string;
  reason: string;
  options: ClarificationOption[];
}

export interface Interpretation {
  status: "resolved" | "needs-clarification" | "unresolved";
  label: string;
  attributes: DrinkAttributes;
  estimate?: CaffeineEstimate;
  clarification?: Clarification;
  explanation: string;
  engine: InterpretationEngine;
}

export interface DrinkEntry {
  id: string;
  label: string;
  consumedAt: number;
  rawText: string;
  attributes: DrinkAttributes;
  estimate: CaffeineEstimate;
}

export interface UserContext {
  bedtime: string;
}

export interface StoredDay {
  version: 2;
  dateKey: string;
  context: UserContext;
  entries: DrinkEntry[];
}

export interface ActiveRange {
  lowMg: number;
  typicalMg: number;
  highMg: number;
}

export interface CurvePoint extends ActiveRange {
  at: number;
}
