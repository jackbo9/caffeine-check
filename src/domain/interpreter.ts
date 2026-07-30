import { CATALOG, type CatalogDrink } from "./catalog";
import type {
  CaffeineEstimate,
  DrinkAttributes,
  DrinkSize,
  Interpretation,
  InterpretationEngine,
} from "./types";

const PRODUCT_PATTERNS: Array<{
  product: NonNullable<DrinkAttributes["product"]>;
  pattern: RegExp;
}> = [
  { product: "americano", pattern: /\bamericano\b|美式|黑咖/i },
  { product: "cold-brew", pattern: /\bcold\s*brew\b|冷萃/i },
  { product: "matcha", pattern: /\bmatcha\b|抹茶/i },
  { product: "green-tea", pattern: /\bgreen\s*tea\b|绿茶/i },
  { product: "black-tea", pattern: /\bblack\s*tea\b|红茶/i },
  { product: "milk-tea", pattern: /\bmilk\s*tea\b|\bboba\b|奶茶|珍珠奶茶/i },
  { product: "latte", pattern: /\blatte\b|拿铁|澳白|生椰/i },
  { product: "espresso", pattern: /\bespresso\b|浓缩/i },
  { product: "coffee", pattern: /\bcoffee\b|咖啡/i },
];

const SIZE_PATTERNS: Array<{ size: DrinkSize; pattern: RegExp }> = [
  { size: "venti", pattern: /\bventi\b|超大杯/i },
  { size: "grande", pattern: /\bgrande\b|大杯/i },
  { size: "tall", pattern: /\btall\b|中杯/i },
  { size: "large", pattern: /\blarge\b|大瓶/i },
  { size: "medium", pattern: /\bmedium\b/i },
  { size: "small", pattern: /\bsmall\b|小杯|小瓶/i },
];

export function extractDrinkAttributes(rawText: string): DrinkAttributes {
  const text = rawText.trim();
  const lower = text.toLowerCase();
  const attributes: DrinkAttributes = { rawText: text };

  if (/starbucks|星巴克/i.test(lower)) attributes.brand = "starbucks";
  if (/luckin|瑞幸/i.test(lower)) attributes.brand = "luckin";
  if (/red\s*bull|红牛/i.test(lower)) {
    attributes.brand = "red-bull";
    attributes.product = "energy-drink";
  }
  if (/monster|魔爪/i.test(lower)) {
    attributes.brand = "monster";
    attributes.product = "energy-drink";
  }

  for (const candidate of PRODUCT_PATTERNS) {
    if (candidate.pattern.test(text)) {
      attributes.product = candidate.product;
      break;
    }
  }

  for (const candidate of SIZE_PATTERNS) {
    if (candidate.pattern.test(text)) {
      attributes.size = candidate.size;
      break;
    }
  }

  const explicitMg = text.match(/(\d{1,4})\s*mg/i);
  if (explicitMg) attributes.explicitMg = Number(explicitMg[1]);

  const numericShots = text.match(/(\d+)\s*(?:extra\s*)?shots?/i);
  const chineseShots = text.match(/([一二两三四])\s*份?(?:额外)?浓缩/i);
  const namedShots = text.match(/\b(single|double|triple)\b/i);

  if (numericShots) {
    attributes.shots = Math.min(Number(numericShots[1]), 8);
  } else if (chineseShots) {
    const count: Record<string, number> = {
      一: 1,
      二: 2,
      两: 2,
      三: 3,
      四: 4,
    };
    attributes.extraShots = count[chineseShots[1]];
  } else if (namedShots) {
    const count = { single: 1, double: 2, triple: 3 };
    attributes.shots =
      count[namedShots[1].toLowerCase() as keyof typeof count];
  }

  if (/extra\s*(?:shot|espresso)|加.*浓缩|额外.*浓缩/i.test(text)) {
    attributes.extraShots = attributes.extraShots ?? 1;
  }

  return attributes;
}

function labelFor(attributes: DrinkAttributes, matched?: CatalogDrink): string {
  if (matched) return matched.label;
  if (attributes.explicitMg) {
    return (
      attributes.rawText
        .replace(/\d{1,4}\s*mg/i, "")
        .replace(/\s+/g, " ")
        .trim() || "Custom drink"
    );
  }

  const brand = attributes.brand
    ? {
        starbucks: "Starbucks",
        luckin: "Luckin",
        "red-bull": "Red Bull",
        monster: "Monster",
      }[attributes.brand]
    : "";
  const product = attributes.product
    ? attributes.product
        .split("-")
        .map((part) => part[0].toUpperCase() + part.slice(1))
        .join(" ")
    : "Unidentified drink";
  return [brand, product].filter(Boolean).join(" ");
}

function estimateForExplicitMg(
  attributes: DrinkAttributes,
): CaffeineEstimate | undefined {
  if (!attributes.explicitMg) return undefined;
  const value = Math.min(Math.max(attributes.explicitMg, 1), 1500);
  return {
    lowMg: value,
    typicalMg: value,
    highMg: value,
    confidence: "high",
    source: {
      label: "Amount supplied by the user",
      kind: "project-reference",
    },
    assumptions: ["The entered milligram value is treated as the label value."],
  };
}

