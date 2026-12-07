import type { Equipment, WeatherContext } from "../data/journey";
import { crownVisible } from "../data/journey";
import { gearOn, type GearSettings } from "../data/settings";

export default function RewardGear({ equipment, gear, weather }: { equipment: Equipment; gear: GearSettings; weather: Pick<WeatherContext, "kind" | "temp" | "isDay"> }) {
  const charm = equipment.charm;
  return <>
    {charm && gearOn(gear, "held") && <svg className={`reward-charm charm-${charm}`} viewBox="0 0 20 24" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M5 0h2v4H5zM13 0h2v4h-2zM7 4h6v2H7z" fill="#e4c777" />
      {charm === "star-pin" && <><path d="M10 5l3 5h6l-5 4 2 7-6-4-6 4 2-7-5-4h6z" fill="#ffd87b" /><path d="M9 9h2v3H8v-2h1z" fill="#fff4c4" /></>}
      {charm === "friend-ribbon" && <><path d="M1 8l7 2h4l7-2v9l-7-3H8l-7 3z" fill="#f59cb8" /><path d="M8 9h4v7H8z" fill="#fff0c9" /><path d="M7 15l-3 8 5-2 1-5 2 7 4-1-4-7z" fill="#d9759b" /></>}
      {charm === "heart-charm" && <><path d="M3 7h5l2 2 2-2h5v2h2v7l-9 7-9-7V9h2z" fill="#ff7f9e" /><path d="M4 10h3v3H4z" fill="#ffe2eb" /></>}
      {charm === "photo-medal" && <><path d="M6 5h8v3h5v13H1V8h5z" fill="#f5cf72" /><path d="M7 10h6v2h2v5h-2v2H7v-2H5v-5h2z" fill="#4e798e" /><path d="M8 12h4v5H8z" fill="#bdf5fa" /></>}
      {charm === "explorer-compass" && <><path d="M5 6h10v3h3v10h-3v3H5v-3H2V9h3z" fill="#e4c777" /><path d="M6 9h8v3h2v5h-2v3H6v-3H4v-5h2z" fill="#e6f5f4" /><path d="M13 10l-3 4-3 5 5-3z" fill="#6ca9bd" /></>}
    </svg>}
    {gearOn(gear, "hats") && crownVisible(equipment, weather) && <svg className="reward-crown" viewBox="0 0 34 24" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M2 7l8 5 7-11 7 11 8-5-3 15H5z" fill="#89e6f6" stroke="#2e8cae" strokeWidth="1" />
      <path d="M5 10l5 4 7-10 7 10 5-4-2 8H7z" fill="#d6faff" />
      <path d="M5 19h24v3H5z" fill="#62bfdd" /><path d="M15 16h4v5h-4z" fill="#cfa9ff" />
    </svg>}
  </>;
}