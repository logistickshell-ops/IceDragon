import dragonSprite from "../assets/dragon-sprite.png";
import type { DragonMood, WeatherKind } from "../types";
import {
  AttachedDragonProps,
  StageDragonCompanions,
} from "./DragonProps";
import ExtraDragonGear from "./DragonGearPlus";
import { DEFAULT_GEAR, type GearSettings } from "../data/settings";
import { WINDY_KMH } from "../data/weather";
import type { Equipment } from "../data/journey";
import RewardGear from "./RewardGear";
import AdventureTarget from "./AdventureTarget";

interface Props {
  mood: DragonMood;
  weather: WeatherKind;
  isDay?: boolean;
  temp?: number;
  wind?: number;
  bouncing?: boolean;
  burstKey?: number;
  showCompanions?: boolean;
  gear?: GearSettings;
  equipment?: Equipment;
  catchCloud?: () => void;
  demo?: boolean;
  onClick?: () => void;
  size?: number;
}

const SPARKLES = [
  { t: "6%", l: "10%", d: "0s", s: 16, ch: "+" },
  { t: "14%", l: "82%", d: "0.5s", s: 13, ch: "+" },
  { t: "4%", l: "48%", d: "1.1s", s: 10, ch: "+" },
  { t: "68%", l: "6%", d: "0.8s", s: 12, ch: "✦" },
  { t: "58%", l: "90%", d: "0.3s", s: 15, ch: "+" },
  { t: "80%", l: "24%", d: "1.4s", s: 11, ch: "+" },
  { t: "36%", l: "2%", d: "1.7s", s: 9, ch: "•" },
  { t: "42%", l: "94%", d: "0.9s", s: 8, ch: "•" },
];

export default function PixelDragon({
  mood,
  weather,
  isDay = true,
  temp = 18,
  wind = 8,
  bouncing,
  burstKey = 0,
  showCompanions = true,
  gear = DEFAULT_GEAR,
  equipment = {},
  catchCloud,
  demo = false,
  onClick,
  size,
}: Props) {
  const rain = weather === "rain" || weather === "drizzle" || weather === "storm";

  return (
    <div
      className={`dragon-stage mood-${mood} wx-${weather} ${isDay ? "is-day" : "is-night"} ${
        wind >= WINDY_KMH ? "is-windy" : ""
      }`}
      style={size ? { width: size } : undefined}
      data-umbrella-skin={equipment.umbrella}
      data-scarf-skin={equipment.scarf}
      data-lantern-skin={equipment.lantern}
      data-hat-skin={equipment.hat}
      data-wind-skin={equipment.wind}
    >
      <div className="floor-shadow" />
      {gear.accessories && gear.dragonFx && <div className="dragon-glow" />}

      {gear.accessories && gear.dragonFx && SPARKLES.map((s, i) => (
        <span
          key={i}
          className="sparkle"
          style={{
            top: s.t,
            left: s.l,
            animationDelay: s.d,
            fontSize: s.s,
          }}
        >
          {s.ch}
        </span>
      ))}

      {showCompanions && (
        <StageDragonCompanions
          mood={mood}
          weather={weather}
          isDay={isDay}
          temp={temp}
          wind={wind}
          burstKey={burstKey}
          gear={gear}
        />
      )}

      <div className={`dragon-float-wrap ${bouncing ? "is-bounce" : ""}`}>
        <img
          src={dragonSprite}
          alt=""
          draggable={false}
          className="dragon-sprite"
        />

        <AttachedDragonProps
          mood={mood}
          weather={weather}
          isDay={isDay}
          temp={temp}
          wind={wind}
          bouncing={bouncing}
          gear={gear}
          equipment={equipment}
        />
        <ExtraDragonGear
          mood={mood}
          weather={weather}
          isDay={isDay}
          temp={temp}
          wind={wind}
          bouncing={bouncing}
          gear={gear}
          equipment={equipment}
        />

        <RewardGear equipment={equipment} gear={gear} weather={{ kind: weather, temp, isDay }} />

        {gear.accessories && gear.dragonFx && rain && (
          <div className="dragon-drips" aria-hidden>
            <span style={{ left: "16%", animationDelay: "0s" }} />
            <span style={{ left: "66%", animationDelay: "0.5s" }} />
            <span style={{ left: "78%", animationDelay: "1.1s" }} />
          </div>
        )}
      </div>
      {onClick && <button type="button" className="dragon-touch" onClick={onClick} aria-label="Погладить дракона" title="Погладь меня" data-snap-hide="" />}
      {catchCloud && gear.accessories && gear.companions && <AdventureTarget onCatch={catchCloud} demo={demo} />}
    </div>
  );
}
