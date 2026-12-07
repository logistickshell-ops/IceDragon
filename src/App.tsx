import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchWeather } from "./api/openMeteo";
import SearchScreen from "./components/SearchScreen";
import PixelDragon from "./components/PixelDragon";
import PixelIcon from "./components/PixelIcon";
import WeatherFX from "./components/WeatherFX";
import WeatherFXPlus from "./components/WeatherFXPlus";
import SettingsPanel from "./components/SettingsPanel";
import {
  applyMaster,
  loadGearSettings,
  saveGearSettings,
  type GearCategory,
  type GearSettings,
} from "./data/settings";
import { usePwaInstall } from "./hooks/usePwaInstall";
import WeatherDetails from "./components/WeatherDetails";
import ShareActions from "./components/ShareActions";
import { SNAP_HIDE } from "./lib/snapshot";
import ProfilePanel from "./components/ProfilePanel";
import WeatherAdvice from "./components/WeatherAdvice";
import AchievementToast from "./components/AchievementToast";
import GameIcon from "./components/GameIcon";
import { useDragonProfile } from "./hooks/useDragonProfile";
import { cityIdentity, cloudAvailable, equipmentFor, type WeatherContext } from "./data/journey";
import { dragonSpeech, type WeatherAdvice as Advice } from "./data/advice";
import {
  SCENE_PRESETS,
  STORAGE_KEY,
  dragonMood,
  formatHour,
  type ScenePreset,
} from "./data/weather";
import type { City, DragonMood, WeatherKind, WeatherSnapshot } from "./types";

type Phase = "boot" | "search" | "loading" | "ready" | "error";

function readSavedCity(): City | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as City;
    if (typeof c.lat === "number" && typeof c.lon === "number" && c.name) return c;
  } catch {
    /* ignore */
  }
  return null;
}

function cityFromUrl(): City | null {
  const p = new URLSearchParams(window.location.search);
  const lat = parseFloat(p.get("lat") || "");
  const lon = parseFloat(p.get("lon") || "");
  const name = p.get("name") || "Точка на карте";
  if (Number.isFinite(lat) && Number.isFinite(lon)) return { name, lat, lon };
  return null;
}

/** `?mode=widget` hides all controls, `&size=2x2` makes it extra compact. */
interface ViewMode {
  widget: boolean;
  size: "2x2" | "4x2";
  transparent: boolean;
  pick: boolean;
}

function readViewMode(): ViewMode {
  const p = new URLSearchParams(window.location.search);
  return {
    widget: p.get("mode") === "widget" || p.get("widget") === "1",
    size: p.get("size") === "2x2" ? "2x2" : "4x2",
    transparent: p.get("bg") === "transparent" || p.get("transparent") === "1",
    pick: p.get("pick") === "1",
  };
}

const DEFAULT_CITY: City = { name: "Москва", lat: 55.7558, lon: 37.6173 };

