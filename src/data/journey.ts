import type { WeatherKind } from "../types";
import { weatherAdvice } from "./advice";

export const PROFILE_KEY = "ice-dragon-profile-v1";
export const SESSION_GAP = 30 * 60 * 1000;
export const WEATHER_KINDS: WeatherKind[] = ["clear", "cloudy", "fog", "drizzle", "rain", "snow", "storm"];

export interface WeatherContext {
  kind: WeatherKind;
  temp: number;
  apparent?: number;
  wind: number;
  gusts?: number;
  isDay: boolean;
  uvIndex?: number;
  popNow?: number | null;
  cityKey: string;
}

export type RewardSlot = "charm" | "eyewear" | "companion" | "umbrella" | "scarf" | "lantern" | "hat" | "wind" | "head";
export type Equipment = Partial<Record<RewardSlot, RewardId>>;
export type RewardId = "star-pin" | "shades" | "cloud-pet" | "rainbow-umbrella" | "aurora-scarf" | "moon-lantern" | "friend-ribbon" | "heart-charm" | "gold-panama" | "wind-ribbons" | "photo-medal" | "explorer-compass" | "ice-crown";
export type AchievementId = "hello" | "sunshine" | "cloud-catcher" | "rain-friend" | "ice-home" | "night-watch" | "return-three" | "best-friends" | "well-prepared" | "wind-rider" | "photographer" | "traveller" | "weather-keeper";
export type GameIconName = "star" | "sun" | "cloud" | "umbrella" | "snow" | "moon" | "heart" | "hat" | "wind" | "camera" | "compass" | "crown" | "profile" | "check" | "lock" | "close" | "glasses" | "ribbon";

export interface Reward {
  id: RewardId;
  slot: RewardSlot;
  name: string;
  description: string;
  when: string;
  icon: GameIconName;
}

export const REWARDS: Reward[] = [
  { id: "star-pin", slot: "charm", name: "Звёздная брошь", description: "Первая искорка вашей дружбы.", when: "На грудке в любую погоду", icon: "star" },
  { id: "shades", slot: "eyewear", name: "Солнечные очки", description: "Ледяной дракон тоже любит быть на стиле.", when: "Днём, когда ясно и нет мороза", icon: "glasses" },
  { id: "cloud-pet", slot: "companion", name: "Тучка-питомец", description: "Пойманное облачко теперь летает рядом.", when: "Днём при ясной или облачной погоде", icon: "cloud" },
  { id: "rainbow-umbrella", slot: "umbrella", name: "Радужный зонт", description: "Новая расцветка любимого зонтика.", when: "В дождь, морось или грозу", icon: "umbrella" },
  { id: "aurora-scarf", slot: "scarf", name: "Северное сияние", description: "Мятно-фиолетовый зимний шарф.", when: "В снег или мороз от −4 °C", icon: "snow" },
  { id: "moon-lantern", slot: "lantern", name: "Лунный фонарь", description: "Мягкий голубой свет для ночных полётов.", when: "Ночью или в тумане, кроме грозы", icon: "moon" },
  { id: "friend-ribbon", slot: "charm", name: "Лента дружбы", description: "Маленький бантик для постоянного гостя.", when: "На грудке вместо другой броши", icon: "ribbon" },
  { id: "heart-charm", slot: "charm", name: "Сердечко", description: "Дракон запомнил твою заботу.", when: "На грудке вместо другой броши", icon: "heart" },
  { id: "gold-panama", slot: "hat", name: "Золотая панамка", description: "Золотистая лента и сияющий цветок.", when: "Днём в ясную тёплую погоду", icon: "hat" },
  { id: "wind-ribbons", slot: "wind", name: "Ленты ветра", description: "Новые цвета вертушки и летнего шарфика.", when: "При ветре от 16 км/ч, без снега и грозы", icon: "wind" },
  { id: "photo-medal", slot: "charm", name: "Медаль фотографа", description: "Самый фотогеничный дракон в прогнозе.", when: "На грудке вместо другой броши", icon: "camera" },
  { id: "explorer-compass", slot: "charm", name: "Компас искателя", description: "Для полётов в новые города.", when: "На грудке вместо другой броши", icon: "compass" },
  { id: "ice-crown", slot: "head", name: "Ледяная корона", description: "Знак хранителя пяти погодных стихий.", when: "Вместо панамки днём, в ясную или облачную погоду", icon: "crown" },
];

