import { useState, type CSSProperties } from "react";
import { adviceKey, type DragonProfile, type WeatherContext } from "../data/journey";
import { weatherAdvice, type WeatherAdvice as Advice } from "../data/advice";
import GameIcon from "./GameIcon";

interface Props {
  context: WeatherContext;
  profile: DragonProfile;
  demo: boolean;
  onAccept: (advice: Advice) => void;
}

export default function WeatherAdvice({ context, profile, demo, onAccept }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [practiced, setPracticed] = useState<string[]>([]);
  const tips = weatherAdvice(context);
  const index = Math.max(0, tips.findIndex(t => t.id === selected));
  const tip = tips[index];
  const key = adviceKey(context, tip.id, Date.now());
  const done = demo ? practiced.includes(key) : profile.adviceKeys.includes(key);

  return (
    <section className="weather-coach" aria-label="Погодный совет" style={{ "--coach-color": tip.color } as CSSProperties}>
      <div className="coach-main">
        <span className="coach-icon"><GameIcon name={tip.icon} size={24} /></span>
        <div className="coach-copy">
          <p className="coach-byline">{profile.name} советует{demo ? " · тренировка" : ""}</p>
          <h3>{tip.title}</h3>
          <p>{tip.text}</p>
        </div>
      </div>
      <div className="coach-actions">
        <button type="button" className={`coach-accept ${done ? "is-done" : ""}`} disabled={done} onClick={() => {
          if (demo) setPracticed(p => [...p, key]);
          onAccept(tip);
        }}>
          {done && <GameIcon name="check" size={12} />}
          {done ? "На сегодня готово" : tip.action}
        </button>
        {tips.length > 1 && <button type="button" className="coach-next" onClick={() => setSelected(tips[(index + 1) % tips.length].id)} aria-label="Следующий совет">Ещё совет <span>{index + 1}/{tips.length}</span></button>}
      </div>
      <p className="coach-note">{demo ? "Можно потренироваться. Достижения здесь не выдаются." : "Отмечай советы и открывай награды. Без ежедневной гонки."}</p>
    </section>
  );
}