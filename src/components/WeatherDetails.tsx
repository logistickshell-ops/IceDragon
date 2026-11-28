import type { CSSProperties, ReactNode } from "react";
import type { WeatherSnapshot } from "../types";
import PixelIcon from "./PixelIcon";
import { formatDay, formatHour, windLabel } from "../data/weather";

interface Props {
  weather: WeatherSnapshot;
  isDay: boolean;
}

/* colours of the glow for each tile */
const C = {
  wind: "#5ce1ff",
  humid: "#6aa8ff",
  dew: "#8fd3ff",
  pressure: "#b79bff",
  clouds: "#c3ccd8",
  visibility: "#7ef9d0",
  uv: "#ffd166",
  rain: "#4cc9f0",
  sun: "#ffb36b",
} as const;

const uvColor = (uv: number) =>
  uv < 3 ? "#7ef9a8" : uv < 6 ? "#ffe066" : uv < 8 ? "#ffa94d" : uv < 11 ? "#ff6b6b" : "#c77dff";

const uvLevel = (uv: number) =>
  uv < 3 ? "низкий" : uv < 6 ? "средний" : uv < 8 ? "высокий" : uv < 11 ? "очень высокий" : "экстрем.";

const visLabel = (km: number) =>
  !Number.isFinite(km) ? "—" : km >= 10 ? "отличная" : km >= 4 ? "хорошая" : km >= 1 ? "дымка" : "туман";

const dewLabel = (dp: number) =>
  !Number.isFinite(dp) ? "—" : dp <= 10 ? "сухо" : dp <= 16 ? "комфортно" : dp <= 20 ? "влажно" : "душно";

const pressureLabel = (hpa: number) => {
  const mm = hpa * 0.750062;
  return mm >= 770 ? "высокое" : mm <= 745 ? "низкое" : "норма";
};

const cloudLabel = (c: number) => (c < 20 ? "ясно" : c < 60 ? "с просветами" : "пасмурно");

const hhmm = (iso: string) => (iso ? iso.slice(11, 16) : "—");

/** One highlighted metric tile. */
function Tile({
  icon,
  label,
  value,
  sub,
  color,
  valueColor,
}: {
  icon: string;
  label: string;
  value: ReactNode;
  sub?: string;
  color: string;
  valueColor?: string;
}) {
  const style = { ["--accent" as string]: color } as CSSProperties;
  return (
    <div className="stat-tile" style={style} title={label}>
      <div className="stat-head">
        <span className="stat-icon" aria-hidden>
          {icon}
        </span>
        <span className="stat-label">{label}</span>
      </div>
      <span className="stat-value" style={valueColor ? { color: valueColor } : undefined}>
        {value}
      </span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  );
}

/** One short piece of advice based on the most important condition right now. */
function tipFor(w: WeatherSnapshot, isDay: boolean): { text: string; color: string } {
  if (isDay && w.uvMax >= 6) return { text: "☀️ УФ высокий — крем и кепка", color: "#ffa94d" };
  if ((w.popNow ?? 0) >= 60 || w.precipitation >= 0.5)
    return { text: "☂️ Возьми зонт — скоро мокро", color: "#4cc9f0" };
  if (w.gusts >= 40) return { text: "💨 Сильные порывы — держи шапку", color: "#5ce1ff" };
  if (w.temp <= -10) return { text: "🧣 Сильный мороз — одевайся тепло", color: "#9be7ff" };
  if (w.temp >= 30) return { text: "🥤 Жарко — пей больше воды", color: "#ff8a5c" };
  if (Number.isFinite(w.visibility) && w.visibility < 1)
    return { text: "🌫️ Видимость плохая — будь внимательней", color: "#b8c2cc" };
  return { text: "✨ Спокойная погода — хорошего дня", color: "#7ef9a8" };
}

