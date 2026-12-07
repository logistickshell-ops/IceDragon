import type { DragonMood, WeatherKind } from "../types";
import { DEFAULT_GEAR, gearOn, type GearSettings } from "../data/settings";
import { WINDY_KMH } from "../data/weather";
import type { Equipment } from "../data/journey";

export interface DragonPropsInput {
  mood: DragonMood;
  weather: WeatherKind;
  isDay: boolean;
  temp: number;
  wind: number;
  bouncing?: boolean;
  burstKey?: number;
  gear?: GearSettings;
  equipment?: Equipment;
}

/* ============================================================================
 * 1. ATTACHED PROPS — move & bounce together with .dragon-float-wrap
 * ========================================================================== */
export function AttachedDragonProps({
  mood,
  weather,
  isDay,
  temp,
  wind,
  bouncing,
  gear = DEFAULT_GEAR,
  equipment = {},
}: DragonPropsInput) {
  const isRain = weather === "rain" || weather === "drizzle";
  const isStorm = weather === "storm";
  const isSnow = weather === "snow" || temp <= -4;
  const isHot = isDay && (mood === "hot" || (weather === "clear" && temp >= 26));
  const showShades =
    gearOn(gear, "shades") && equipment.eyewear === "shades" &&
    isDay && temp > 5 && weather === "clear" && !isRain && !isStorm && !isSnow;
  const showUmbrella = gearOn(gear, "umbrella") && (isRain || isStorm);
  const showLantern = gearOn(gear, "nightKit") && !isDay && !isStorm;
  const showFogBeam = gearOn(gear, "nightKit") && weather === "fog";
  const showWinterHat = gearOn(gear, "snowKit") && isSnow && !showUmbrella;
  const showSleepyZzz =
    gearOn(gear, "nightKit") && !isDay && (mood === "sleepy" || weather === "clear");
  const showCocoa =
    gearOn(gear, "held") &&
    weather === "cloudy" && isDay && wind < 20 && temp < 22 && !isSnow;

  return (
    <>
      {/* UMBRELLA STICK + J-HANDLE IN FRONT OF DRAGON */}
      {showUmbrella && (
        <svg
          className={`prop-umbrella-stick ${isStorm ? "is-storm" : ""}`}
          viewBox="0 0 20 140"
          shapeRendering="crispEdges"
          aria-hidden
        >
          {/* wooden shaft */}
          <rect x="9" y="0" width="2" height="128" fill="#8d5b3c" />
          <rect x="9" y="0" width="1" height="128" fill="#c98f5e" />
          {/* ferrule under canopy */}
          <rect x="8" y="0" width="4" height="3" fill="#ffd86b" />
          {/* red grip */}
          <rect x="8" y="108" width="4" height="20" fill="#ff5470" />
          <rect x="8" y="108" width="1" height="20" fill="#ff6b85" />
          {/* J-hook handle */}
          <rect x="3" y="126" width="7" height="3" fill="#ff5470" />
          <rect x="2" y="122" width="3" height="7" fill="#ff6b85" />
          <rect x="2" y="122" width="1" height="7" fill="#ff8fa3" />
        </svg>
      )}

      {/* PIXEL SUNGLASSES ON EYES (exact 3/4 fit) */}
      {showShades && (
        <div
          className={`prop-shades ${bouncing ? "is-peek" : ""}`}
          aria-hidden
        >
          <svg viewBox="0 0 38 16" shapeRendering="crispEdges">
            {/* Frame top bar (angled gently with 3/4 head perspective) */}
            <rect x="1" y="2" width="11" height="2" fill="#111622" />
            <rect x="12" y="4" width="4" height="2" fill="#111622" />
            <rect x="16" y="3" width="14" height="2" fill="#111622" />
            {/* Temple arm going to right ear */}
            <rect x="30" y="4" width="3" height="2" fill="#111622" />
            <rect x="33" y="3" width="3" height="2" fill="#111622" />
            <rect x="35" y="2" width="2" height="2" fill="#1e2638" />

            {/* Left lens (foreshortened) */}
            <rect x="2" y="4" width="9" height="7" fill="#0d1320" />
            <rect x="3" y="11" width="7" height="1" fill="#111622" />
            <rect x="1" y="4" width="1" height="6" fill="#111622" />
            <rect x="11" y="4" width="1" height="6" fill="#111622" />
            {/* Tint gradient accent */}
            <rect x="3" y="4" width="7" height="2" fill="#ff5ea8" opacity="0.45" />
            <rect x="3" y="6" width="7" height="2" fill="#5ce1ff" opacity="0.3" />

            {/* Right lens (larger hero eye) */}
            <rect x="16" y="5" width="13" height="8" fill="#0d1320" />
            <rect x="17" y="13" width="11" height="1" fill="#111622" />
            <rect x="15" y="5" width="1" height="7" fill="#111622" />
            <rect x="29" y="5" width="1" height="7" fill="#111622" />
            {/* Sunset synthwave reflection */}
            <rect x="17" y="5" width="11" height="2" fill="#ff5ea8" opacity="0.45" />
            <rect x="17" y="7" width="11" height="2" fill="#ffb84d" opacity="0.32" />

            {/* Crisp diagonal white pixel glints */}
            <g className="shades-glint">
              <rect x="4" y="5" width="2" height="1" fill="#ffffff" />
              <rect x="3" y="6" width="2" height="1" fill="#ffffff" />
              <rect x="19" y="6" width="3" height="1" fill="#ffffff" />
              <rect x="18" y="7" width="2" height="2" fill="#ffffff" />
              <rect x="24" y="10" width="2" height="1" fill="#b8f4ff" />
            </g>

            {/* Gold pixel studs on frame corners */}
            <rect x="1" y="3" width="1" height="1" fill="#ffd86b" />
            <rect x="29" y="4" width="1" height="1" fill="#ffd86b" />
          </svg>
        </div>
      )}

      {/* WINTER KNIT POM-POM BEANIE + FROSTY BREATH */}
      {showWinterHat && (
        <>
          <div className="prop-beanie" aria-hidden>
            <svg viewBox="0 0 28 22" shapeRendering="crispEdges">
              {/* Fluffy white pom-pom */}
              <rect x="11" y="0" width="6" height="2" fill="#ffffff" />
              <rect x="10" y="2" width="8" height="4" fill="#ffffff" />
              <rect x="11" y="5" width="6" height="2" fill="#d9ecff" />
              {/* Red knit dome */}
              <rect x="8" y="7" width="12" height="3" fill="#ff4d6d" />
              <rect x="6" y="10" width="16" height="4" fill="#e63956" />
              {/* White pixel snowflake stripe */}
              <rect x="7" y="11" width="2" height="2" fill="#ffffff" />
              <rect x="13" y="10" width="2" height="3" fill="#ffffff" />
              <rect x="19" y="11" width="2" height="2" fill="#ffffff" />
              {/* Ribbed white cuff */}
              <rect x="4" y="14" width="20" height="4" fill="#f8fcff" />
              <rect x="5" y="18" width="18" height="2" fill="#cfe4f7" />
              <rect x="7" y="15" width="1" height="3" fill="#b8d2ea" />
              <rect x="11" y="15" width="1" height="3" fill="#b8d2ea" />
              <rect x="15" y="15" width="1" height="3" fill="#b8d2ea" />
              <rect x="19" y="15" width="1" height="3" fill="#b8d2ea" />
            </svg>
          </div>
          {/* Frosty breath clouds from snout */}
          <div className="prop-breath" aria-hidden>
            <span className="breath-puff p1" />
            <span className="breath-puff p2" />
            <span className="breath-puff p3" />
          </div>
        </>
      )}

      {/* UMBRELLA CANOPY + HANDLE IN PAW */}
      {showUmbrella && (
        <>
          <div
            className={`prop-umbrella-top ${isStorm ? "is-storm" : ""}`}
            aria-hidden
          >
            <svg viewBox="0 0 64 30" shapeRendering="crispEdges">
              {/* Top ferrule spike */}
              <rect x="31" y="1" width="2" height="4" fill="#ffd86b" />
              <rect x="30" y="4" width="4" height="2" fill="#e09f2d" />
              {/* Pixel dome — cheerful yellow & berry-red stripes (or storm ruffled) */}
              <rect x="22" y="6" width="20" height="3" fill="#ffd447" />
              <rect x="14" y="9" width="36" height="4" fill="#ffd447" />
              <rect x="9" y="13" width="46" height="4" fill="#ffbe2e" />
              <rect x="6" y="17" width="52" height="4" fill="#ffbe2e" />
              {/* Red accent center & side panels */}
              <rect x="26" y="6" width="12" height="15" fill="#ff5470" />
              <rect x="28" y="6" width="8" height="15" fill="#ff6b85" />
              {/* Highlights */}
              <rect x="15" y="10" width="6" height="2" fill="#fff3b0" />
              <rect x="11" y="14" width="5" height="2" fill="#fff3b0" />
              {/* Scalloped lower trim */}
              <rect x="6" y="21" width="6" height="2" fill="#e09f2d" />
              <rect x="16" y="21" width="7" height="2" fill="#e09f2d" />
              <rect x="27" y="21" width="10" height="2" fill="#d63b56" />
              <rect x="41" y="21" width="7" height="2" fill="#e09f2d" />
              <rect x="52" y="21" width="6" height="2" fill="#e09f2d" />
              {/* Outline pixels on rim */}
              <rect x="22" y="5" width="20" height="1" fill="#18283c" />
              <rect x="14" y="8" width="8" height="1" fill="#18283c" />
              <rect x="42" y="8" width="8" height="1" fill="#18283c" />
              <rect x="9" y="12" width="5" height="1" fill="#18283c" />
              <rect x="50" y="12" width="5" height="1" fill="#18283c" />
              <rect x="5" y="16" width="4" height="5" fill="#18283c" />
              <rect x="55" y="16" width="4" height="5" fill="#18283c" />
            </svg>
            {/* Raindrops bouncing off canopy */}
            <span className="canopy-splash s1" />
            <span className="canopy-splash s2" />
            <span className="canopy-splash s3" />
            <span className="canopy-splash s4" />
          </div>
        </>
      )}

      {/* STORM HORN SPARKS */}
      {gearOn(gear, "dragonFx") && isStorm && (
        <div className="prop-storm-sparks" aria-hidden>
          <span className="zappy z1">⚡</span>
          <span className="zappy z2">✦</span>
        </div>
      )}

      {/* SWINGING MAGIC LANTERN AT NIGHT (or FOG SEARCHLIGHT) */}
      {(showLantern || showFogBeam) && (
        <div className="prop-lantern-anchor" aria-hidden>
          {/* Curved wooden/iron staff held by paw */}
          <svg
            className="prop-lantern-rod"
            viewBox="0 0 28 16"
            shapeRendering="crispEdges"
          >
            <rect x="4" y="2" width="10" height="2" fill="#8d5b3c" />
            <rect x="2" y="4" width="3" height="3" fill="#8d5b3c" />
            <rect x="14" y="4" width="6" height="2" fill="#70462c" />
            <rect x="20" y="6" width="6" height="2" fill="#70462c" />
            <rect x="24" y="8" width="3" height="3" fill="#593620" />
          </svg>

          <div className="prop-lantern-swing">
            <div className="lantern-halo" />
            {showFogBeam && <div className="lantern-fog-cone" />}
            <svg viewBox="0 0 20 28" shapeRendering="crispEdges">
              {/* Chain & ring */}
              <rect x="9" y="0" width="2" height="4" fill="#d9c39e" />
              {/* Roof cap */}
              <rect x="6" y="4" width="8" height="2" fill="#2c3548" />
              <rect x="4" y="6" width="12" height="2" fill="#3e4b63" />
              {/* Glass chamber with warm flame */}
              <rect x="5" y="8" width="10" height="12" fill="#fff3b0" opacity="0.92" />
              <rect x="4" y="8" width="1" height="12" fill="#2c3548" />
              <rect x="15" y="8" width="1" height="12" fill="#2c3548" />
              <rect x="9" y="8" width="1" height="12" fill="#3e4b63" opacity="0.45" />
              {/* Inner glowing pixel flame */}
              <rect x="8" y="12" width="4" height="6" fill="#ff9e2c" />
              <rect x="9" y="10" width="2" height="6" fill="#ffd84d" />
              <rect x="9" y="13" width="2" height="3" fill="#ffffff" />
              {/* Base */}
              <rect x="4" y="20" width="12" height="2" fill="#3e4b63" />
              <rect x="6" y="22" width="8" height="2" fill="#2c3548" />
              <rect x="9" y="24" width="2" height="2" fill="#ffd86b" />
            </svg>
          </div>
        </div>
      )}

      {/* SLEEPY FLOATING Zzz AT NIGHT */}
      {showSleepyZzz && (
        <div className="prop-zzz" aria-hidden>
          <span className="z-char z1">z</span>
          <span className="z-char z2">Z</span>
          <span className="z-char z3">Z</span>
        </div>
      )}

      {/* HOT WEATHER: MELTING POPSICLE + ANIME SWEAT DROP */}
      {gearOn(gear, "held") && isHot && (
        <>
          <div className="prop-popsicle" aria-hidden>
            <svg viewBox="0 0 16 26" shapeRendering="crispEdges">
              {/* Twin-pop icy blue & berry */}
              <rect x="4" y="1" width="8" height="2" fill="#ff6b9d" />
              <rect x="3" y="3" width="10" height="6" fill="#ff6b9d" />
              <rect x="3" y="9" width="10" height="5" fill="#fff4bd" />
              <rect x="3" y="14" width="10" height="5" fill="#64e9ff" />
              {/* Shine */}
              <rect x="5" y="4" width="2" height="8" fill="#ffffff" opacity="0.7" />
              {/* Wooden stick */}
              <rect x="7" y="19" width="2" height="6" fill="#d9a066" />
            </svg>
            <span className="popsicle-drip" />
          </div>
          <svg
            className="prop-sweat"
            viewBox="0 0 10 14"
            shapeRendering="crispEdges"
            aria-hidden
          >
            <rect x="4" y="0" width="2" height="3" fill="#7ee8ff" />
            <rect x="3" y="3" width="4" height="3" fill="#7ee8ff" />
            <rect x="2" y="6" width="6" height="5" fill="#4cc9f0" />
            <rect x="3" y="11" width="4" height="2" fill="#4cc9f0" />
            <rect x="3" y="6" width="2" height="3" fill="#ffffff" />
          </svg>
        </>
      )}

      {/* COZY HOT COCOA MUG IN CLOUDY WEATHER */}
      {showCocoa && (
        <div className="prop-cocoa" aria-hidden>
          <div className="cocoa-steam">
            <span />
            <span />
          </div>
          <svg viewBox="0 0 20 18" shapeRendering="crispEdges">
            {/* Mug body */}
            <rect x="3" y="5" width="11" height="11" fill="#ff6b85" />
            <rect x="4" y="16" width="9" height="1" fill="#c93b57" />
            {/* Cocoa & marshmallows */}
            <rect x="4" y="5" width="9" height="2" fill="#6b3e26" />
            <rect x="5" y="4" width="2" height="2" fill="#ffffff" />
            <rect x="9" y="4" width="3" height="2" fill="#ffffff" />
            {/* Pixel heart on mug */}
            <rect x="6" y="9" width="2" height="2" fill="#fff0f3" />
            <rect x="9" y="9" width="2" height="2" fill="#fff0f3" />
            <rect x="7" y="10" width="3" height="2" fill="#fff0f3" />
            <rect x="8" y="12" width="1" height="1" fill="#fff0f3" />
            {/* Mug handle */}
            <rect x="14" y="7" width="3" height="2" fill="#ff6b85" />
            <rect x="16" y="8" width="2" height="5" fill="#ff6b85" />
            <rect x="14" y="12" width="3" height="2" fill="#ff6b85" />
          </svg>
        </div>
      )}
    </>
  );
}

