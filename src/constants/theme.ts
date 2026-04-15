import type { PaletteColors, RewardRarity } from "../types";

export const defaultPalette: PaletteColors = {
  background: "#0A0A0A",
  card: "#121212",
  text: "#F4F4F5",
  muted: "#A1A1AA",
  accent: "#8B5CF6",
  accentMuted: "#6D28D9",
};

export interface PaletteCatalogItem {
  id: string;
  name: string;
  description: string;
  colors: PaletteColors;
  cost: number;
  rarity: RewardRarity;
}

export const paletteCatalog: PaletteCatalogItem[] = [
  {
    id: "default",
    name: "Twilight",
    description: "The default dark violet theme",
    colors: defaultPalette,
    cost: 0,
    rarity: "common",
  },
  {
    id: "midnight_aurora",
    name: "Midnight Aurora",
    description: "Cool emerald tones for late-night focus",
    colors: {
      background: "#0B0D1A",
      card: "#131629",
      text: "#E8ECF4",
      muted: "#7B83A6",
      accent: "#6EE7B7",
      accentMuted: "#34D399",
    },
    cost: 50,
    rarity: "common",
  },
  {
    id: "ember_glow",
    name: "Ember Glow",
    description: "Warm amber light like a campfire",
    colors: {
      background: "#0F0A07",
      card: "#1A1209",
      text: "#FEF3C7",
      muted: "#B8975A",
      accent: "#F59E0B",
      accentMuted: "#D97706",
    },
    cost: 75,
    rarity: "common",
  },
  {
    id: "deep_ocean",
    name: "Deep Ocean",
    description: "Calm blue depths for steady flow",
    colors: {
      background: "#040D12",
      card: "#071A24",
      text: "#E0F2FE",
      muted: "#7AA2B8",
      accent: "#38BDF8",
      accentMuted: "#0EA5E9",
    },
    cost: 75,
    rarity: "common",
  },
  {
    id: "rose_quartz",
    name: "Rose Quartz",
    description: "Soft pink hues, gentle and grounding",
    colors: {
      background: "#0F0A0C",
      card: "#1A1215",
      text: "#FDE8F0",
      muted: "#B87A8F",
      accent: "#F472B6",
      accentMuted: "#EC4899",
    },
    cost: 100,
    rarity: "rare",
  },
  {
    id: "forest_moss",
    name: "Forest Moss",
    description: "Natural greens for a grounded mind",
    colors: {
      background: "#070D07",
      card: "#0F1A0F",
      text: "#ECFCE5",
      muted: "#7AB87A",
      accent: "#4ADE80",
      accentMuted: "#22C55E",
    },
    cost: 100,
    rarity: "rare",
  },
  {
    id: "solar_flare",
    name: "Solar Flare",
    description: "Blazing energy for maximum drive",
    colors: {
      background: "#0F0706",
      card: "#1F100A",
      text: "#FFF7ED",
      muted: "#C4956A",
      accent: "#FB923C",
      accentMuted: "#EA580C",
    },
    cost: 200,
    rarity: "legendary",
  },
];

export const seedPalettes: Record<string, PaletteColors> = Object.fromEntries(
  paletteCatalog
    .filter((p) => p.id !== "default")
    .map((p) => [p.id, p.colors])
);

export const MAX_PULSE_MINUTES = 120;
export const MIN_PULSE_MINUTES = 5;
export const DEFAULT_MICRO_STEP_MINUTES = 5;
export const FOCUS_ENERGY_REWARDS = [5, 10, 15, 25] as const;