export interface DragonProfile {
  version: 1;
  name: string;
  createdAt: number;
  lastActiveAt: number;
  visits: number;
  pats: number;
  lastPatAt: number;
  cloudCatches: number;
  lastCatchAt: number;
  photos: number;
  adviceCount: number;
  adviceKeys: string[];
  cities: string[];
  weatherSeen: WeatherKind[];
  conditions: { sunny: boolean; rainy: boolean; frosty: boolean; night: boolean; windy: boolean };
  earned: Partial<Record<AchievementId, number>>;
  equipped: Partial<Record<RewardSlot, RewardId>>;
}

export interface Achievement {
  id: AchievementId;
  title: string;
  description: string;
  icon: GameIconName;
  xp: number;
  goal: number;
  reward: RewardId;
  value: (p: DragonProfile) => number;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "hello", title: "Первое знакомство", description: "Погладь дракона: нажми на него при реальной погоде.", icon: "star", xp: 10, goal: 1, reward: "star-pin", value: p => p.pats },
  { id: "sunshine", title: "Солнышко", description: "Загляни к дракону в ясный день по данным Open-Meteo.", icon: "sun", xp: 25, goal: 1, reward: "shades", value: p => +p.conditions.sunny },
  { id: "cloud-catcher", title: "Ловец облаков", description: "Поймай облачко рядом с драконом. Оно появляется в облачность, дождь, морось и туман.", icon: "cloud", xp: 30, goal: 1, reward: "cloud-pet", value: p => p.cloudCatches },
  { id: "rain-friend", title: "Друг дождя", description: "Встреть с драконом настоящий дождь или морось.", icon: "umbrella", xp: 25, goal: 1, reward: "rainbow-umbrella", value: p => +p.conditions.rainy },
  { id: "ice-home", title: "Родная стихия", description: "Загляни в снегопад или при температуре 0 °C и ниже.", icon: "snow", xp: 25, goal: 1, reward: "aurora-scarf", value: p => +p.conditions.frosty },
  { id: "night-watch", title: "Ночной дозор", description: "Проверь погоду, когда в выбранном городе ночь.", icon: "moon", xp: 25, goal: 1, reward: "moon-lantern", value: p => +p.conditions.night },
  { id: "return-three", title: "Снова вместе", description: "Зайди 3 раза. Новый визит считается после 30 минут отсутствия; перезагрузка не считается.", icon: "ribbon", xp: 40, goal: 3, reward: "friend-ribbon", value: p => p.visits },
  { id: "best-friends", title: "Лучшие друзья", description: "Погладь дракона 10 раз. Засчитывается не чаще раза в секунду.", icon: "heart", xp: 30, goal: 10, reward: "heart-charm", value: p => p.pats },
  { id: "well-prepared", title: "Готов к прогулке", description: "Отметь погодные советы выполненными 3 раза. Один совет в городе считается раз в день.", icon: "hat", xp: 35, goal: 3, reward: "gold-panama", value: p => p.adviceCount },
  { id: "wind-rider", title: "На крыльях ветра", description: "Встреть ветер от 16 км/ч в реальном прогнозе.", icon: "wind", xp: 25, goal: 1, reward: "wind-ribbons", value: p => +p.conditions.windy },
  { id: "photographer", title: "На память", description: "Сделай снимок дракона кнопкой «Снимок» вне демо-режима.", icon: "camera", xp: 25, goal: 1, reward: "photo-medal", value: p => p.photos },
  { id: "traveller", title: "Путешественник", description: "Узнай реальную погоду в 3 разных городах.", icon: "compass", xp: 40, goal: 3, reward: "explorer-compass", value: p => p.cities.length },
  { id: "weather-keeper", title: "Хранитель погоды", description: "Увидь 5 разных типов реальной погоды. Демо-сцены не считаются.", icon: "crown", xp: 70, goal: 5, reward: "ice-crown", value: p => p.weatherSeen.length },
];

