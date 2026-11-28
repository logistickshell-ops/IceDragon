import type { DragonMood, WeatherKind } from "../types";

export interface WeatherInfo {
  kind: WeatherKind;
  label: string;
}

export interface ScenePreset {
  id: string;
  title: string;
  badge: string;
  kind: WeatherKind;
  isDay: boolean;
  temp: number;
  wind: number;
  label: string;
}

export const SCENE_PRESETS: ScenePreset[] = [
  {
    id: "sunny",
    title: "Очки",
    badge: "🕶️",
    kind: "clear",
    isDay: true,
    temp: 21,
    wind: 8,
    label: "Ясно · шляпа + очки",
  },
  {
    id: "rain",
    title: "Зонтик",
    badge: "☂️",
    kind: "rain",
    isDay: true,
    temp: 13,
    wind: 14,
    label: "Дождь · дождевик",
  },
  {
    id: "drizzle",
    title: "Радуга",
    badge: "🌈",
    kind: "drizzle",
    isDay: true,
    temp: 14,
    wind: 7,
    label: "Морось · лягушка + радуга",
  },
  {
    id: "snow",
    title: "Снежки",
    badge: "⛄",
    kind: "snow",
    isDay: true,
    temp: -7,
    wind: 10,
    label: "Снегопад · шарф!",
  },
  {
    id: "blizzard",
    title: "Метель",
    badge: "🌨️",
    kind: "snow",
    isDay: false,
    temp: -12,
    wind: 26,
    label: "Метель · ночь",
  },
  {
    id: "night",
    title: "Фонарик",
    badge: "🏮",
    kind: "clear",
    isDay: false,
    temp: 9,
    wind: 6,
    label: "Ночь · колпак + мишка",
  },
  {
    id: "hot",
    title: "Жара",
    badge: "🍦",
    kind: "clear",
    isDay: true,
    temp: 31,
    wind: 5,
    label: "Жара · веер + арбуз",
  },
  {
    id: "heatwave",
    title: "Пекло",
    badge: "🥵",
    kind: "clear",
    isDay: true,
    temp: 35,
    wind: 9,
    label: "Пекло · марево",
  },
  {
    id: "storm",
    title: "Гроза",
    badge: "⛈️",
    kind: "storm",
    isDay: false,
    temp: 15,
    wind: 32,
    label: "Гроза · зонт + град",
  },
  {
    id: "fog",
    title: "Туман",
    badge: "🦔",
    kind: "fog",
    isDay: true,
    temp: 8,
    wind: 4,
    label: "Туман · детектив",
  },
  {
    id: "wind",
    title: "Змей",
    badge: "🪁",
    kind: "cloudy",
    isDay: true,
    temp: 16,
    wind: 24,
    label: "Ветер · вертушка",
  },
  {
    id: "cozy",
    title: "Какао",
    badge: "☕",
    kind: "cloudy",
    isDay: true,
    temp: 11,
    wind: 7,
    label: "Пасмурно · тучка-питомец",
  },
];

export function interpretWeather(code: number, isDay: boolean): WeatherInfo {
  if (code === 0) {
    return { kind: "clear", label: isDay ? "Ясно" : "Ясная ночь" };
  }
  if (code === 1) {
    return { kind: "clear", label: isDay ? "Почти ясно" : "Почти ясная ночь" };
  }
  if (code === 2) {
    return { kind: "cloudy", label: "Переменная облачность" };
  }
  if (code === 3) {
    return { kind: "cloudy", label: "Пасмурно" };
  }
  if (code === 45 || code === 48) {
    return { kind: "fog", label: code === 48 ? "Изморозь" : "Туман" };
  }
  if (code >= 51 && code <= 57) {
    return { kind: "drizzle", label: code >= 56 ? "Ледяная морось" : "Морось" };
  }
  if (code >= 61 && code <= 67) {
    return { kind: "rain", label: code >= 66 ? "Ледяной дождь" : "Дождь" };
  }
  if (code >= 71 && code <= 77) {
    return { kind: "snow", label: "Снег" };
  }
  if (code >= 80 && code <= 82) {
    return { kind: "rain", label: "Ливень" };
  }
  if (code === 85 || code === 86) {
    return { kind: "snow", label: "Снегопад" };
  }
  if (code >= 95) {
    return { kind: "storm", label: code >= 96 ? "Гроза с градом" : "Гроза" };
  }
  return { kind: "cloudy", label: "Облачно" };
}

export function dragonMood(
  kind: WeatherKind,
  temp: number,
  isDay: boolean
): DragonMood {
  if (kind === "storm") return "scared";
  if (kind === "snow") return "coldjoy";
  if (kind === "rain") return "grumpy";
  if (kind === "drizzle") return "grumpy";
  if (kind === "fog") return isDay ? "neutral" : "sleepy";
  if (temp >= 26) return "hot";
  if (!isDay && kind === "clear") return "sleepy";
  if (kind === "clear" && temp <= 5) return "coldjoy";
  if (kind === "clear") return "happy";
  return "neutral";
}

