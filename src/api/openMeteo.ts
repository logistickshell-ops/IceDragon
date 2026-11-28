import type { City, GeoResult, WeatherSnapshot } from "../types";
import { interpretWeather } from "../data/weather";

const GEO = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST = "https://api.open-meteo.com/v1/forecast";
const REVERSE = "https://api.bigdatacloud.net/data/reverse-geocode-client";

export async function searchCities(query: string): Promise<City[]> {
  const url = `${GEO}?name=${encodeURIComponent(query)}&count=6&language=ru&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("geo failed");
  const data = await res.json();
  return (data.results ?? []).map((r: GeoResult) => ({
    name: r.name,
    country: r.country,
    admin1: r.admin1,
    lat: r.latitude,
    lon: r.longitude,
  }));
}

export async function reverseCity(lat: number, lon: number): Promise<City> {
  try {
    const url = `${REVERSE}?latitude=${lat}&longitude=${lon}&localityLanguage=ru`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const name =
        data.city ||
        data.locality ||
        data.principalSubdivision ||
        "Моё место";
      return {
        name,
        country: data.countryName,
        admin1: data.principalSubdivision,
        lat,
        lon,
      };
    }
  } catch {
    /* ignore */
  }
  return { name: "Моё место", lat, lon };
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherSnapshot> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "precipitation",
      "weather_code",
      "cloud_cover",
      "pressure_msl",
      "wind_speed_10m",
      "wind_direction_10m",
      "wind_gusts_10m",
    ].join(","),
    hourly: [
      "temperature_2m",
      "weather_code",
      "precipitation_probability",
      "dew_point_2m",
      "visibility",
      "uv_index",
    ].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "sunrise",
      "sunset",
      "uv_index_max",
      "precipitation_sum",
    ].join(","),
    timezone: "auto",
    forecast_days: "3",
  });

  const res = await fetch(`${FORECAST}?${params.toString()}`);
  if (!res.ok) throw new Error("weather failed");
  const data = await res.json();

  const cur = data.current;
  const code = cur.weather_code as number;
  const isDay = cur.is_day === 1;
  const info = interpretWeather(code, isDay);

  const hT: string[] = data.hourly?.time ?? [];
  // the hourly row for "right now": current.time is local, same timezone as hourly
  const nowIdx = Math.max(
    0,
    hT.findIndex((t) => t.slice(0, 13) === String(cur.time).slice(0, 13))
  );
  const at = <T,>(arr: T[] | undefined, fallback: T): T =>
    (arr && arr[nowIdx] !== undefined ? arr[nowIdx] : fallback) as T;

  const now = Date.now();
  const hourly = hT
    .map((t: string, i: number) => ({
      time: t,
      temp: data.hourly.temperature_2m[i] as number,
      code: data.hourly.weather_code[i] as number,
      pop: data.hourly.precipitation_probability?.[i] ?? null,
    }))
    .filter((h: { time: string }) => new Date(h.time).getTime() >= now - 30 * 60 * 1000)
    .slice(0, 8);

  const daily = (data.daily?.time ?? []).map((date: string, i: number) => ({
    date,
    code: data.daily.weather_code[i] as number,
    tMax: data.daily.temperature_2m_max[i] as number,
    tMin: data.daily.temperature_2m_min[i] as number,
  }));

  const uvNow = at<number | null>(data.hourly?.uv_index, null);

  return {
    temp: cur.temperature_2m,
    apparent: cur.apparent_temperature,
    humidity: cur.relative_humidity_2m,
    wind: cur.wind_speed_10m,
    windDir: cur.wind_direction_10m,
    gusts: cur.wind_gusts_10m ?? cur.wind_speed_10m,
    clouds: cur.cloud_cover,
    precipitation: cur.precipitation,
    pressure: cur.pressure_msl,
    dewPoint: at<number>(data.hourly?.dew_point_2m, NaN),
    visibility: at<number>(data.hourly?.visibility, NaN) / 1000,
    uvIndex: uvNow ?? (data.daily?.uv_index_max?.[0] as number | undefined) ?? 0,
    uvMax: data.daily?.uv_index_max?.[0] ?? 0,
    popNow: at<number | null>(data.hourly?.precipitation_probability, null),
    precipToday: data.daily?.precipitation_sum?.[0] ?? 0,
    sunrise: data.daily?.sunrise?.[0] ?? "",
    sunset: data.daily?.sunset?.[0] ?? "",
    code,
    isDay,
    kind: info.kind,
    label: info.label,
    hourly,
    daily,
    timezone: data.timezone ?? "auto",
  };
}