export function createProfile(now: number): DragonProfile {
  return { version: 1, name: "Айс", createdAt: now, lastActiveAt: 0, visits: 0, pats: 0, lastPatAt: 0, cloudCatches: 0, lastCatchAt: 0, photos: 0, adviceCount: 0, adviceKeys: [], cities: [], weatherSeen: [], conditions: { sunny: false, rainy: false, frosty: false, night: false, windy: false }, earned: {}, equipped: {} };
}

const object = (v: unknown): Record<string, unknown> => v !== null && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
const count = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(Math.min(v, Number.MAX_SAFE_INTEGER)) : 0;
const strings = (v: unknown, limit: number): string[] => Array.isArray(v) ? [...new Set(v.filter((s): s is string => typeof s === "string" && s.length <= 160))].slice(-limit) : [];
export const cleanName = (name: string) => name.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, 24) || "Айс";

export function parseProfile(raw: string | null, now = Date.now()): DragonProfile {
  try {
    const data = object(JSON.parse(raw ?? "null"));
    if (data.version !== 1) return createProfile(now);
    const p = createProfile(now);
    p.name = typeof data.name === "string" ? cleanName(data.name) : p.name;
    p.createdAt = count(data.createdAt) || now;
    for (const key of ["lastActiveAt", "visits", "pats", "lastPatAt", "cloudCatches", "lastCatchAt", "photos"] as const) p[key] = count(data[key]);
    p.adviceKeys = strings(data.adviceKeys, 400);
    p.adviceCount = Math.max(count(data.adviceCount), p.adviceKeys.length);
    p.cities = strings(data.cities, 100);
    p.weatherSeen = strings(data.weatherSeen, 7).filter((s): s is WeatherKind => WEATHER_KINDS.includes(s as WeatherKind));
    const conditions = object(data.conditions);
    for (const key of Object.keys(p.conditions) as (keyof DragonProfile["conditions"])[]) p.conditions[key] = conditions[key] === true;
    const earned = object(data.earned);
    for (const a of ACHIEVEMENTS) if (count(earned[a.id])) p.earned[a.id] = count(earned[a.id]);
    const equipped = object(data.equipped);
    for (const reward of REWARDS) {
      if (equipped[reward.slot] === reward.id && hasReward(p, reward.id)) p.equipped[reward.slot] = reward.id;
    }
    return p;
  } catch {
    return createProfile(now);
  }
}

export function hasReward(p: DragonProfile, id: RewardId): boolean {
  return ACHIEVEMENTS.some(a => a.reward === id && !!p.earned[a.id]);
}

export function wears(p: DragonProfile, id: RewardId): boolean {
  const reward = REWARDS.find(r => r.id === id);
  return !!reward && hasReward(p, id) && p.equipped[reward.slot] === id;
}

export function equipmentFor(p: DragonProfile, demo = false): Equipment {
  const result: Equipment = {};
  for (const r of REWARDS) if (wears(p, r.id)) result[r.slot] = r.id;
  if (demo) {
    for (const r of REWARDS) if (r.slot !== "charm" && r.slot !== "head") result[r.slot] ??= r.id;
  }
  return result;
}

export const crownVisible = (equipment: Equipment, w: Pick<WeatherContext, "kind" | "isDay" | "temp">) => equipment.head === "ice-crown" && w.isDay && w.temp > 5 && (w.kind === "clear" || w.kind === "cloudy");