export default function WeatherDetails({ weather: w, isDay }: Props) {
  const tip = tipFor(w, isDay);
  const vis = Number.isFinite(w.visibility) ? `${w.visibility.toFixed(w.visibility < 10 ? 1 : 0)} км` : "—";
  const dew = Number.isFinite(w.dewPoint) ? `${Math.round(w.dewPoint)}°` : "—";
  const humidLabel = w.humidity >= 80 ? "высокая" : w.humidity >= 50 ? "комфортная" : "низкая";

  // temperature span over the 3 days, used to draw the range bars
  const lo = Math.min(...w.daily.map((d) => d.tMin));
  const hi = Math.max(...w.daily.map((d) => d.tMax));
  const span = Math.max(1, hi - lo);

  return (
    <div className="details">
      <div className="stat-grid">
        <Tile
          icon="💨"
          label="Ветер"
          value={`${Math.round(w.wind)} км/ч`}
          sub={`${windLabel(w.windDir)} · порывы ${Math.round(w.gusts)}`}
          color={C.wind}
        />
        <Tile
          icon="💧"
          label="Влажность"
          value={`${Math.round(w.humidity)}%`}
          sub={humidLabel}
          color={C.humid}
        />
        <Tile
          icon="🌡️"
          label="Точка росы"
          value={dew}
          sub={dewLabel(w.dewPoint)}
          color={C.dew}
        />
        <Tile
          icon="🧭"
          label="Давление"
          value={`${Math.round(w.pressure * 0.750062)} мм`}
          sub={pressureLabel(w.pressure)}
          color={C.pressure}
        />
        <Tile
          icon="☁️"
          label="Облачность"
          value={`${Math.round(w.clouds)}%`}
          sub={cloudLabel(w.clouds)}
          color={C.clouds}
        />
        <Tile
          icon="👁️"
          label="Видимость"
          value={vis}
          sub={visLabel(w.visibility)}
          color={C.visibility}
        />
        <Tile
          icon="🔆"
          label="УФ-индекс"
          value={Math.round(w.uvIndex)}
          sub={`${uvLevel(w.uvIndex)} · макс ${Math.round(w.uvMax)}`}
          color={C.uv}
          valueColor={uvColor(w.uvIndex)}
        />
        <Tile
          icon="🌧️"
          label="Осадки"
          value={`${w.precipToday.toFixed(1)} мм`}
          sub={w.popNow !== null ? `шанс ${Math.round(w.popNow)}%` : "за день"}
          color={C.rain}
        />
        <Tile
          icon="🌅"
          label="Восход"
          value={hhmm(w.sunrise)}
          sub={`закат ${hhmm(w.sunset)}`}
          color={C.sun}
        />
      </div>

      <div className="tip-bar" style={{ ["--accent" as string]: tip.color } as CSSProperties}>
        {tip.text}
      </div>

      <p className="section-label">Почасовой прогноз</p>
      <div className="scroll-x hour-strip">
        {w.hourly.map((h, i) => (
          <div className={`hour-card ${i === 0 ? "is-now" : ""}`} key={h.time}>
            <div className="text-[10px] font-bold tracking-wider text-white/75">
              {i === 0 ? "сейчас" : formatHour(h.time)}
            </div>
            <div className="my-1 flex justify-center">
              <PixelIcon code={h.code} isDay={isDay} size={18} />
            </div>
            <div className="font-display text-sm font-bold">{Math.round(h.temp)}°</div>
            <div className="hour-pop">{h.pop !== null ? `💧${Math.round(h.pop)}%` : " "}</div>
          </div>
        ))}
      </div>

      <p className="section-label">3 дня</p>
      <div className="day-list">
        {w.daily.slice(0, 3).map((d, i) => {
          const left = ((d.tMin - lo) / span) * 100;
          const width = Math.max(8, ((d.tMax - d.tMin) / span) * 100);
          return (
            <div className="day-card" key={d.date}>
              <span className="day-name">{formatDay(d.date, i)}</span>
              <span className="day-icon">
                <PixelIcon code={d.code} isDay size={16} />
              </span>
              <div className="day-range" aria-hidden>
                <span style={{ left: `${left}%`, width: `${width}%` }} />
              </div>
              <span className="day-temps">
                <b className="hot">{Math.round(d.tMax)}°</b>
                <i className="cold">{Math.round(d.tMin)}°</i>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
