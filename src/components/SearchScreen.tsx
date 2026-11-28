import { useEffect, useRef, useState } from "react";
import { reverseCity, searchCities } from "../api/openMeteo";
import type { City } from "../types";
import PixelDragon from "./PixelDragon";
import type { GearSettings } from "../data/settings";

interface Props {
  onSelect: (city: City) => void;
  gear?: GearSettings;
}

const QUICK_CITIES: City[] = [
  { name: "Москва", country: "Россия", lat: 55.7558, lon: 37.6173 },
  { name: "Санкт-Петербург", country: "Россия", lat: 59.9343, lon: 30.3351 },
  { name: "Якутск", country: "Россия", lat: 62.0355, lon: 129.6755 },
  { name: "Алматы", country: "Казахстан", lat: 43.2389, lon: 76.8897 },
];

export default function SearchScreen({ onSelect, gear }: Props) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<City[]>([]);
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [err, setErr] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 180);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) {
      setResults([]);
      setErr("");
      return;
    }
    const h = setTimeout(async () => {
      setLoading(true);
      setErr("");
      try {
        const list = await searchCities(query);
        setResults(list);
        if (list.length === 0) setErr("Город не найден. Попробуй иначе.");
      } catch {
        setErr("Сеть шалит. Проверь интернет.");
      } finally {
        setLoading(false);
      }
    }, 280);
    return () => clearTimeout(h);
  }, [q]);

  async function useGeo() {
    if (!navigator.geolocation) {
      setErr("Геолокация недоступна");
      return;
    }
    setGeoLoading(true);
    setErr("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const city = await reverseCity(pos.coords.latitude, pos.coords.longitude);
          onSelect(city);
        } catch {
          onSelect({
            name: "Моё место",
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
          });
        } finally {
          setGeoLoading(false);
        }
      },
      () => {
        setGeoLoading(false);
        setErr("Не удалось определить место. Введи город.");
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  return (
    <div className="relative z-10 flex max-h-full w-full max-w-[440px] flex-col items-center overflow-y-auto px-5 py-4">
      <PixelDragon
        mood="happy"
        weather="cloudy"
        temp={23}
        showCompanions={false}
        gear={gear}
        size={230}
      />
      <div className="glass mt-1 w-full rounded-3xl px-6 py-7 text-center">
        <p
          className="mb-1 font-pixel text-[11px] uppercase tracking-[0.28em] text-white/80"
        >
          Ice Dragon
        </p>
        <h1
          className="mb-5 font-display text-2xl font-extrabold tracking-tight"
          style={{ textShadow: "0 2px 8px rgba(0,0,0,0.2)" }}
        >
          Куда летим?
        </h1>
        <input
          ref={inputRef}
          className="search-input"
          placeholder="Название города..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) onSelect(results[0]);
          }}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          inputMode="search"
          enterKeyHint="search"
        />

        {loading && (
          <p className="mt-3 font-pixel text-sm text-white/80">
            Ищу на карте...
          </p>
        )}
        {err && !loading && (
          <p className="mt-3 text-sm font-bold text-amber-100">{err}</p>
        )}

        {results.length > 0 && (
          <ul className="mt-4 max-h-48 overflow-y-auto rounded-2xl text-left">
            {results.map((c, i) => (
              <li key={`${c.lat}-${c.lon}-${i}`}>
                <button
                  className="city-row flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left"
                  onClick={() => onSelect(c)}
                >
                  <span className="font-extrabold">{c.name}</span>
                  <span className="ml-3 text-xs text-white/75">
                    {[c.admin1, c.country].filter(Boolean).join(", ")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {results.length === 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-1.5">
            {QUICK_CITIES.map((c) => (
              <button
                key={c.name}
                type="button"
                className="scene-chip"
                onClick={() => onSelect(c)}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-col items-center gap-3">
          <button className="solid-btn" disabled={geoLoading} onClick={useGeo}>
            {geoLoading ? "Ищу тебя..." : "Моя геолокация"}
          </button>
          <p className="text-[11px] tracking-wide text-white/60">
            Погода · Open-Meteo · без ключей
          </p>
        </div>
      </div>
    </div>
  );
}
