import type { DragonPropsInput } from "./DragonProps";
import { DEFAULT_GEAR, gearOn } from "../data/settings";
import { WINDY_KMH } from "../data/weather";
import { crownVisible } from "../data/journey";

/* Second wardrobe layer — stacks on top of base props.
   Positions are tuned to the 720x594 sprite (same % grid as base). */
export default function ExtraDragonGear({
  mood,
  weather,
  isDay,
  temp,
  wind,
  gear = DEFAULT_GEAR,
  equipment = {},
}: DragonPropsInput) {
  const isRain = weather === "rain";
  const isDrizzle = weather === "drizzle";
  const isStorm = weather === "storm";
  const isSnow = weather === "snow" || temp <= -4;
  const isHot = isDay && (mood === "hot" || (weather === "clear" && temp >= 26));
  // umbrella takes the head slot in rain/storm; head hats only fill in without it
  const umbrellaShown = gearOn(gear, "umbrella") && (isRain || isDrizzle || isStorm);
  const isClearDay = weather === "clear" && isDay && temp > 5 && !isSnow;
  const isSleepyNight = !isDay && (mood === "sleepy" || weather === "clear");
  const isFog = weather === "fog";
  const isWindy = wind >= WINDY_KMH && !isSnow && !isStorm;

  const showRainHat = gearOn(gear, "rainKit") && isRain && !isStorm && !umbrellaShown;
  const showFrogHat = gearOn(gear, "rainKit") && isDrizzle && !isStorm && !umbrellaShown;
  const showSnowScarf = gearOn(gear, "snowKit") && isSnow && !isStorm;
  const showStrawHat = gearOn(gear, "hats") && (isClearDay || isHot) && !isStorm && !crownVisible(equipment, { kind: weather, temp, isDay });
  const showNightcap =
    gearOn(gear, "nightKit") && isSleepyNight && !isStorm && !isSnow;
  const showTeddy = gearOn(gear, "nightKit") && isSleepyNight;
  const showDetective = gearOn(gear, "hats") && isFog;
  const showPinwheel = gearOn(gear, "held") && isWindy && isDay;
  const showWindScarf = gearOn(gear, "held") && isWindy;
  const showFan = gearOn(gear, "held") && isHot;
  const showMelon = gearOn(gear, "held") && isHot;
  const showCloudPet = gearOn(gear, "companions") && equipment.companion === "cloud-pet" && (isClearDay || weather === "cloudy" && isDay && !isSnow);

  return (
    <>
      {/* YELLOW RAIN HAT (sou'wester) */}
      {showRainHat && (
        <div className="gear-rain-hat" aria-hidden>
          <svg viewBox="0 0 34 16" shapeRendering="crispEdges">
            <rect x="9" y="1" width="16" height="3" fill="#ffd60a" />
            <rect x="7" y="4" width="20" height="5" fill="#ffca08" />
            <rect x="5" y="9" width="24" height="3" fill="#ffe66d" />
            <rect x="3" y="12" width="28" height="2" fill="#e9b600" />
            <rect x="9" y="2" width="6" height="2" fill="#fff3a0" />
            {/* droplets on brim */}
            <rect x="8" y="14" width="2" height="2" fill="#90e0ef" />
            <rect x="24" y="14" width="2" height="2" fill="#90e0ef" />
          </svg>
        </div>
      )}

      {/* FROG BEANIE for drizzle */}
      {showFrogHat && (
        <div className="gear-frog-hat" aria-hidden>
          <svg viewBox="0 0 34 18" shapeRendering="crispEdges">
            <rect x="7" y="6" width="20" height="7" fill="#55cc18" />
            <rect x="5" y="9" width="24" height="5" fill="#70e000" />
            {/* eyes on stalks */}
            <rect x="7" y="1" width="6" height="6" fill="#55cc18" />
            <rect x="21" y="1" width="6" height="6" fill="#55cc18" />
            <rect x="8" y="2" width="4" height="4" fill="#ffffff" />
            <rect x="22" y="2" width="4" height="4" fill="#ffffff" />
            <rect x="9" y="3" width="2" height="3" fill="#111827" />
            <rect x="23" y="3" width="2" height="3" fill="#111827" />
            {/* blush */}
            <rect x="6" y="10" width="2" height="1" fill="#ff758f" />
            <rect x="26" y="10" width="2" height="1" fill="#ff758f" />
          </svg>
        </div>
      )}

      {/* LONG SNOW SCARF */}
      {showSnowScarf && (
        <div className="gear-scarf" aria-hidden>
          <svg viewBox="0 0 36 20" shapeRendering="crispEdges">
            {/* wrap around neck */}
            <rect x="4" y="4" width="24" height="6" fill="#ff4d6d" />
            <rect x="6" y="6" width="4" height="2" fill="#ffffff" />
            <rect x="14" y="6" width="4" height="2" fill="#ffffff" />
            <rect x="22" y="6" width="4" height="2" fill="#ffffff" />
            {/* hanging flutter tail */}
            <g className="scarf-tail">
              <rect x="24" y="10" width="7" height="8" fill="#e63956" />
              <rect x="24" y="10" width="7" height="2" fill="#ff4d6d" />
              <rect x="25" y="13" width="2" height="2" fill="#ffffff" />
              <rect x="28" y="15" width="2" height="2" fill="#ffffff" />
              <rect x="24" y="18" width="7" height="2" fill="#ff8fa3" />
            </g>
          </svg>
        </div>
      )}

      {/* STRAW SUN HAT with flower */}
      {showStrawHat && (
        <div className="gear-straw" aria-hidden>
          <svg viewBox="0 0 40 16" shapeRendering="crispEdges">
            {/* wide brim */}
            <rect x="2" y="9" width="36" height="3" fill="#ffd97a" />
            <rect x="4" y="12" width="32" height="2" fill="#e0a83e" />
            {/* dome */}
            <rect x="12" y="3" width="16" height="6" fill="#ffe6a3" />
            <rect x="14" y="1" width="12" height="3" fill="#ffe6a3" />
            {/* blue ribbon */}
            <rect x="12" y="7" width="16" height="2" fill="#4cc9f0" />
            {/* hibiscus flower */}
            <g className="straw-flower">
              <rect x="28" y="4" width="3" height="3" fill="#ff5d8f" />
              <rect x="27" y="5" width="5" height="1" fill="#ff5d8f" />
              <rect x="29" y="5" width="1" height="1" fill="#ffd60a" />
            </g>
            <rect x="13" y="4" width="4" height="2" fill="#fff7cc" opacity="0.8" />
          </svg>
        </div>
      )}

      {/* SLEEPY NIGHTCAP */}
      {showNightcap && (
        <div className="gear-nightcap" aria-hidden>
          <svg viewBox="0 0 34 20" shapeRendering="crispEdges">
            {/* cap dome */}
            <rect x="8" y="7" width="15" height="6" fill="#5e60ce" />
            <rect x="6" y="11" width="19" height="4" fill="#eef2ff" />
            <rect x="8" y="12" width="2" height="2" fill="#b8c4ea" />
            <rect x="13" y="12" width="2" height="2" fill="#b8c4ea" />
            <rect x="18" y="12" width="2" height="2" fill="#b8c4ea" />
            {/* floppy tail */}
            <g className="nightcap-tail">
              <rect x="21" y="4" width="8" height="4" fill="#5e60ce" />
              <rect x="27" y="2" width="5" height="4" fill="#4a4dc0" />
              {/* pom */}
              <rect x="30" y="0" width="4" height="4" fill="#ffffff" />
              {/* stars */}
              <rect x="11" y="8" width="1" height="1" fill="#ffe66d" />
              <rect x="17" y="9" width="1" height="1" fill="#ffe66d" />
            </g>
          </svg>
        </div>
      )}

      {/* TINY TEDDY in paw */}
      {showTeddy && (
        <div className="gear-teddy" aria-hidden>
          <svg viewBox="0 0 20 22" shapeRendering="crispEdges">
            <rect x="2" y="2" width="4" height="4" fill="#b08968" />
            <rect x="14" y="2" width="4" height="4" fill="#b08968" />
            <rect x="5" y="4" width="10" height="9" fill="#c89b7a" />
            <rect x="3" y="3" width="2" height="2" fill="#e6ccb2" />
            <rect x="15" y="3" width="2" height="2" fill="#e6ccb2" />
            <rect x="7" y="6" width="2" height="2" fill="#22223b" />
            <rect x="11" y="6" width="2" height="2" fill="#22223b" />
            <rect x="9" y="9" width="2" height="2" fill="#7f5539" />
            <rect x="4" y="13" width="12" height="8" fill="#c89b7a" />
            <rect x="7" y="15" width="6" height="5" fill="#e6ccb2" />
            <rect x="1" y="13" width="4" height="6" fill="#b08968" />
            <rect x="15" y="13" width="4" height="6" fill="#b08968" />
          </svg>
        </div>
      )}

      {/* DETECTIVE HAT + MAGNIFIER for fog */}
      {showDetective && (
        <>
          <div className="gear-detective" aria-hidden>
            <svg viewBox="0 0 38 14" shapeRendering="crispEdges">
              <rect x="2" y="8" width="34" height="3" fill="#7f5539" />
              <rect x="9" y="3" width="20" height="6" fill="#9c6644" />
              <rect x="11" y="1" width="16" height="3" fill="#9c6644" />
              {/* check band */}
              <rect x="11" y="6" width="3" height="2" fill="#22223b" />
              <rect x="17" y="6" width="3" height="2" fill="#22223b" />
              <rect x="23" y="6" width="3" height="2" fill="#22223b" />
              <rect x="14" y="6" width="3" height="2" fill="#e6ccb2" />
              <rect x="20" y="6" width="3" height="2" fill="#e6ccb2" />
            </svg>
          </div>
          <div className="gear-magnifier" aria-hidden>
            <svg viewBox="0 0 18 20" shapeRendering="crispEdges">
              <rect x="4" y="1" width="10" height="10" fill="none" stroke="#5e503f" strokeWidth="2" />
              <rect x="6" y="3" width="6" height="6" fill="#caf0f8" opacity="0.7" />
              <rect x="6" y="3" width="2" height="3" fill="#ffffff" opacity="0.9" className="mag-glint" />
              <rect x="8" y="11" width="2" height="7" fill="#7f5539" />
              <rect x="7" y="17" width="4" height="2" fill="#5e503f" />
            </svg>
          </div>
        </>
      )}

      {/* SPINNING PINWHEEL */}
      {showPinwheel && (
        <div
          className="gear-pinwheel"
          style={{ ["--spin" as string]: `${Math.max(0.35, 2.2 - wind / 22)}s` }}
          aria-hidden
        >
          <svg viewBox="0 0 22 30" shapeRendering="crispEdges">
            <rect x="10" y="12" width="2" height="17" fill="#8d5b3c" />
            <g className="pinwheel-head">
              <polygon points="11,1 15,7 11,11 7,7" fill="#ff5470" />
              <polygon points="11,1 17,5 13,9" fill="#ffd447" opacity="0.9" />
              <polygon points="11,11 7,7 5,12" fill="#4cc9f0" opacity="0.9" />
              <rect x="10" y="6" width="2" height="2" fill="#ffffff" />
            </g>
          </svg>
        </div>
      )}

      {/* WIND SCARF tail */}
      {showWindScarf && !isSnow && (
        <div className="gear-windscarf" aria-hidden>
          <svg viewBox="0 0 30 12" shapeRendering="crispEdges">
            <rect x="1" y="3" width="14" height="5" fill="#90e0ef" />
            <g className="windscarf-tail">
              <rect x="15" y="2" width="9" height="3" fill="#caf0f8" />
              <rect x="23" y="4" width="6" height="3" fill="#e0fbfc" />
              <rect x="16" y="3" width="3" height="1" fill="#48cae4" />
            </g>
          </svg>
        </div>
      )}

      {/* HAND FAN for heat */}
      {showFan && (
        <div className="gear-fan" aria-hidden>
          <svg viewBox="0 0 22 20" shapeRendering="crispEdges">
            <g className="fan-fold">
              <polygon points="11,18 3,6 8,4" fill="#ff8fa3" />
              <polygon points="11,18 8,4 12,3" fill="#ffb3c1" />
              <polygon points="11,18 12,3 16,4" fill="#ff8fa3" />
              <polygon points="11,18 16,4 19,6" fill="#ff5d8f" />
              <circle cx="11" cy="18" r="1.6" fill="#7f5539" />
            </g>
          </svg>
        </div>
      )}

      {/* WATERMELON SLICE */}
      {showMelon && (
        <div className="gear-melon" aria-hidden>
          <svg viewBox="0 0 20 16" shapeRendering="crispEdges">
            <polygon points="2,3 18,3 10,14" fill="#2dc653" />
            <polygon points="4,4 16,4 10,12" fill="#ffffff" />
            <polygon points="5,5 15,5 10,11" fill="#ff4d6d" />
            <rect x="9" y="6" width="1" height="1" fill="#22223b" />
            <rect x="11" y="8" width="1" height="1" fill="#22223b" />
            <rect x="8" y="8" width="1" height="1" fill="#22223b" />
          </svg>
        </div>
      )}

      {/* MINI CLOUD PET */}
      {showCloudPet && (
        <div className="gear-cloudpet" aria-hidden>
          <svg viewBox="0 0 30 20" shapeRendering="crispEdges">
            <rect x="6" y="8" width="18" height="7" fill="#ffffff" />
            <rect x="3" y="10" width="24" height="5" fill="#ffffff" />
            <rect x="9" y="5" width="9" height="4" fill="#ffffff" />
            <rect x="6" y="13" width="18" height="2" fill="#d5e7f5" />
            <rect x="10" y="9" width="2" height="2" fill="#223140" />
            <rect x="18" y="9" width="2" height="2" fill="#223140" />
            <rect x="13" y="12" width="4" height="1" fill="#223140" />
          </svg>
          <span className="cloudpet-drop">💧</span>
        </div>
      )}
    </>
  );
}
