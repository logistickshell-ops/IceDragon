import { useEffect, useId, useRef, useState } from "react";
import { ACHIEVEMENTS, REWARDS, cleanName, equipmentFor, hasReward, levelInfo, wears, type DragonProfile, type JourneyEvent, type WeatherContext } from "../data/journey";
import { dragonMood } from "../data/weather";
import type { GearSettings } from "../data/settings";
import type { DragonMood } from "../types";
import GameIcon from "./GameIcon";
import PixelDragon from "./PixelDragon";

interface Props {
  profile: DragonProfile;
  weather: WeatherContext;
  gear: GearSettings;
  demo: boolean;
  storageIssue: boolean;
  onEvent: (event: JourneyEvent) => void;
  onSettings: () => void;
  onClose: () => void;
}

const MOODS: Record<DragonMood, string> = { happy: "Радуется солнцу", neutral: "Наблюдает за облаками", grumpy: "Прислушивается к дождю", scared: "Ждёт, пока стихнет гроза", sleepy: "Считает звёзды", coldjoy: "В своей ледяной стихии", hot: "Мечтает о прохладе" };
const WEATHER_NAMES = { clear: "ясно", cloudy: "облачно", fog: "туман", drizzle: "морось", rain: "дождь", snow: "снег", storm: "гроза" };
const date = (time: number) => new Date(time).toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" });
const TABS = [{ id: "dragon", label: "Дракон" }, { id: "achievements", label: "Достижения" }, { id: "wardrobe", label: "Гардероб" }] as const;
type Tab = typeof TABS[number]["id"];

