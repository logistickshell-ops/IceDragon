export type GearCategory =
  | "hats"
  | "shades"
  | "umbrella"
  | "rainKit"
  | "snowKit"
  | "nightKit"
  | "held"
  | "dragonFx"
  | "companions";

export interface GearSettings {
  /** master switch for everything on/around the dragon */
  accessories: boolean;
  /** weather scene special effects (rain, snow, stars...) */
  fx: boolean;
  hats: boolean;
  shades: boolean;
  umbrella: boolean;
  rainKit: boolean;
  snowKit: boolean;
  nightKit: boolean;
  held: boolean;
  dragonFx: boolean;
  companions: boolean;
}

export const GEAR_CATEGORIES: GearCategory[] = [
  "hats",
  "shades",
  "umbrella",
  "rainKit",
  "snowKit",
  "nightKit",
  "held",
  "dragonFx",
  "companions",
];

export const DEFAULT_GEAR: GearSettings = {
  accessories: true,
  fx: true,
  hats: true,
  shades: true,
  umbrella: true,
  rainKit: true,
  snowKit: true,
  nightKit: true,
  held: true,
  dragonFx: true,
  companions: true,
};

const KEY = "ice-dragon-gear-v1";

export function loadGearSettings(): GearSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_GEAR };
    const parsed = JSON.parse(raw) as Partial<GearSettings>;
    const merged = { ...DEFAULT_GEAR, ...parsed };
    return merged;
  } catch {
    return { ...DEFAULT_GEAR };
  }
}

export function saveGearSettings(s: GearSettings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export function gearOn(s: GearSettings, cat: GearCategory): boolean {
  return s.accessories && s[cat];
}

export function allCategoriesOn(s: GearSettings): boolean {
  return GEAR_CATEGORIES.every((c) => s[c]);
}

export function applyMaster(s: GearSettings, on: boolean): GearSettings {
  const next = { ...s, accessories: on };
  for (const c of GEAR_CATEGORIES) next[c] = on;
  return next;
}

export const GEAR_LABELS: { key: GearCategory; icon: string; label: string }[] = [
  { key: "hats", icon: "🎩", label: "Шляпы и головные уборы" },
  { key: "shades", icon: "🕶️", label: "Солнечные очки" },
  { key: "umbrella", icon: "☂️", label: "Зонтик" },
  { key: "rainKit", icon: "👢", label: "Дождевик (шляпа-зюйдвестка)" },
  { key: "snowKit", icon: "🧣", label: "Зимний комплект (шапка, шарф)" },
  { key: "nightKit", icon: "🏮", label: "Ночной комплект (фонарь, колпак)" },
  { key: "held", icon: "🍦", label: "Вещи в лапах (какао, арбуз...)" },
  { key: "dragonFx", icon: "⚡", label: "Эффекты на драконе (искры)" },
  { key: "companions", icon: "⛄", label: "Компаньоны (снеговики, змей...)" },
];
