import type { GameIconName } from "../data/journey";

export default function GameIcon({ name, size = 24, className = "" }: { name: GameIconName; size?: number; className?: string }) {
  const paths: Record<GameIconName, string> = {
    star: "M12 2l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7z",
    sun: "M9 7h6v2h2v6h-2v2H9v-2H7V9h2zM11 1h2v3h-2zM11 20h2v3h-2zM1 11h3v2H1zM20 11h3v2h-3zM4 3l3 3-1 1-3-3zM18 17l3 3-1 1-3-3zM17 6l3-3 1 1-3 3zM3 20l3-3 1 1-3 3z",
    cloud: "M8 5h8v2h3v3h3v8H2v-7h3V8h3z",
    umbrella: "M11 2h2v2h4v2h3v3h2v3H2V9h2V6h3V4h4zM11 12h2v8h-2v2H7v-2H5v-3h2v3h4z",
    snow: "M11 2h2v7l5-5 2 2-6 5h8v2h-8l6 5-2 2-5-5v7h-2v-7l-5 5-2-2 6-5H2v-2h8L4 6l2-2 5 5z",
    moon: "M11 2v3H8v5h2v3h3v2h6v-2h3v4h-2v3h-4v2h-6v-2H6v-3H3v-5H2V8h2V5h3V2z",
    heart: "M3 4h6v2h6V4h6v3h2v7l-11 9L1 14V7h2z",
    hat: "M7 3h10v3h2v8h4v4H1v-4h4V6h2z",
    wind: "M2 6h12V4h5v2h2v4h-3v2H2v-2h16V7h-4v1H2zM2 15h15v2h4v4h-2v2h-5v-2h4v-4H2z",
    camera: "M8 3h8v3h6v15H2V6h6zM9 9v2H7v6h2v2h6v-2h2v-6h-2V9zM10 12h4v4h-4z",
    compass: "M7 2h10v2h3v3h2v10h-2v3h-3v2H7v-2H4v-3H2V7h2V4h3zM16 7l-7 3-2 7 7-3z",
    crown: "M2 5l6 5 4-8 4 8 6-5-2 15H4z",
    profile: "M8 2h8v2h2v7h-2v2H8v-2H6V4h2zM5 15h14v2h3v5H2v-5h3z",
    check: "M2 11l5 5L20 3l3 3L7 22 0 14z",
    lock: "M7 2h10v2h2v6h3v12H2V10h3V4h2zM8 5v5h8V5zM11 14v5h2v-5z",
    close: "M4 2l8 8 8-8 2 2-8 8 8 8-2 2-8-8-8 8-2-2 8-8-8-8z",
    glasses: "M1 7h8v2h6V7h8v9h-2v2h-5v-2h-2v-5h-4v5H8v2H3v-2H1zM3 9v5h4V9zM17 9v5h4V9z",
    ribbon: "M2 6l8 3h4l8-3v13l-8-4h-4l-8 4zM10 8h4v8h-4z",
  };
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={paths[name]} /></svg>;
}