export default function ProfilePanel({ profile: p, weather, gear, demo, storageIssue, onEvent, onSettings, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<Tab>("dragon");
  const [filter, setFilter] = useState<"all" | "earned" | "locked">("all");
  const [name, setName] = useState(p.name);
  const [saved, setSaved] = useState(false);
  const uid = useId();
  const earned = ACHIEVEMENTS.filter(a => p.earned[a.id]);
  const level = levelInfo(p);
  const mood = dragonMood(weather.kind, weather.temp, weather.isDay);

  useEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement as HTMLElement | null;
    element?.showModal();
    return () => { element?.close(); trigger?.focus(); };
  }, []);

  return (
    <dialog ref={dialog} className="profile-dialog" aria-labelledby={`${uid}-title`} onCancel={e => { e.preventDefault(); onClose(); }} data-snap-hide="" onClick={e => {
      if (e.target !== e.currentTarget) return;
      const r = e.currentTarget.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose();
    }}>
      <header className="profile-header">
        <div><p className="profile-eyebrow">Ice Dragon · ваш маленький мир</p><h2 id={`${uid}-title`}>Профиль</h2></div>
        <button className="profile-close" type="button" onClick={onClose} aria-label="Закрыть профиль"><GameIcon name="close" size={16} /></button>
      </header>
      <div className="profile-tabs" role="tablist" aria-label="Разделы профиля">
        {TABS.map((t, i) => <button key={t.id} type="button" id={`${uid}-${t.id}-tab`} role="tab" aria-selected={tab === t.id} aria-controls={`${uid}-panel`} tabIndex={tab === t.id ? 0 : -1} onClick={() => setTab(t.id)} onKeyDown={e => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          const next = TABS[(i + (e.key === "ArrowRight" ? 1 : 2)) % 3].id;
          setTab(next);
          document.getElementById(`${uid}-${next}-tab`)?.focus();
        }}>{t.label}{t.id === "achievements" && <span>{earned.length}/{ACHIEVEMENTS.length}</span>}</button>)}
      </div>
      <div className="profile-body" id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-${tab}-tab`}>
        {storageIssue && <p className="profile-warning" role="alert">Браузер не разрешил сохранение. Сейчас прогресс хранится только до закрытия страницы.</p>}
        {demo && <p className="profile-note">Сейчас открыта демо-сцена. Можно посмотреть визуал, но достижения и счётчики на паузе.</p>}

        {tab === "dragon" && <>
          <section className="profile-dragon">
            <div className="profile-preview"><PixelDragon mood={mood} weather={weather.kind} isDay={weather.isDay} temp={weather.temp} wind={weather.wind} gear={gear} equipment={equipmentFor(p)} size={215} /></div>
            <span className="profile-level">Уровень {level.level} · {level.title}</span>
            <h3>{p.name}</h3><p>Ледяной дракон · стихия льда</p>
            <div className="profile-xp"><div><span>{level.xp} XP</span><span>{level.next ? `до уровня ${level.level + 1}: ${level.next - level.xp} XP` : "Максимальный уровень"}</span></div><progress aria-label="Опыт до следующего уровня" max={level.next ? level.next - level.floor : 1} value={level.next ? level.xp - level.floor : 1} /></div>
          </section>
          <form className="profile-name-form" onSubmit={e => { e.preventDefault(); const next = cleanName(name); setName(next); onEvent({ type: "name", name: next }); setSaved(true); }}>
            <label htmlFor={`${uid}-name`}>Как зовут дракона?</label>
            <div><input id={`${uid}-name`} value={name} maxLength={24} onChange={e => { setName(e.target.value); setSaved(false); }} autoComplete="off" /><button type="submit">Сохранить</button></div>
            {saved && <span className="profile-saved" role="status">Имя сохранено</span>}
          </form>
          <dl className="dragon-facts">
            <div><dt>Настроение</dt><dd>{MOODS[mood]}</dd></div>
            <div><dt>Знакомы с</dt><dd>{date(p.createdAt)}</dd></div>
            <div><dt>Визитов</dt><dd>{p.visits} <small>после 30 минут отсутствия</small></dd></div>
            <div><dt>Поглаживаний</dt><dd>{p.pats}</dd></div>
            <div><dt>Облаков поймано</dt><dd>{p.cloudCatches}</dd></div>
            <div><dt>Советов выполнено</dt><dd>{p.adviceCount}</dd></div>
            <div><dt>Городов / снимков</dt><dd>{p.cities.length} / {p.photos}</dd></div>
            <div><dt>Погодный дневник</dt><dd>{p.weatherSeen.length ? p.weatherSeen.map(k => WEATHER_NAMES[k]).join(", ") : "Пока пусто. Открой реальную погоду."}</dd></div>
          </dl>
          <button className="profile-text-link" type="button" onClick={() => setTab("achievements")}>Посмотреть задания и награды <span aria-hidden="true">↗</span></button>
          <p className="profile-note">Без регистрации и сервера. Профиль хранится в этом браузере на этом устройстве. Очистка данных сайта удалит прогресс. Базовые зонтик, шапка и шарф не требуют достижений.</p>
        </>}

        {tab === "achievements" && <>
          <div className="profile-section-heading"><div><h3>Маленькие приключения</h3><p>За каждое достижение даём XP и одну награду.</p></div><GameIcon name="star" size={26} /></div>
          <div className="achievement-filters" role="group" aria-label="Фильтр достижений">
            {([{ id: "all", label: "Все" }, { id: "earned", label: "Получены" }, { id: "locked", label: "Впереди" }] as const).map(f => <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>)}
          </div>
          <div className="achievement-list">
            {ACHIEVEMENTS.filter(a => filter === "all" || (filter === "earned" ? !!p.earned[a.id] : !p.earned[a.id])).map(a => {
              const at = p.earned[a.id];
              const value = at ? a.goal : Math.min(a.goal, a.value(p));
              const reward = REWARDS.find(r => r.id === a.reward)!;
              return <article className={`achievement-row ${at ? "is-earned" : ""}`} key={a.id} data-achievement={a.id}>
                <span className="achievement-emblem"><GameIcon name={a.icon} size={25} /></span>
                <div className="achievement-content"><div className="achievement-title"><h4>{a.title}</h4><span>+{a.xp} XP</span></div><p>{a.description}</p>
                  <div className="achievement-reward"><GameIcon name={at ? "check" : "lock"} size={11} />{reward.name}</div>
                  <div className="achievement-progress"><progress aria-label={`Прогресс: ${a.title}`} max={a.goal} value={value} /><span>{at ? date(at) : `${value}/${a.goal}`}</span></div>
                </div>
              </article>;
            })}
          </div>
          {filter === "earned" && !earned.length && <p className="profile-empty">Пока пусто. Начни со знакомства: погладь дракона на экране реальной погоды.</p>}
          {filter === "locked" && earned.length === ACHIEVEMENTS.length && <p className="profile-empty">Всё собрано. Ты настоящий хранитель погоды!</p>}
          <p className="profile-note">Погода засчитывается только из Open-Meteo. Демо-сцены, ошибки сети и автоматические обновления не добавляют визиты. XP за одно достижение начисляем один раз.</p>
        </>}

        {tab === "wardrobe" && <>
          <div className="profile-section-heading"><div><h3>Гардероб дракона</h3><p>Открой награды, а затем выбери, что надеть.</p></div><GameIcon name="hat" size={26} /></div>
          <p className="profile-note">Предметы появляются в подходящую погоду. Можно носить одну брошь; новая заменит прежнюю. Награда сама надевается, только если её место свободно.</p>
          {!gear.accessories && <div className="profile-warning">Визуал аксессуаров выключен. Выбор сохранится, но станет виден после включения.<button type="button" onClick={onSettings}>Открыть параметры</button></div>}
          <div className="wardrobe-list">{REWARDS.map(r => {
            const unlocked = hasReward(p, r.id);
            const equipped = wears(p, r.id);
            const achievement = ACHIEVEMENTS.find(a => a.reward === r.id)!;
            return <article className={`wardrobe-row ${unlocked ? "is-unlocked" : ""}`} key={r.id} data-reward={r.id}>
              <span className="wardrobe-icon"><GameIcon name={r.icon} size={25} /></span>
              <div><h4>{r.name}</h4><p>{r.description}</p><small>{unlocked ? r.when : `Нужно достижение «${achievement.title}»`}</small></div>
              <button type="button" aria-label={unlocked ? `${equipped ? "Снять" : "Надеть"}: ${r.name}` : `${r.name}: пока закрыто`} aria-pressed={equipped} disabled={!unlocked} onClick={() => onEvent({ type: "equip", reward: r.id })}>{unlocked ? equipped ? "Снять" : "Надеть" : <GameIcon name="lock" size={15} />}</button>
            </article>;
          })}</div>
          <p className="profile-note">Переключатели в параметрах имеют приоритет: даже полученный предмет можно скрыть. Базовую одежду под погоду не нужно открывать.</p>
        </>}
      </div>
    </dialog>
  );
}