export const cloudAvailable = (kind: WeatherKind) => ["cloudy", "rain", "drizzle", "fog"].includes(kind);
export const cityIdentity = (lat: number, lon: number) => `${lat.toFixed(2)},${lon.toFixed(2)}`;
export function localDay(now: number): string {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export const adviceKey = (weather: WeatherContext, id: string, now: number) => `${localDay(now)}|${weather.cityKey}|${id}`;

export type JourneyEvent =
  | { type: "visit" }
  | { type: "heartbeat" }
  | { type: "observe" | "pat" | "catch" | "photo"; weather: WeatherContext; demo?: boolean }
  | { type: "advice"; weather: WeatherContext; adviceId: string; demo?: boolean }
  | { type: "name"; name: string }
  | { type: "equip"; reward: RewardId };

/** Pure reducer: only completed achievements grant XP; weather refreshes never count as visits. */
export function advanceProfile(previous: DragonProfile, event: JourneyEvent, now: number): { profile: DragonProfile; unlocked: AchievementId[] } {
  if ("demo" in event && event.demo) return { profile: previous, unlocked: [] };
  const p: DragonProfile = { ...previous, conditions: { ...previous.conditions }, earned: { ...previous.earned }, equipped: { ...previous.equipped } };
  if (event.type === "visit") {
    if (!p.visits || now - p.lastActiveAt >= SESSION_GAP) p.visits += 1;
    p.lastActiveAt = Math.max(now, p.lastActiveAt);
  } else if (event.type === "heartbeat") {
    p.lastActiveAt = Math.max(now, p.lastActiveAt);
    return { profile: p, unlocked: [] };
  } else if (event.type === "name") {
    p.name = cleanName(event.name);
  } else if (event.type === "equip") {
    const reward = REWARDS.find(r => r.id === event.reward);
    if (!reward || !hasReward(p, reward.id)) return { profile: previous, unlocked: [] };
    if (p.equipped[reward.slot] === reward.id) delete p.equipped[reward.slot];
    else p.equipped[reward.slot] = reward.id;
  } else {
    const w = event.weather;
    if (!WEATHER_KINDS.includes(w.kind) || !Number.isFinite(w.temp) || !Number.isFinite(w.wind)) return { profile: previous, unlocked: [] };
    if (event.type === "observe") {
      p.weatherSeen = [...new Set([...p.weatherSeen, w.kind])];
      p.cities = [...new Set([...p.cities, w.cityKey])].slice(-100);
      p.conditions.sunny ||= w.kind === "clear" && w.isDay;
      p.conditions.rainy ||= w.kind === "rain" || w.kind === "drizzle";
      p.conditions.frosty ||= w.kind === "snow" || w.temp <= 0;
      p.conditions.night ||= !w.isDay;
      p.conditions.windy ||= w.wind >= 16;
    } else if (event.type === "pat") {
      if (!p.lastPatAt || now - p.lastPatAt >= 1000) { p.pats += 1; p.lastPatAt = now; }
    } else if (event.type === "catch") {
      if (cloudAvailable(w.kind) && (!p.lastCatchAt || now - p.lastCatchAt >= 10000)) { p.cloudCatches += 1; p.lastCatchAt = now; }
    } else if (event.type === "photo") {
      p.photos += 1;
    } else if (event.type === "advice") {
      const key = adviceKey(w, event.adviceId, now);
      if (weatherAdvice(w).some(tip => tip.id === event.adviceId) && !p.adviceKeys.includes(key)) {
        p.adviceCount += 1;
        p.adviceKeys = [...p.adviceKeys, key].slice(-400);
      }
    }
    p.lastActiveAt = Math.max(now, p.lastActiveAt);
  }
  const unlocked: AchievementId[] = [];
  for (const a of ACHIEVEMENTS) {
    if (!p.earned[a.id] && a.value(p) >= a.goal) {
      p.earned[a.id] = now;
      unlocked.push(a.id);
      const reward = REWARDS.find(r => r.id === a.reward)!;
      if (!p.equipped[reward.slot]) p.equipped[reward.slot] = reward.id;
    }
  }
  return { profile: p, unlocked };
}

export function levelInfo(p: DragonProfile) {
  const xp = ACHIEVEMENTS.reduce((sum, a) => sum + (p.earned[a.id] ? a.xp : 0), 0);
  const steps = [0, 50, 120, 220, 360, 500];
  const titles = ["Ледяной малыш", "Любопытный летун", "Друг облаков", "Искатель стихий", "Хранитель неба", "Легенда погоды"];
  const index = Math.max(0, steps.filter(s => xp >= s).length - 1);
  return { xp, level: index + 1, title: titles[index], floor: steps[index], next: steps[index + 1] ?? null };
}