/* ============================================================================
 * 2. STAGE COMPANIONS & ANIMATIONS — around .dragon-stage (snowmen, snowballs,
 *    frog & ducky in puddle, fireflies, kite, butterflies, hedgehog in fog!)
 * ========================================================================== */
export function StageDragonCompanions({
  weather,
  isDay,
  temp,
  wind,
  burstKey = 0,
  gear = DEFAULT_GEAR,
}: DragonPropsInput) {
  const comp = gearOn(gear, "companions");
  const isStorm = weather === "storm";
  const isSnow = comp && (weather === "snow" || temp <= -4);
  const isRain = comp && (weather === "rain" || weather === "drizzle");
  const isFog = comp && weather === "fog";
  const isWindyKite =
    comp && (weather === "cloudy" || weather === "clear") && isDay && wind >= WINDY_KMH && !isSnow;
  const isSunnyButterflies =
    comp && weather === "clear" && isDay && !isSnow && !isWindyKite;
  const showNightFireflies = comp && !isDay && weather !== "storm" && !isRain;

  const burstGlyph = isSnow
    ? "❄️"
    : isRain
      ? "💧"
      : isStorm
        ? "⚡"
        : !isDay
          ? "✦"
          : "✨";

  return (
    <div className="stage-companions" aria-hidden>
      {/* SNOWMEN + FLYING SNOWBALLS */}
      {isSnow && (
        <>
          {/* Left Waving Pixel Snowman with bucket hat, carrot & red scarf */}
          <div className="comp-snowman-left">
            <svg viewBox="0 0 36 44" shapeRendering="crispEdges">
              {/* Snowdrift base */}
              <rect x="2" y="39" width="32" height="5" fill="#e6f4ff" />
              <rect x="5" y="37" width="26" height="3" fill="#ffffff" />
              {/* Bottom snow sphere */}
              <rect x="9" y="26" width="18" height="13" fill="#ffffff" />
              <rect x="7" y="28" width="22" height="9" fill="#ffffff" />
              <rect x="9" y="36" width="18" height="3" fill="#cfe6fb" />
              {/* Coal buttons */}
              <rect x="17" y="29" width="2" height="2" fill="#233044" />
              <rect x="17" y="33" width="2" height="2" fill="#233044" />
              {/* Middle/head sphere */}
              <rect x="11" y="14" width="14" height="11" fill="#ffffff" />
              <rect x="10" y="16" width="16" height="8" fill="#ffffff" />
              {/* Red pixel scarf */}
              <rect x="10" y="24" width="16" height="3" fill="#ff4d6d" />
              <rect x="21" y="26" width="3" height="6" fill="#e63956" />
              {/* Eyes + smiling coal mouth */}
              <rect x="14" y="17" width="2" height="2" fill="#182232" />
              <rect x="20" y="17" width="2" height="2" fill="#182232" />
              {/* Orange pixel carrot nose */}
              <rect x="17" y="19" width="6" height="2" fill="#ff8c2b" />
              <rect x="23" y="19" width="2" height="1" fill="#ffa94d" />
              {/* Cozy red bucket/top hat */}
              <rect x="9" y="12" width="18" height="2" fill="#324158" />
              <rect x="12" y="5" width="12" height="7" fill="#3e516e" />
              <rect x="12" y="10" width="12" height="2" fill="#ff4d6d" />
              {/* Left twig arm */}
              <rect x="3" y="25" width="5" height="2" fill="#7a4e32" />
              <rect x="2" y="23" width="2" height="3" fill="#7a4e32" />
              {/* Right waving twig arm */}
              <g className="snowman-wave-arm">
                <rect x="27" y="24" width="6" height="2" fill="#7a4e32" />
                <rect x="32" y="21" width="2" height="4" fill="#7a4e32" />
                <rect x="30" y="20" width="2" height="2" fill="#7a4e32" />
              </g>
            </svg>
          </div>

          {/* Right Mini Snowman Buddy + Snowball Ammo Pile */}
          <div className="comp-snowman-right">
            <svg viewBox="0 0 34 32" shapeRendering="crispEdges">
              <rect x="1" y="27" width="32" height="5" fill="#e6f4ff" />
              {/* Mini snowman */}
              <rect x="16" y="17" width="12" height="11" fill="#ffffff" />
              <rect x="15" y="19" width="14" height="8" fill="#ffffff" />
              <rect x="17" y="9" width="10" height="8" fill="#ffffff" />
              <rect x="17" y="16" width="10" height="2" fill="#4cc9f0" />
              <rect x="19" y="12" width="1" height="2" fill="#182232" />
              <rect x="24" y="12" width="1" height="2" fill="#182232" />
              <rect x="20" y="14" width="3" height="1" fill="#ff8c2b" />
              {/* Pyramid of 3 snowballs */}
              <rect x="3" y="23" width="5" height="5" fill="#ffffff" />
              <rect x="9" y="23" width="5" height="5" fill="#ffffff" />
              <rect x="6" y="19" width="5" height="5" fill="#f0f8ff" />
              <rect x="4" y="27" width="10" height="1" fill="#b8d8f2" />
            </svg>
          </div>

          {/* Arcing Animated Pixel Snowballs! */}
          <div className="snowball-arena">
            <div className="flying-snowball sb-1">
              <svg viewBox="0 0 10 10" shapeRendering="crispEdges">
                <rect x="2" y="1" width="6" height="8" fill="#ffffff" />
                <rect x="1" y="2" width="8" height="6" fill="#ffffff" />
                <rect x="3" y="7" width="5" height="2" fill="#cbe5ff" />
                <rect x="3" y="2" width="2" height="2" fill="#e8f7ff" />
              </svg>
            </div>
            <div className="flying-snowball sb-2">
              <svg viewBox="0 0 10 10" shapeRendering="crispEdges">
                <rect x="2" y="1" width="6" height="8" fill="#ffffff" />
                <rect x="1" y="2" width="8" height="6" fill="#ffffff" />
                <rect x="2" y="7" width="5" height="2" fill="#cbe5ff" />
              </svg>
            </div>
            <span className="snowball-poof poof-1">✦</span>
            <span className="snowball-poof poof-2">*</span>
          </div>
        </>
      )}

      {/* RAIN PUDDLE + HOPPING FROG + BOBBING RUBBER DUCKY */}
      {isRain && (
        <>
          <div className="comp-rain-left">
            <div className="puddle-ripple" />
            <svg
              className="pixel-frog"
              viewBox="0 0 24 20"
              shapeRendering="crispEdges"
            >
              {/* Lilypad */}
              <rect x="2" y="15" width="20" height="4" fill="#38b000" />
              <rect x="4" y="14" width="16" height="2" fill="#55cc18" />
              {/* Cute green frog */}
              <rect x="6" y="8" width="12" height="7" fill="#70e000" />
              <rect x="5" y="10" width="14" height="5" fill="#70e000" />
              <rect x="8" y="11" width="8" height="4" fill="#d9f99d" />
              {/* Big frog eyes */}
              <rect x="6" y="5" width="4" height="4" fill="#70e000" />
              <rect x="14" y="5" width="4" height="4" fill="#70e000" />
              <rect x="7" y="6" width="2" height="2" fill="#ffffff" />
              <rect x="15" y="6" width="2" height="2" fill="#ffffff" />
              <rect x="8" y="6" width="1" height="2" fill="#111827" />
              <rect x="16" y="6" width="1" height="2" fill="#111827" />
              {/* Blush & smile */}
              <rect x="6" y="10" width="2" height="1" fill="#ff758f" />
              <rect x="16" y="10" width="2" height="1" fill="#ff758f" />
              <rect x="10" y="10" width="4" height="1" fill="#1b4332" />
            </svg>
          </div>

          <div className="comp-rain-right">
            <div className="puddle-ripple delay" />
            <svg
              className="pixel-duck"
              viewBox="0 0 22 20"
              shapeRendering="crispEdges"
            >
              {/* Yellow rubber ducky */}
              <rect x="7" y="4" width="7" height="6" fill="#ffd60a" />
              <rect x="6" y="5" width="9" height="4" fill="#ffd60a" />
              {/* Orange beak */}
              <rect x="3" y="7" width="4" height="2" fill="#ff7b00" />
              {/* Eye */}
              <rect x="8" y="6" width="2" height="2" fill="#14213d" />
              <rect x="8" y="6" width="1" height="1" fill="#ffffff" />
              {/* Body */}
              <rect x="6" y="10" width="12" height="6" fill="#ffd60a" />
              <rect x="16" y="9" width="3" height="4" fill="#ffd60a" />
              <rect x="9" y="11" width="5" height="3" fill="#ffe863" />
              {/* Water line */}
              <rect x="3" y="16" width="16" height="2" fill="#90e0ef" opacity="0.8" />
            </svg>
          </div>
        </>
      )}

      {/* NIGHT FIREFLIES + GLOWING MAGIC MUSHROOM */}
      {showNightFireflies && (
        <>
          <div className="firefly ff-1" />
          <div className="firefly ff-2" />
          <div className="firefly ff-3" />
          <div className="firefly ff-4" />
          <div className="comp-night-shroom">
            <svg viewBox="0 0 22 22" shapeRendering="crispEdges">
              {/* Glowing cyan cap */}
              <rect x="6" y="4" width="10" height="3" fill="#48cae4" />
              <rect x="3" y="7" width="16" height="5" fill="#00f5d4" />
              <rect x="5" y="5" width="3" height="2" fill="#e0fbfc" />
              <rect x="12" y="8" width="3" height="2" fill="#e0fbfc" />
              <rect x="7" y="9" width="2" height="2" fill="#ffffff" />
              {/* Stem */}
              <rect x="9" y="12" width="4" height="8" fill="#caf0f8" />
              <rect x="6" y="19" width="10" height="2" fill="#48cae4" opacity="0.5" />
            </svg>
          </div>
        </>
      )}

      {/* FOG EASTER EGG: PIXEL "HEDGEHOG IN THE FOG" WITH BINDLE */}
      {isFog && (
        <div className="comp-fog-hedgehog">
          <svg viewBox="0 0 30 26" shapeRendering="crispEdges">
            {/* Spiky back */}
            <rect x="6" y="7" width="12" height="12" fill="#4a4e69" />
            <rect x="4" y="9" width="3" height="8" fill="#3a3d56" />
            <rect x="7" y="5" width="2" height="3" fill="#3a3d56" />
            <rect x="11" y="5" width="2" height="3" fill="#3a3d56" />
            <rect x="15" y="6" width="2" height="3" fill="#3a3d56" />
            {/* Cute tan snout facing right */}
            <rect x="14" y="10" width="7" height="8" fill="#c9ada7" />
            <rect x="20" y="12" width="3" height="4" fill="#c9ada7" />
            <rect x="22" y="12" width="2" height="2" fill="#22223b" />
            <rect x="17" y="11" width="2" height="2" fill="#22223b" />
            <rect x="17" y="11" width="1" height="1" fill="#ffffff" />
            {/* Stick + red polka-dot bindle (узелок!) */}
            <rect x="10" y="14" width="15" height="1" fill="#8d5b3c" />
            <rect x="21" y="15" width="6" height="6" fill="#ff595e" />
            <rect x="22" y="16" width="1" height="1" fill="#ffffff" />
            <rect x="25" y="18" width="1" height="1" fill="#ffffff" />
            <rect x="23" y="19" width="1" height="1" fill="#ffffff" />
            {/* Tiny feet */}
            <rect x="9" y="19" width="3" height="3" fill="#4a4e69" />
            <rect x="15" y="19" width="3" height="3" fill="#4a4e69" />
          </svg>
        </div>
      )}

      {/* WINDY / CLOUDY FLYING PIXEL KITE */}
      {isWindyKite && (
        <div className="comp-kite">
          <svg viewBox="0 0 36 48" shapeRendering="crispEdges">
            {/* Diamond kite */}
            <polygon points="18,2 32,14 18,28 4,14" fill="#ff5470" />
            <polygon points="18,2 32,14 18,14" fill="#ffd447" />
            <polygon points="18,14 4,14 18,28" fill="#4cc9f0" />
            <rect x="17" y="2" width="2" height="26" fill="#ffffff" opacity="0.7" />
            <rect x="4" y="13" width="28" height="2" fill="#ffffff" opacity="0.7" />
            {/* Tail & ribbon bows */}
            <path
              d="M18 28 Q 24 34 16 40 Q 12 44 20 47"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <rect x="19" y="32" width="4" height="2" fill="#ffd447" />
            <rect x="14" y="38" width="4" height="2" fill="#ff5470" />
            <rect x="17" y="44" width="4" height="2" fill="#4cc9f0" />
          </svg>
        </div>
      )}

      {/* SUNNY PIXEL BUTTERFLIES + LITTLE SUNFLOWER */}
      {isSunnyButterflies && (
        <>
          <div className="pixel-butterfly bf-1">
            <svg viewBox="0 0 12 10" shapeRendering="crispEdges">
              <rect x="1" y="1" width="4" height="4" fill="#ffbe0b" />
              <rect x="7" y="1" width="4" height="4" fill="#ffbe0b" />
              <rect x="2" y="5" width="3" height="3" fill="#fb5607" />
              <rect x="7" y="5" width="3" height="3" fill="#fb5607" />
              <rect x="5" y="2" width="2" height="6" fill="#2b2d42" />
            </svg>
          </div>
          <div className="pixel-butterfly bf-2">
            <svg viewBox="0 0 12 10" shapeRendering="crispEdges">
              <rect x="1" y="1" width="4" height="4" fill="#ff70a6" />
              <rect x="7" y="1" width="4" height="4" fill="#ff70a6" />
              <rect x="2" y="5" width="3" height="3" fill="#ff9770" />
              <rect x="7" y="5" width="3" height="3" fill="#ff9770" />
              <rect x="5" y="2" width="2" height="6" fill="#2b2d42" />
            </svg>
          </div>
          <div className="comp-sunflower">
            <svg viewBox="0 0 20 26" shapeRendering="crispEdges">
              {/* Petals */}
              <rect x="6" y="1" width="8" height="3" fill="#ffd60a" />
              <rect x="3" y="4" width="14" height="8" fill="#ffd60a" />
              <rect x="6" y="12" width="8" height="3" fill="#ffc300" />
              {/* Brown seed center */}
              <rect x="7" y="5" width="6" height="6" fill="#582f0e" />
              <rect x="8" y="6" width="1" height="1" fill="#9c6644" />
              <rect x="11" y="8" width="1" height="1" fill="#9c6644" />
              {/* Stem & leaves */}
              <rect x="9" y="15" width="2" height="10" fill="#52b788" />
              <rect x="5" y="18" width="4" height="3" fill="#74c69d" />
              <rect x="11" y="19" width="4" height="3" fill="#74c69d" />
            </svg>
          </div>
        </>
      )}

      {/* INTERACTIVE TAP PARTICLE BURST */}
      {gearOn(gear, "dragonFx") && burstKey > 0 && (
        <div key={burstKey} className="tap-burst">
          {[
            { dx: "-68px", dy: "-52px" },
            { dx: "72px", dy: "-48px" },
            { dx: "-82px", dy: "12px" },
            { dx: "84px", dy: "16px" },
            { dx: "-34px", dy: "-82px" },
            { dx: "38px", dy: "-78px" },
          ].map((p, idx) => (
            <span
              key={idx}
              className="burst-item"
              style={{
                ["--dx" as string]: p.dx,
                ["--dy" as string]: p.dy,
              }}
            >
              {burstGlyph}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
