import type { WeatherKind } from "../types";
import { blizzardForce, isBlizzard } from "../data/weather";
import BlizzardFX from "./BlizzardFX";

interface Props {
  kind: WeatherKind;
  isDay: boolean;
  wind?: number;
  enabled?: boolean;
}

function seeded(i: number, salt = 1) {
  const x = Math.sin(i * 12.9898 * salt) * 43758.5453;
  return x - Math.floor(x);
}

export default function WeatherFX({ kind, isDay, wind = 0, enabled = true }: Props) {
  if (!enabled) return null;
  const rainCount = kind === "storm" ? 70 : kind === "rain" ? 52 : 28;
  // in a blizzard the snow doesn't fall, it flies with the wind — BlizzardFX draws it
  const blizzard = isBlizzard(kind, wind);
  const snowCount = kind === "snow" && !blizzard ? 110 : 0;
  const showRain = kind === "rain" || kind === "drizzle" || kind === "storm";
  const showClouds = kind === "cloudy" || kind === "fog" || kind === "storm" || kind === "rain";
  const showStars = !isDay && (kind === "clear" || kind === "cloudy" || kind === "snow");
  const showSun = isDay && kind === "clear";
  const showMoon = !isDay && kind === "clear";
  const showFog = kind === "fog";
  const showAurora = kind === "snow" || (!isDay && kind === "clear");
  const showStorm = kind === "storm";

  return (
    <>
      <div className="light-ray" />
      {showAurora && <div className="aurora" />}
      {showSun && <div className="sun-disc" />}
      {showMoon && <div className="moon-disc" />}

      {showStars && (
        <div className="fx-layer">
          {Array.from({ length: 36 }, (_, i) => {
            const plus = i % 5 === 0;
            return (
              <div
                key={i}
                className={`star ${plus ? "plus" : ""}`}
                style={{
                  top: `${seeded(i, 2) * 55}%`,
                  left: `${seeded(i, 3) * 100}%`,
                  animationDelay: `${seeded(i, 4) * 2.4}s`,
                  opacity: 0.3 + seeded(i, 5) * 0.7,
                }}
              />
            );
          })}
          <div className="shooting-star" />
        </div>
      )}

      {showClouds && (
        <div className="fx-layer" style={{ zIndex: 3 }}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="cloud-blob"
              style={{
                top: `${8 + i * 12}%`,
                width: `${180 + i * 70}px`,
                height: `${36 + i * 14}px`,
                animationDuration: `${22 + i * 8}s`,
                animationDelay: `${-i * 6}s`,
                opacity: kind === "fog" ? 0.5 : 0.35,
              }}
            />
          ))}
        </div>
      )}

      {showFog && (
        <div className="fx-layer" style={{ zIndex: 6 }}>
          <div className="fog-sheet" style={{ bottom: "18%" }} />
          <div className="fog-sheet" style={{ bottom: "8%", animationDelay: "-6s", height: 120 }} />
          <div className="fog-sheet" style={{ bottom: "0%", animationDelay: "-2s", height: 80 }} />
        </div>
      )}

      {showRain && (
        <div className="fx-layer" style={{ zIndex: 6 }}>
          {Array.from({ length: rainCount }, (_, i) => (
            <div
              key={i}
              className="raindrop"
              style={{
                left: `${seeded(i, 1) * 100}%`,
                height: kind === "drizzle" ? 10 + seeded(i, 2) * 8 : 14 + seeded(i, 2) * 16,
                animationDuration: `${kind === "storm" ? 0.35 : kind === "drizzle" ? 0.9 : 0.55 + seeded(i, 3) * 0.35}s`,
                animationDelay: `${-seeded(i, 4) * 1.4}s`,
                opacity: 0.45 + seeded(i, 5) * 0.5,
              }}
            />
          ))}
        </div>
      )}

      {snowCount > 0 && (
        <div className="fx-layer" style={{ zIndex: 6 }}>
          {Array.from({ length: snowCount }, (_, i) => {
            const size = 8 + seeded(i, 2) * 14;
            const ch = i % 3 === 0 ? "+" : i % 3 === 1 ? "✦" : "•";
            return (
              <span
                key={i}
                className="snowflake"
                style={{
                  left: `${seeded(i, 1) * 100}%`,
                  fontSize: size,
                  animationDuration: `${6 + seeded(i, 3) * 8}s`,
                  animationDelay: `${-seeded(i, 4) * 8}s`,
                  ["--drift" as string]: `${(seeded(i, 5) - 0.5) * 80}px`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
      )}

      {blizzard && <BlizzardFX force={blizzardForce(wind)} />}

      {showStorm && (
        <>
          <div className="flash-overlay" />
          <svg className="bolt" viewBox="0 0 60 160">
            <path
              d="M34 0 L12 68 H32 L18 160 L52 62 H30 Z"
              fill="#f4fbff"
              stroke="#9cf6ff"
              strokeWidth="2"
            />
          </svg>
        </>
      )}
    </>
  );
}