export default function App() {
  const [phase, setPhase] = useState<Phase>("boot");
  const [city, setCity] = useState<City | null>(null);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [phrase, setPhrase] = useState("Юпь юпь!");
  const [bounce, setBounce] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [err, setErr] = useState("");
  const [showScenes, setShowScenes] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [preset, setPreset] = useState<ScenePreset | null>(null);
  const [gear, setGear] = useState<GearSettings>(() => loadGearSettings());
  const view = useMemo(readViewMode, []);
  const rootRef = useRef<HTMLDivElement>(null);
  const request = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const bounceTimer = useRef<number | undefined>(undefined);
  const pwa = usePwaInstall();

  const kind: WeatherKind = preset?.kind ?? weather?.kind ?? "clear";
  const isDay = preset ? preset.isDay : (weather?.isDay ?? true);
  const activeTemp = preset ? preset.temp : (weather?.temp ?? 18);
  const activeWind = preset ? preset.wind : (weather?.wind ?? 8);
  const activeLabel = preset ? preset.label : weather?.label ?? "Загрузка";
  const isLive = phase === "ready" && !!weather && !!city && !preset && !view.widget;
  const journey = useDragonProfile(isLive);
  const context = useMemo<WeatherContext>(() => ({
    kind, temp: activeTemp, wind: activeWind, isDay,
    apparent: preset ? activeTemp - (activeWind > 18 ? 3 : 1) : weather?.apparent,
    gusts: preset ? activeWind : weather?.gusts,
    uvIndex: preset ? (isDay && kind === "clear" ? 4 : 0) : weather?.uvIndex,
    popNow: preset ? null : weather?.popNow,
    cityKey: city ? cityIdentity(city.lat, city.lon) : "demo",
  }), [kind, activeTemp, activeWind, isDay, preset, weather, city]);
  const equipment = useMemo(() => equipmentFor(journey.profile, !!preset), [journey.profile, preset]);

  const mood: DragonMood = useMemo(() => {
    if (!weather && !preset) return "happy";
    return dragonMood(kind, activeTemp, isDay);
  }, [weather, preset, kind, activeTemp, isDay]);

  const load = useCallback(async (c: City, scene: ScenePreset | null = null, quiet = false) => {
    const id = ++request.current;
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    setCity(c);
    setPreset(scene);
    if (!quiet) {
      setWeather(null);
      setPhase("loading");
      setPhrase("Призываю магию...");
    }
    try {
      const snap = await fetchWeather(c.lat, c.lon, abort.signal);
      if (id !== request.current || abort.signal.aborted) return;
      setWeather(snap);
      setPhase("ready");
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(c)); } catch { /* Weather does not depend on storage. */ }
    } catch {
      if (id !== request.current || abort.signal.aborted) return;
      setErr("Дракон не долетел до облаков. Нет сети?");
      setPhase(scene ? "ready" : "error");
    }
  }, []);

  useEffect(() => () => { controller.current?.abort(); clearTimeout(bounceTimer.current); }, []);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const sceneParam = p.get("scene");
    const matched = sceneParam
      ? SCENE_PRESETS.find((s) => s.id === sceneParam) ?? null
      : null;

    const fromUrl = cityFromUrl();
    const saved = fromUrl ?? readSavedCity();
    if (view.pick) {
      setPhase("search");
    } else if (saved) {
      load(saved, matched);
      setShowScenes(!!matched && !view.widget);
    } else if (matched) {
      setCity(null);
      setPreset(matched);
      setShowScenes(!view.widget);
      setPhase("ready");
    } else if (view.widget) {
      // a home-screen widget has no UI to pick a city — show the default one,
      // then the user can switch it from the full app
      load(DEFAULT_CITY);
    } else {
      setPhase("search");
    }
  }, [load, view]);

  useEffect(() => {
    if (phase !== "ready" && !preset) return;
    setPhrase(dragonSpeech(context));
    const id = window.setInterval(() => {
      setPhrase(dragonSpeech(context));
    }, 8000);
    return () => window.clearInterval(id);
  }, [phase, preset, context]);

  useEffect(() => {
    if (isLive) journey.dispatch({ type: "observe", weather: context });
  }, [isLive, context, journey.dispatch]);

  useEffect(() => {
    if (phase !== "ready" || !city || preset) return;
    const id = window.setInterval(() => load(city, null, true), 10 * 60 * 1000);
    return () => window.clearInterval(id);
  }, [phase, city, preset, load]);

  function tapDragon() {
    setBounce(true);
    setBurstKey((k) => k + 1);
    setPhrase(preset ? "Юпь! В демо можно потренироваться." : "Юпь! Мне нравится, когда ты рядом.");
    if (isLive) journey.dispatch({ type: "pat", weather: context });
    clearTimeout(bounceTimer.current);
    bounceTimer.current = window.setTimeout(() => setBounce(false), 560);
  }

  function catchCloud() {
    setPhrase(preset ? "Поймано! Это тренировка, без награды." : "Поймали! Теперь у нас есть друг-тучка.");
    setBurstKey(k => k + 1);
    if (isLive) journey.dispatch({ type: "catch", weather: context });
  }

  function acceptAdvice(tip: Advice) {
    setPhrase(tip.reply);
    if (isLive) journey.dispatch({ type: "advice", weather: context, adviceId: tip.id });
  }

  function openProfile() {
    setShowSettings(false);
    setShowProfile(true);
    journey.dismiss();
  }

  function selectPreset(next: ScenePreset | null) {
    setPreset(next);
    setBurstKey((k) => k + 1);
    if (!next && !weather) { if (city) load(city); else setPhase("search"); }
  }

  function resetCity() {
    request.current += 1;
    controller.current?.abort();
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* Keep profile and achievements intact. */ }
    setPreset(null);
    setShowScenes(false);
    setWeather(null);
    setCity(null);
    setPhase("search");
  }

  function toggleGear(key: GearCategory | "accessories" | "fx", value: boolean) {
    setGear((prev) => {
      const next: GearSettings =
        key === "accessories"
          ? applyMaster(prev, value)
          : { ...prev, [key]: value };
      saveGearSettings(next);
      return next;
    });
  }

  const temp = preset
    ? Math.round(preset.temp)
    : weather
      ? Math.round(weather.temp)
      : "--";
  const feels = preset
    ? Math.round(preset.temp - (preset.wind > 18 ? 3 : 1))
    : weather
      ? Math.round(weather.apparent)
      : "--";

  const useStudio = (!weather && !preset) || phase === "search" || phase === "boot";

  return (
    <div
      ref={rootRef}
      className={`app-root ${view.widget ? "widget-mode" : ""} ${
        view.transparent ? "is-transparent" : ""
      }`}
      data-widget-size={view.size}
      data-weather={useStudio ? "studio" : kind}
      data-day={isDay ? "1" : "0"}
    >
      {useStudio ? (
        <div className="light-ray" />
      ) : (
        <>
          <WeatherFX kind={kind} isDay={isDay} wind={activeWind} enabled={gear.fx} />
          <WeatherFXPlus
            kind={kind}
            isDay={isDay}
            wind={activeWind}
            temp={activeTemp}
            enabled={gear.fx}
          />
        </>
      )}
      <div className="grain" />
      <div className="pixel-grid" />

      {phase === "search" && <SearchScreen onSelect={(c) => load(c)} gear={gear} />}
      {phase === "search" && !view.widget && <button className="search-profile-link" type="button" onClick={openProfile}><GameIcon name="profile" size={16} /> Профиль дракона</button>}

      {showSettings && (
        <SettingsPanel
          settings={gear}
          install={pwa}
          onProfile={openProfile}
          onToggle={toggleGear}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showProfile && <ProfilePanel profile={journey.profile} weather={context} gear={gear} demo={!!preset} storageIssue={journey.storageIssue} onEvent={journey.dispatch} onClose={() => setShowProfile(false)} onSettings={() => { setShowProfile(false); setShowSettings(true); }} />}
      {journey.notification && !view.widget && <AchievementToast key={journey.notification} id={journey.notification} onOpen={openProfile} onDismiss={journey.dismiss} />}

      {(phase === "loading" || phase === "ready" || phase === "error") && (
        <div className="widget-shell relative z-10 flex h-full w-full max-w-[460px] flex-col items-center justify-between overflow-y-auto px-5 py-5 sm:py-7">
          {view.widget && (
            <div className="widget-bar">
              <span className="widget-live">
                <span className="widget-dot" />
                {city?.name ?? "Погода"}
              </span>
              <span className="widget-bar-cond">
                {phase === "error" ? "нет сети" : activeLabel}
              </span>
            </div>
          )}

          {!view.widget && (
          <header className="flex w-full flex-col gap-2">
            <div className="top-bar">
              <div className="top-city" title={city?.name}>
                <span className={`top-dot ${phase === "ready" ? "is-live" : ""}`} aria-hidden />
                <h2 className="top-title">{city?.name ?? (preset ? "Демо-сцена" : "...")}</h2>
                {preset && (
                  <span className="top-tag" {...{ [SNAP_HIDE]: "" }}>
                    Демо
                  </span>
                )}
              </div>
              <div
                className="top-actions"
                role="toolbar"
                aria-label="Управление"
                {...{ [SNAP_HIDE]: "" }}
              >
                <button
                  className="top-btn"
                  onClick={resetCity}
                  title="Сменить город"
                  aria-label="Сменить город"
                >
                  📍
                </button>
                <button
                  className={`top-btn ${showScenes || preset ? "is-active" : ""}`}
                  onClick={() => setShowScenes((s) => !s)}
                  title="Сцены: проверить анимации погоды"
                  aria-label="Сцены"
                >
                  🎭
                </button>
                <button
                  className={`top-btn ${showSettings ? "is-active" : ""}`}
                  onClick={() => setShowSettings((s) => !s)}
                  title="Параметры виджета"
                  aria-label="Параметры"
                >
                  ⚙️
                </button>
                <button type="button" className={`top-btn profile-trigger ${showProfile ? "is-active" : ""}`} onClick={openProfile} title="Профиль дракона и достижения" aria-label="Профиль дракона">
                  <GameIcon name="profile" size={16} />
                  {journey.notification && <span className="profile-new-dot" aria-hidden="true" />}
                </button>
              </div>
            </div>

            {showScenes && (
              <div className="scroll-x scene-strip py-0.5" {...{ [SNAP_HIDE]: "" }}>
                <button
                  className={`scene-chip ${preset === null ? "is-active" : ""}`}
                  onClick={() => selectPreset(null)}
                >
                  <span>📡</span>
                  <span>Live</span>
                </button>
                {SCENE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    className={`scene-chip ${preset?.id === p.id ? "is-active" : ""}`}
                    onClick={() => selectPreset(p)}
                  >
                    <span>{p.badge}</span>
                    <span>{p.title}</span>
                  </button>
                ))}
              </div>
            )}
            {preset && <p className="demo-caption" data-snap-hide="">Демо: примерка наград. Достижения и счётчики на паузе.</p>}
          </header>
          )}

          <div className="widget-hero flex flex-col items-center">
            <div key={phrase} className="speech widget-speech mb-1.5">
              {phase === "error" && !preset ? "Ой..." : phrase}
            </div>

            <PixelDragon
              mood={phase === "error" && !preset ? "scared" : mood}
              weather={kind}
              isDay={isDay}
              temp={activeTemp}
              wind={activeWind}
              bouncing={bounce}
              burstKey={burstKey}
              gear={gear}
              equipment={equipment}
              demo={!!preset}
              catchCloud={!view.widget && phase === "ready" && cloudAvailable(kind) ? catchCloud : undefined}
              onClick={tapDragon}
            />

            <div className="temp-glow font-display text-[68px] leading-none font-black tracking-[-0.04em]">
              {phase === "loading" && !preset ? "—" : `${temp}°C`}
            </div>
            <div className="mt-1 flex items-center gap-2 font-extrabold tracking-wide">
              <PixelIcon kind={kind} isDay={isDay} size={20} />
              <span className="text-sm uppercase tracking-[0.16em] text-white/90">
                {phase === "error" && !preset ? "Нет сигнала" : activeLabel}
              </span>
            </div>
            {(phase === "ready" || preset) && (
              <p className="widget-sub mt-1 text-xs font-bold tracking-wide text-white/75">
                ощущается {feels}° · ветер {Math.round(activeWind)} км/ч
              </p>
            )}
          </div>

          {view.widget && phase === "error" && (
            <p className="text-xs font-bold text-white/80">
              Нет сети.{" "}
              <button className="underline" onClick={() => city && load(city)}>
                Обновить
              </button>
            </p>
          )}

          {view.widget && phase === "ready" && weather && view.size === "4x2" && (
            <div className="scroll-x w-full justify-center px-1">
              {weather.hourly.slice(0, 4).map((h) => (
                <div className="hour-card" key={h.time}>
                  <div className="text-[10px] font-bold tracking-wider text-white/70">
                    {formatHour(h.time)}
                  </div>
                  <div className="my-1 flex justify-center">
                    <PixelIcon code={h.code} isDay={isDay} size={16} />
                  </div>
                  <div className="font-display text-xs font-bold">
                    {Math.round(h.temp)}°
                  </div>
                </div>
              ))}
            </div>
          )}

          {!view.widget && (
          <footer className="flex w-full flex-col gap-2.5" {...{ [SNAP_HIDE]: "" }}>
            {phase === "error" && !preset && (
              <div className="text-center">
                <p className="mb-3 text-sm font-bold text-white/85">{err}</p>
                <button className="solid-btn" onClick={() => city && load(city)}>
                  Ещё раз
                </button>
              </div>
            )}

            {phase === "ready" && weather && (
              <>
                <WeatherAdvice key={`${context.cityKey}-${kind}-${isDay}`} context={context} profile={journey.profile} demo={!!preset} onAccept={acceptAdvice} />
                {preset && <p className="details-live-label">Ниже реальные данные Open-Meteo для города {city?.name}. Сцену они не имитируют.</p>}
                <WeatherDetails weather={weather} isDay={weather.isDay} />
              </>
            )}
            {phase === "ready" && preset && !weather && <WeatherAdvice key={`${kind}-${isDay}`} context={context} profile={journey.profile} demo onAccept={acceptAdvice} />}

            {phase === "ready" && (
              <ShareActions
                getRoot={() => rootRef.current}
                city={city}
                tempText={`${temp}°C`}
                label={activeLabel}
                sceneId={preset?.id}
                onSnapshotSaved={isLive ? () => journey.dispatch({ type: "photo", weather: context }) : undefined}
              />
            )}
          </footer>
          )}
        </div>
      )}

      {/* shown only inside snapshots */}
      <div className="snap-mark" aria-hidden>
        🐉 Ice Dragon Weather · {window.location.host}
      </div>
    </div>
  );
}
