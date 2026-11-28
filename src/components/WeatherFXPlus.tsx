import type { WeatherKind } from "../types";
import { WINDY_KMH, isBlizzard } from "../data/weather";

interface Props {
  kind: WeatherKind;
  isDay: boolean;
  wind?: number;
  temp?: number;
  enabled?: boolean;
}

function seeded(i: number, salt = 1) {
  const x = Math.sin(i * 12.9898 * salt + 7.3) * 43758.5453;
  return x - Math.floor(x);
}

function PixelCloudFace({
  top,
  width,
  duration,
  delay,
  dark,
  opacity,
}: {
  top: string;
  width: number;
  duration: string;
  delay: string;
  dark?: boolean;
  opacity: number;
}) {
  return (
    <div
      className={`px-cloud ${dark ? "is-dark" : ""}`}
      style={{
        top,
        width,
        animationDuration: duration,
        animationDelay: delay,
        opacity,
      }}
    >
      <svg viewBox="0 0 48 22" shapeRendering="crispEdges">
        {/* chunky pixel cloud body */}
        <rect x="8" y="8" width="32" height="10" fill={dark ? "#5b6675" : "#ffffff"} />
        <rect x="4" y="10" width="40" height="7" fill={dark ? "#5b6675" : "#ffffff"} />
        <rect x="12" y="4" width="14" height="6" fill={dark ? "#6d7989" : "#ffffff"} />
        <rect x="26" y="6" width="10" height="5" fill={dark ? "#6d7989" : "#ffffff"} />
        {/* bottom shade */}
        <rect x="8" y="15" width="32" height="3" fill={dark ? "#434c5a" : "#d5e7f5"} />
        {/* sleepy / happy face */}
        <rect x="16" y="10" width="2" height="3" fill="#223140" />
        <rect x="29" y="10" width="2" height="3" fill="#223140" />
        <rect x="16" y="10" width="1" height="1" fill="#fff" />
        <rect x="29" y="10" width="1" height="1" fill="#fff" />
        <rect x="21" y="14" width="5" height="1" fill="#223140" />
        <rect x="22" y="15" width="3" height="1" fill="#223140" />
        {/* blush */}
        <rect x="13" y="12" width="3" height="1" fill={dark ? "#8b95a5" : "#ffb3c1"} />
        <rect x="31" y="12" width="3" height="1" fill={dark ? "#8b95a5" : "#ffb3c1"} />
      </svg>
    </div>
  );
}

