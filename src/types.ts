export type WeatherKind =
  | "clear"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "storm";

export type DragonMood =
  | "happy"
  | "neutral"
  | "grumpy"
  | "scared"
  | "sleepy"
  | "coldjoy"
  | "hot";

export interface City {
  name: string;
  country?: string;
  admin1?: string;
  lat: number;
  lon: number;
}

export interface HourPoint {
  time: string;
  temp: number;
  code: number;
  pop: number | null;
}

export interface DayPoint {
  date: string;
  code: number;
  tMax: number;
  tMin: number;
}

export interface WeatherSnapshot {
  temp: number;
  apparent: number;
  humidity: number;
  wind: number;
  windDir: number;
  /** wind gusts, km/h */
  gusts: number;
  clouds: number;
  precipitation: number;
  /** sea-level pressure, hPa */
  pressure: number;
  /** dew point, °C */
  dewPoint: number;
  /** horizontal visibility, km */
  visibility: number;
  /** UV index right now */
  uvIndex: number;
  /** UV index peak today */
  uvMax: number;
  /** precipitation probability for the current hour, % */
  popNow: number | null;
  /** total precipitation expected today, mm */
  precipToday: number;
  /** ISO local time, e.g. 2026-01-01T07:12 */
  sunrise: string;
  sunset: string;
  code: number;
  isDay: boolean;
  kind: WeatherKind;
  label: string;
  hourly: HourPoint[];
  daily: DayPoint[];
  timezone: string;
}

export interface GeoResult {
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}
