import { useEffect, useRef, useState } from "react";
import GameIcon from "./GameIcon";

export default function AdventureTarget({ onCatch, demo }: { onCatch: () => void; demo: boolean }) {
  const [caught, setCaught] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button className={`cloud-target ${caught ? "is-caught" : ""}`} type="button" aria-label="Поймать облако" title={demo ? "Потренироваться ловить облака" : "Поймай облако и открой питомца"} disabled={caught} data-snap-hide="" onClick={e => {
      e.stopPropagation();
      setCaught(true);
      onCatch();
      timer.current = window.setTimeout(() => setCaught(false), 10000);
    }}>
      <svg className="target-cloud" viewBox="0 0 40 26" shapeRendering="crispEdges" aria-hidden="true">
        <path d="M12 3h12v3h6v4h6v4h3v8H2V12h5V7h5z" fill="#effaff" />
        <path d="M2 19h37v3H2z" fill="#b9dfe9" />
        <path d="M13 12h2v3h-2zM25 12h2v3h-2zM18 17h5v1h-5z" fill="#26516a" />
        <path d="M9 16h3v1H9zM28 16h3v1h-3z" fill="#f8a9b9" />
      </svg>
      <span>{caught ? <><GameIcon name="check" size={10} /> Поймано</> : "поймай меня"}</span>
    </button>
  );
}