export const PHRASES: Record<DragonMood | WeatherKind | "generic", string[]> = {
  generic: ["Юпь юпь!", "Привет, бро!", "Магия в воздухе!", "Тапни меня!"],
  happy: [
    "Шляпа + очки = стиль! 😎",
    "Пыльца кружится!",
    "Лучи греют чешую!",
    "Бабочки вокруг!",
    "Соломенная шляпка топ!",
  ],
  neutral: [
    "Какао с зефирками ☕",
    "Тучка-питомец рядом!",
    "Вертушка крутится! 🌀",
    "Листики летят...",
    "Где моё золото?",
  ],
  grumpy: [
    "Под зонтиком сухо! ☂️",
    "Ква-ква в луже!",
    "Брызги — пли-пли!",
    "Лягушачья шапка рулит!",
    "Радуга после дождя! 🌈",
  ],
  scared: [
    "Держу зонтик!!",
    "Град стучит!!",
    "Ой, трясёт!",
    "Двойная молния! ⚡⚡",
  ],
  sleepy: [
    "Колпак набок... Zzz",
    "Мишка обнимает 🧸",
    "Свечу фонариком ✨",
    "Гало вокруг луны...",
    "Загадай желание!",
  ],
  coldjoy: [
    "Шарф развевается!! ❄️",
    "Мороз бодрит!",
    "Лёд искрится!",
    "Снеговик — мой бро!",
    "ЮПЬ ЮПЬ!!!",
  ],
  hot: [
    "Веер машет! Арбуз! 🍉",
    "Марево плывёт...",
    "Спасаюсь мороженкой 🍦",
    "Не растаять бы...",
  ],
  clear: ["Лучи крутятся!", "Пыльца летит!", "Солнышко!"],
  cloudy: ["Тучки с мордочками!", "Змей в небесах!", "Вертушка жужжит!"],
  fog: ["Я детектив! 🔍", "Ёжи-и-ик! Ты где?", "Мошкара светится"],
  drizzle: ["Лягушачья шапка!", "Радуга! 🌈", "Дымка стелется..."],
  rain: ["Лужи звенят!", "Брызги вверх!", "Радуга близко!"],
  snow: ["Сугроб искрит!", "Снег валит!", "Снежная битва!"],
  storm: ["Унесёт как Мэри Поппинс!", "Град!", "Береги зонт!"],
};

/** From this wind speed (km/h) things get blown around: kite, pinwheel, blizzard. */
export const WINDY_KMH = 16;

/** Snowfall plus strong wind. */
export function isBlizzard(kind: WeatherKind, wind: number): boolean {
  return kind === "snow" && wind >= WINDY_KMH;
}

/** 0..1 — how hard a blizzard blows: 16 km/h → 0, 40+ km/h → 1. */
export function blizzardForce(wind: number): number {
  return Math.min(1, Math.max(0, (wind - WINDY_KMH) / 24));
}

export function pickPhrase(
  mood: DragonMood,
  kind: WeatherKind,
  extra?: { isDay?: boolean; wind?: number; temp?: number }
): string {
  const wind = extra?.wind ?? 0;
  const storm = kind === "storm";
  const bonus: string[] = [];
  // in a thunderstorm the dragon holds only the umbrella — no lantern, no pinwheel
  if (extra?.isDay === false && !storm) {
    bonus.push("Фонарик греет лапку", "Видел падающую звезду?", "Ночной дозор 🏮");
  }
  if (isBlizzard(kind, wind)) {
    bonus.push("Метель метёт! 🌬️", "Метель — ух!", "Снег летит в мордочку!", "Ух, как дует!");
  } else if (wind >= WINDY_KMH && !storm) {
    bonus.push("Вертушка свистит! 🌀", "Ветер в крыльях!");
    if (kind === "cloudy") bonus.push("Змей выше туч! 🪁", "Держу ниточку крепко!");
  }
  if (kind === "drizzle" && extra?.isDay !== false) {
    bonus.push("Радуга-дуга! 🌈", "Лягушачья шапка не промокает!");
  }
  if (kind === "fog") {
    bonus.push("Элементарно, Ватсон! 🔍", "Лупа всё видит!");
  }
  if ((extra?.temp ?? 20) >= 30 && kind === "clear") {
    bonus.push("Воздух дрожит!", "Веер, спасай! 🪭");
  }
  const pool = [
    ...(PHRASES[mood] ?? []),
    ...(PHRASES[kind] ?? []),
    ...bonus,
    ...PHRASES.generic,
  ];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function windLabel(deg: number): string {
  const dirs = ["С", "СВ", "В", "ЮВ", "Ю", "ЮЗ", "З", "СЗ"];
  return dirs[Math.round(deg / 45) % 8];
}

export function formatHour(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

export function formatDay(iso: string, index: number): string {
  if (index === 0) return "Сегодня";
  if (index === 1) return "Завтра";
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("ru-RU", { weekday: "short" });
}

export const STORAGE_KEY = "ice-dragon-city-v1";
