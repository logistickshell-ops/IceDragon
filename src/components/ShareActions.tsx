import { useEffect, useRef, useState } from "react";
import type { City } from "../types";
import {
  SNAP_HIDE,
  canShareFiles,
  captureScreen,
  downloadBlob,
  snapshotFileName,
} from "../lib/snapshot";
import { shareImage, shareLink } from "../lib/share";

interface Props {
  /** element to photograph — the whole app screen */
  getRoot: () => HTMLElement | null;
  city: City | null;
  tempText: string;
  label: string;
  /** open demo scene, so the shared link shows the same picture */
  sceneId?: string;
  onSnapshotSaved?: () => void;
}

interface Shot {
  url: string;
  file: File;
}

const APP_TITLE = "Ice Dragon Weather";
const hide = { [SNAP_HIDE]: "" };

function buildShareUrl(city: City | null, sceneId?: string): string {
  const url = new URL(window.location.pathname, window.location.origin);
  if (city && city.name !== "Демо-сцена") {
    url.searchParams.set("lat", city.lat.toFixed(4));
    url.searchParams.set("lon", city.lon.toFixed(4));
    url.searchParams.set("name", city.name);
  }
  if (sceneId) url.searchParams.set("scene", sceneId);
  return url.toString();
}

export default function ShareActions({ getRoot, city, tempText, label, sceneId, onSnapshotSaved }: Props) {
  const [busy, setBusy] = useState<"share" | "snap" | null>(null);
  const [shot, setShot] = useState<Shot | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const say = (text: string) => {
    window.clearTimeout(toastTimer.current);
    setToast(text);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);
  // free the preview image when the sheet closes
  useEffect(() => () => {
    if (shot) URL.revokeObjectURL(shot.url);
  }, [shot]);

  const place = city && city.name !== "Демо-сцена" ? city.name : "Ледяной дракон";
  const cond = label.toLowerCase().replace(/[\s.!·]+$/u, "");
  const shareText = `🐉 ${place}: ${tempText}, ${cond}. Погода с пиксельным драконом`;

  async function onShare() {
    setBusy("share");
    const result = await shareLink({
      title: APP_TITLE,
      text: shareText,
      url: buildShareUrl(city, sceneId),
    });
    setBusy(null);
    if (result === "copied") say("Ссылка скопирована");
    else if (result === "failed") say("Не получилось поделиться");
  }

  async function onSnapshot() {
    const root = getRoot();
    if (!root) return;
    setBusy("snap");
    try {
      // let the button repaint before the heavy render starts
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const blob = await captureScreen(root);
      const file = new File([blob], snapshotFileName(place), { type: "image/png" });
      downloadBlob(blob, file.name);
      setShot({ url: URL.createObjectURL(blob), file });
      onSnapshotSaved?.();
      say("Снимок сохранён в «Загрузки»");
    } catch {
      say("Не получилось сделать снимок");
    } finally {
      setBusy(null);
    }
  }

  async function onShareShot() {
    if (!shot) return;
    const result = await shareImage(shot.file, APP_TITLE, shareText);
    if (result === "failed") say("Не получилось отправить картинку");
  }

  return (
    <>
      <div className="share-bar" {...hide}>
        <button
          className="share-btn"
          style={{ ["--accent" as string]: "#5ce1ff" }}
          onClick={onShare}
          disabled={busy !== null}
        >
          <span className="share-ico" aria-hidden>
            🔗
          </span>
          {busy === "share" ? "Открываю…" : "Поделиться"}
        </button>
        <button
          className="share-btn"
          style={{ ["--accent" as string]: "#ffd166" }}
          onClick={onSnapshot}
          disabled={busy !== null}
        >
          <span className="share-ico" aria-hidden>
            📸
          </span>
          {busy === "snap" ? "Снимаю…" : "Снимок"}
        </button>
      </div>

      {shot && (
        <div
          className="settings-backdrop"
          onClick={() => setShot(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Снимок экрана"
          {...hide}
        >
          <div className="settings-card shot-card" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-base font-extrabold uppercase tracking-wide">
                Снимок готов
              </h3>
              <button className="ghost-btn px-3" onClick={() => setShot(null)} aria-label="Закрыть">
                ✕
              </button>
            </div>
            <img className="shot-preview" src={shot.url} alt="Снимок экрана с драконом" />
            <p className="install-note">
              Файл сохранён в «Загрузки» и появится в галерее.
            </p>
            <div className="shot-actions">
              {canShareFiles(shot.file) && (
                <button className="solid-btn shot-main" onClick={onShareShot}>
                  Отправить картинку
                </button>
              )}
              <button
                className="ghost-btn shot-alt"
                onClick={() => {
                  downloadBlob(shot.file, shot.file.name);
                  say("Сохранено ещё раз");
                }}
              >
                Сохранить ещё раз
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" {...hide}>
          {toast}
        </div>
      )}
    </>
  );
}