function matchCatalog(attributes: DrinkAttributes): CatalogDrink | undefined {
  const candidates = CATALOG.filter((drink) => {
    if (attributes.brand && drink.brand !== attributes.brand) return false;
    if (attributes.product && drink.product !== attributes.product) return false;
    if (attributes.size && drink.size && drink.size !== attributes.size) return false;
    return Boolean(attributes.brand || attributes.product);
  });

  return candidates.find(
    (drink) =>
      (!attributes.brand || drink.brand === attributes.brand) &&
      (!attributes.product || drink.product === attributes.product) &&
      (!attributes.size || !drink.size || drink.size === attributes.size),
  );
}

function espressoShotEstimate(shots: number): CaffeineEstimate {
  return {
    lowMg: 55 * shots,
    typicalMg: 63 * shots,
    highMg: 75 * shots,
    confidence: "medium",
    source: {
      label: "Caffeine Check espresso reference — shots vary",
      kind: "project-reference",
    },
    assumptions: [`${shots} espresso shot${shots === 1 ? "" : "s"}.`],
  };
}

function withShots(
  estimate: CaffeineEstimate,
  attributes: DrinkAttributes,
): CaffeineEstimate {
  const count =
    attributes.extraShots ??
    (attributes.product === "espresso" ? attributes.shots : undefined);
  if (!count) return estimate;

  const shots = espressoShotEstimate(count);
  if (attributes.product === "espresso" && attributes.shots) return shots;

  return {
    lowMg: estimate.lowMg + shots.lowMg,
    typicalMg: estimate.typicalMg + shots.typicalMg,
    highMg: estimate.highMg + shots.highMg,
    confidence: "medium",
    source: estimate.source,
    assumptions: [
      ...estimate.assumptions,
      `Includes ${count} extra espresso shot${count === 1 ? "" : "s"}.`,
    ],
  };
}

export function resolveDrinkAttributes(
  attributes: DrinkAttributes,
  engine: InterpretationEngine = "local-baseline",
): Interpretation {
  if (!attributes.rawText) {
    return {
      status: "unresolved",
      label: "No drink yet",
      attributes,
      explanation: "Describe a drink to begin.",
      engine,
    };
  }

  const explicit = estimateForExplicitMg(attributes);
  if (explicit) {
    return {
      status: "resolved",
      label: labelFor(attributes),
      attributes,
      estimate: explicit,
      explanation:
        "The amount came directly from your description, so no recipe lookup was needed.",
      engine,
    };
  }

  if (
    attributes.brand === "starbucks" &&
    (attributes.product === "americano" || attributes.product === "latte") &&
    !attributes.size
  ) {
    return {
      status: "needs-clarification",
      label: labelFor(attributes),
      attributes,
      clarification: {
        field: "size",
        question: "Which Starbucks size was it?",
        reason: "Size changes the number of espresso shots and the estimate.",
        options: [
          { label: "Tall", value: "tall", detail: "12 fl oz" },
          { label: "Grande", value: "grande", detail: "16 fl oz" },
          { label: "Venti", value: "venti", detail: "20 fl oz" },
        ],
      },
      explanation: "One detail would materially improve this estimate.",
      engine,
    };
  }

  if (attributes.product === "espresso" && !attributes.shots) {
    return {
      status: "needs-clarification",
      label: labelFor(attributes),
      attributes,
      clarification: {
        field: "shots",
        question: "How many espresso shots?",
        reason: "Each shot adds roughly another shot-sized dose.",
        options: [
          { label: "Single", value: "1" },
          { label: "Double", value: "2" },
          { label: "Triple", value: "3" },
        ],
      },
      explanation: "Shot count is the most useful missing detail.",
      engine,
    };
  }

  const matched = matchCatalog(attributes);
  if (!matched) {
    return {
      status: "unresolved",
      label: labelFor(attributes),
      attributes,
      explanation:
        "The local baseline could not resolve this drink without inventing a number. Enter the label amount or use the manual list.",
      engine,
    };
  }

  const base: CaffeineEstimate = {
    ...matched.estimate,
    assumptions: [
      matched.size
        ? `Matched the ${matched.size} reference recipe.`
        : "Matched a typical reference recipe; preparation can vary.",
    ],
  };
  const estimate = withShots(base, attributes);

  return {
    status: "resolved",
    label: labelFor(attributes, matched),
    attributes,
    estimate,
    explanation:
      estimate.lowMg === estimate.highMg
        ? "The estimate uses a supplied label value."
        : "A range is shown because recipes and preparation vary.",
    engine,
  };
}

export function interpretDrink(rawText: string): Interpretation {
  return resolveDrinkAttributes(extractDrinkAttributes(rawText));
}

export function answerClarification(
  interpretation: Interpretation,
  value: string,
): Interpretation {
  if (!interpretation.clarification) return interpretation;
  const attributes: DrinkAttributes = {
    ...interpretation.attributes,
    [interpretation.clarification.field]:
      interpretation.clarification.field === "shots" ? Number(value) : value,
  };

  return resolveDrinkAttributes(attributes, interpretation.engine);
}

export function interpretationFromPreset(drink: CatalogDrink): Interpretation {
  return {
    status: "resolved",
    label: drink.label,
    attributes: {
      rawText: drink.label,
      brand: drink.brand,
      product: drink.product,
      size: drink.size,
    },
    estimate: {
      ...drink.estimate,
      assumptions: [
        drink.size
          ? `Matched the ${drink.size} reference recipe.`
          : "Matched a typical reference recipe; preparation can vary.",
      ],
    },
    explanation: "Selected from the same curated resolver used by text entry.",
    engine: "local-baseline",
  };
}
