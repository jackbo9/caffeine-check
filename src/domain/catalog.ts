import type { CaffeineEstimate, DrinkAttributes, SourceNote } from "./types";

export interface CatalogDrink {
  id: string;
  label: string;
  brand?: DrinkAttributes["brand"];
  product: NonNullable<DrinkAttributes["product"]>;
  size?: DrinkAttributes["size"];
  estimate: Omit<CaffeineEstimate, "assumptions">;
}

export const FDA_REFERENCE: SourceNote = {
  label: "FDA general reference for most healthy adults",
  url: "https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much",
  accessedOn: "2026-07-26",
  kind: "research",
};

const STARBUCKS_AMERICANO_SOURCE: SourceNote = {
  label: "Starbucks Caffè Americano nutrition",
  url: "https://www.starbucks.com/menu/product/406/hot/nutrition",
  accessedOn: "2026-07-26",
  kind: "manufacturer",
};

const STARBUCKS_LATTE_SOURCE: SourceNote = {
  label: "Starbucks Caffè Latte nutrition",
  url: "https://www.starbucks.com/menu/product/407/hot/nutrition",
  accessedOn: "2026-07-26",
  kind: "manufacturer",
};

const RED_BULL_SOURCE: SourceNote = {
  label: "Red Bull Energy Drink ingredients (UK)",
  url: "https://www.redbull.com/gb-en/energydrink/products/red-bull-energy-drink-ingredients-list",
  accessedOn: "2026-07-26",
  kind: "manufacturer",
};

const MONSTER_SOURCE: SourceNote = {
  label: "Monster Original Green 500ml (UK)",
  url: "https://www.monsterenergy.com/en-gb/energy-drinks/monster-energy/original-green/",
  accessedOn: "2026-07-26",
  kind: "manufacturer",
};

const PROJECT_REFERENCE: SourceNote = {
  label: "Caffeine Check working reference — recipe and market vary",
  kind: "project-reference",
  accessedOn: "2026-07-26",
};

const manufacturerEstimate = (
  typicalMg: number,
  source: SourceNote,
  spread = 0.08,
): Omit<CaffeineEstimate, "assumptions"> => ({
  lowMg: Math.round(typicalMg * (1 - spread)),
  typicalMg,
  highMg: Math.round(typicalMg * (1 + spread)),
  confidence: "high",
  source,
});

const variableEstimate = (
  lowMg: number,
  typicalMg: number,
  highMg: number,
): Omit<CaffeineEstimate, "assumptions"> => ({
  lowMg,
  typicalMg,
  highMg,
  confidence: "medium",
  source: PROJECT_REFERENCE,
});

export const CATALOG: CatalogDrink[] = [
  {
    id: "starbucks-americano-tall",
    label: "Starbucks Caffè Americano · Tall",
    brand: "starbucks",
    product: "americano",
    size: "tall",
    estimate: manufacturerEstimate(150, STARBUCKS_AMERICANO_SOURCE),
  },
  {
    id: "starbucks-americano-grande",
    label: "Starbucks Caffè Americano · Grande",
    brand: "starbucks",
    product: "americano",
    size: "grande",
    estimate: manufacturerEstimate(225, STARBUCKS_AMERICANO_SOURCE),
  },
  {
    id: "starbucks-americano-venti",
    label: "Starbucks Caffè Americano · Venti",
    brand: "starbucks",
    product: "americano",
    size: "venti",
    estimate: manufacturerEstimate(300, STARBUCKS_AMERICANO_SOURCE),
  },
  {
    id: "starbucks-latte-tall",
    label: "Starbucks Caffè Latte · Tall",
    brand: "starbucks",
    product: "latte",
    size: "tall",
    estimate: manufacturerEstimate(75, STARBUCKS_LATTE_SOURCE, 0.12),
  },
  {
    id: "starbucks-latte-grande",
    label: "Starbucks Caffè Latte · Grande",
    brand: "starbucks",
    product: "latte",
    size: "grande",
    estimate: manufacturerEstimate(150, STARBUCKS_LATTE_SOURCE, 0.12),
  },
  {
    id: "starbucks-latte-venti",
    label: "Starbucks Caffè Latte · Venti",
    brand: "starbucks",
    product: "latte",
    size: "venti",
    estimate: manufacturerEstimate(150, STARBUCKS_LATTE_SOURCE, 0.12),
  },
  {
    id: "luckin-latte",
    label: "Luckin latte · standard recipe",
    brand: "luckin",
    product: "latte",
    estimate: variableEstimate(100, 130, 160),
  },
  {
    id: "espresso-shot",
    label: "Espresso · single shot",
    product: "espresso",
    estimate: variableEstimate(55, 63, 75),
  },
  {
    id: "cold-brew",
    label: "Cold brew · 240ml",
    product: "cold-brew",
    estimate: variableEstimate(45, 65, 95),
  },
  {
    id: "matcha",
    label: "Prepared matcha drink",
    product: "matcha",
    estimate: variableEstimate(40, 70, 95),
  },
  {
    id: "green-tea",
    label: "Green tea · 240ml",
    product: "green-tea",
    estimate: variableEstimate(20, 30, 45),
  },
  {
    id: "black-tea",
    label: "Black tea · 240ml",
    product: "black-tea",
    estimate: variableEstimate(30, 50, 70),
  },
  {
    id: "milk-tea",
    label: "Milk tea · standard serving",
    product: "milk-tea",
    estimate: variableEstimate(30, 55, 90),
  },
  {
    id: "red-bull-250",
    label: "Red Bull · 250ml",
    brand: "red-bull",
    product: "energy-drink",
    size: "small",
    estimate: manufacturerEstimate(80, RED_BULL_SOURCE, 0),
  },
  {
    id: "monster-500",
    label: "Monster Energy · 500ml",
    brand: "monster",
    product: "energy-drink",
    size: "large",
    estimate: manufacturerEstimate(160, MONSTER_SOURCE, 0.05),
  },
  {
    id: "coffee-generic",
    label: "Brewed coffee · typical cup",
    product: "coffee",
    estimate: variableEstimate(70, 95, 140),
  },
];

export const MANUAL_PRESETS = CATALOG.filter((drink) =>
  [
    "starbucks-americano-grande",
    "starbucks-latte-grande",
    "luckin-latte",
    "espresso-shot",
    "cold-brew",
    "matcha",
    "green-tea",
    "red-bull-250",
  ].includes(drink.id),
);
