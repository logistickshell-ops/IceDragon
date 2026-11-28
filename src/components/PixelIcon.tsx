import type { WeatherKind } from "../types";
import { interpretWeather } from "../data/weather";

export default function PixelIcon({
  kind,
  code,
  isDay = true,
  size = 22,
}: {
  kind?: WeatherKind;
  code?: number;
  isDay?: boolean;
  size?: number;
}) {
  const k = kind ?? (code !== undefined ? interpretWeather(code, isDay).kind : "clear");

  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
      {k === "clear" && isDay && (
        <>
          <rect x="6" y="6" width="4" height="4" fill="#ffd24a" />
          <rect x="7" y="2" width="2" height="2" fill="#ffd24a" />
          <rect x="7" y="12" width="2" height="2" fill="#ffd24a" />
          <rect x="2" y="7" width="2" height="2" fill="#ffd24a" />
          <rect x="12" y="7" width="2" height="2" fill="#ffd24a" />
          <rect x="3" y="3" width="2" height="2" fill="#ffe9a0" />
          <rect x="11" y="3" width="2" height="2" fill="#ffe9a0" />
          <rect x="3" y="11" width="2" height="2" fill="#ffe9a0" />
          <rect x="11" y="11" width="2" height="2" fill="#ffe9a0" />
        </>
      )}
      {k === "clear" && !isDay && (
        <>
          <rect x="5" y="4" width="7" height="7" fill="#dbe6ff" />
          <rect x="7" y="3" width="5" height="1" fill="#dbe6ff" />
          <rect x="8" y="5" width="5" height="5" fill="#1a2450" />
        </>
      )}
      {(k === "cloudy" || k === "fog") && (
        <>
          <rect x="3" y="7" width="10" height="4" fill="#e8eef4" />
          <rect x="5" y="5" width="6" height="3" fill="#e8eef4" />
          <rect x="2" y="8" width="2" height="3" fill="#cfd8e0" />
          {k === "fog" && (
            <>
              <rect x="2" y="13" width="5" height="1" fill="#d0d8e0" />
              <rect x="9" y="14" width="5" height="1" fill="#d0d8e0" />
            </>
          )}
        </>
      )}
      {(k === "rain" || k === "drizzle") && (
        <>
          <rect x="3" y="4" width="10" height="4" fill="#d5dee6" />
          <rect x="5" y="3" width="6" height="2" fill="#d5dee6" />
          <rect x="4" y="10" width="2" height="3" fill="#7ec8ff" />
          <rect x="8" y="11" width="2" height="3" fill="#7ec8ff" />
          <rect x="12" y="10" width="2" height="3" fill="#7ec8ff" />
        </>
      )}
      {k === "snow" && (
        <>
          <rect x="3" y="4" width="10" height="4" fill="#eef4fa" />
          <rect x="5" y="3" width="6" height="2" fill="#eef4fa" />
          <rect x="4" y="11" width="2" height="2" fill="#fff" />
          <rect x="9" y="12" width="2" height="2" fill="#fff" />
          <rect x="12" y="10" width="2" height="2" fill="#fff" />
        </>
      )}
      {k === "storm" && (
        <>
          <rect x="3" y="3" width="10" height="4" fill="#8b96a4" />
          <rect x="5" y="2" width="6" height="2" fill="#8b96a4" />
          <rect x="7" y="8" width="3" height="2" fill="#ffe56a" />
          <rect x="6" y="10" width="3" height="2" fill="#ffe56a" />
          <rect x="5" y="12" width="2" height="2" fill="#ffe56a" />
        </>
      )}
    </svg>
  );
}