export default function WeatherFXPlus({
  kind,
  isDay,
  wind = 8,
  temp = 18,
  enabled = true,
}: Props) {
  if (!enabled) return null;
  const isRain = kind === "rain";
  const isDrizzle = kind === "drizzle";
  const isSnow = kind === "snow";
  const isStorm = kind === "storm";
  const isFog = kind === "fog";
  const isCloudy = kind === "cloudy";
  const isClear = kind === "clear";
  const windy = wind >= WINDY_KMH;
  // a blizzard draws its own wind and flying snow (BlizzardFX), so the calm-snow
  // and generic wind layers below step aside for it
  const blizzard = isBlizzard(kind, wind);
  const hot = isDay && isClear && temp >= 26;

  const showRainbow = (isDrizzle || isRain) && isDay;
  const showSunRays = isClear && isDay;
  const showPollen = isClear && isDay && !hot;
  const showPixelClouds = isCloudy || isRain || isStorm || isDrizzle || isFog;
  const showSplashes = isRain || isDrizzle || isStorm;
  const showHail = isStorm;
  const showSnowGround = isSnow;
  const showSnowStreaks = isSnow && !blizzard;
  const showFogMotes = isFog;
  const showMoonHalo = !isDay && (isClear || isCloudy || isSnow);
  const showNightClouds = !isDay;
  const showHeatHaze = hot;
  const showWindStreaks = windy && !blizzard;
  const showLeaves = isCloudy && isDay && !windy && temp > 4;
  const showDrizzleMist = isDrizzle;
  const showIceTwinkle = isSnow && !blizzard;

  return (
    <>
      {/* rotating sun rays behind sun disc */}
      {showSunRays && <div className="fx-sun-rays" aria-hidden />}

      {/* floating pollen / petals on clear day */}
      {showPollen && (
        <div className="fx-layer" style={{ zIndex: 5 }}>
          {Array.from({ length: 14 }, (_, i) => (
            <span
              key={i}
              className={`fx-pollen ${i % 3 === 0 ? "is-petal" : ""}`}
              style={{
                left: `${seeded(i, 11) * 100}%`,
                animationDuration: `${7 + seeded(i, 12) * 8}s`,
                animationDelay: `${-seeded(i, 13) * 9}s`,
                ["--drift" as string]: `${(seeded(i, 14) - 0.5) * 120}px`,
              }}
            />
          ))}
        </div>
      )}

      {/* heat haze columns */}
      {showHeatHaze && (
        <div className="fx-layer" style={{ zIndex: 5 }}>
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="fx-heat"
              style={{
                left: `${8 + i * 15}%`,
                animationDelay: `${-i * 0.7}s`,
                animationDuration: `${2.6 + seeded(i, 21) * 1.4}s`,
              }}
            />
          ))}
          <div className="fx-heat-glow" />
        </div>
      )}

      {/* cute pixel clouds with faces */}
      {showPixelClouds && (
        <div className="fx-layer" style={{ zIndex: 3 }}>
          <PixelCloudFace
            top="6%"
            width={150}
            duration="38s"
            delay="-4s"
            dark={isStorm || isRain}
            opacity={isFog ? 0.7 : 0.95}
          />
          <PixelCloudFace
            top="18%"
            width={110}
            duration="52s"
            delay="-22s"
            dark={isStorm}
            opacity={0.85}
          />
          <PixelCloudFace
            top="30%"
            width={86}
            duration="64s"
            delay="-40s"
            opacity={0.7}
          />
        </div>
      )}

      {/* rainbow after drizzle / rain */}
      {showRainbow && (
        <div className="fx-layer" style={{ zIndex: 2 }}>
          <div className={`fx-rainbow ${isRain ? "is-faint" : ""}`} aria-hidden>
            <div className="rb b1" />
            <div className="rb b2" />
            <div className="rb b3" />
            <div className="rb b4" />
            <div className="rb b5" />
            <div className="rb-spark s1">✦</div>
            <div className="rb-spark s2">✦</div>
          </div>
        </div>
      )}

      {/* drizzle mist band */}
      {showDrizzleMist && <div className="fx-mist" aria-hidden />}

      {/* rain splashes on invisible ground */}
      {showSplashes && (
        <div className="fx-layer" style={{ zIndex: 6 }}>
          {Array.from({ length: isStorm ? 18 : 14 }, (_, i) => (
            <span
              key={i}
              className="fx-splash"
              style={{
                left: `${seeded(i, 31) * 100}%`,
                bottom: `${2 + seeded(i, 32) * 14}%`,
                animationDelay: `${-seeded(i, 33) * 1.6}s`,
                animationDuration: `${0.9 + seeded(i, 34) * 0.9}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* hail stones */}
      {showHail && (
        <div className="fx-layer" style={{ zIndex: 7 }}>
          {Array.from({ length: 16 }, (_, i) => (
            <span
              key={i}
              className="fx-hail"
              style={{
                left: `${seeded(i, 41) * 100}%`,
                animationDuration: `${0.7 + seeded(i, 42) * 0.5}s`,
                animationDelay: `${-seeded(i, 43) * 1.2}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* second lightning bolt + electric web */}
      {isStorm && (
        <div className="fx-layer" style={{ zIndex: 7 }}>
          <svg className="bolt b2" viewBox="0 0 60 160">
            <path
              d="M40 0 L18 60 H36 L22 150 L54 58 H34 Z"
              fill="#fffbe8"
              stroke="#ffd166"
              strokeWidth="2"
            />
          </svg>
          <div className="fx-storm-vignette" />
        </div>
      )}

      {/* snow ground glow + twinkling crust */}
      {showSnowGround && (
        <>
          <div className="fx-snow-ground" aria-hidden />
          <div className="fx-layer" style={{ zIndex: 3 }}>
            {Array.from({ length: 22 }, (_, i) => (
              <span
                key={i}
                className="fx-snow-spark"
                style={{
                  left: `${seeded(i, 51) * 100}%`,
                  bottom: `${1 + seeded(i, 52) * 10}%`,
                  animationDelay: `${-seeded(i, 53) * 3}s`,
                  animationDuration: `${1.6 + seeded(i, 54) * 2}s`,
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* faint streaks of a light breeze in calm snowfall */}
      {showSnowStreaks && (
        <div className="fx-layer" style={{ zIndex: 6 }}>
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              className="fx-blizzard"
              style={{
                top: `${seeded(i, 61) * 70}%`,
                animationDuration: `${1.1 + seeded(i, 62) * 1.2}s`,
                animationDelay: `${-seeded(i, 63) * 2}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* ice crystal twinkles in air */}
      {showIceTwinkle && (
        <div className="fx-layer" style={{ zIndex: 5 }}>
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className="fx-ice"
              style={{
                left: `${seeded(i, 71) * 100}%`,
                top: `${10 + seeded(i, 72) * 60}%`,
                animationDelay: `${-seeded(i, 73) * 3}s`,
              }}
            >
              {i % 2 ? "❄" : "✦"}
            </span>
          ))}
        </div>
      )}

      {/* fog motes */}
      {showFogMotes && (
        <div className="fx-layer" style={{ zIndex: 6 }}>
          {Array.from({ length: 14 }, (_, i) => (
            <span
              key={i}
              className="fx-mote"
              style={{
                left: `${seeded(i, 81) * 100}%`,
                top: `${15 + seeded(i, 82) * 70}%`,
                animationDuration: `${5 + seeded(i, 83) * 6}s`,
                animationDelay: `${-seeded(i, 84) * 6}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* moon halo + passing night clouds */}
      {showMoonHalo && <div className="fx-moon-halo" aria-hidden />}
      {showNightClouds && (
        <div className="fx-layer" style={{ zIndex: 2 }}>
          <div className="fx-night-cloud nc1" />
          <div className="fx-night-cloud nc2" />
        </div>
      )}

      {/* fast wind streaks */}
      {showWindStreaks && (
        <div className="fx-layer" style={{ zIndex: 6 }}>
          {Array.from({ length: 7 }, (_, i) => (
            <div
              key={i}
              className="fx-wind"
              style={{
                top: `${8 + i * 12 + seeded(i, 91) * 4}%`,
                animationDuration: `${0.9 + seeded(i, 92) * 0.9}s`,
                animationDelay: `${-seeded(i, 93) * 1.8}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* drifting autumn leaves on calm cloudy day */}
      {showLeaves && (
        <div className="fx-layer" style={{ zIndex: 5 }}>
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className="fx-leaf"
              style={{
                left: `${seeded(i, 101) * 100}%`,
                animationDuration: `${7 + seeded(i, 102) * 7}s`,
                animationDelay: `${-seeded(i, 103) * 8}s`,
                ["--drift" as string]: `${(seeded(i, 104) - 0.5) * 100}px`,
                background: i % 3 === 0 ? "#ffb703" : i % 3 === 1 ? "#fb8500" : "#90be6d",
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}
