import {
  GEAR_CATEGORIES,
  GEAR_LABELS,
  allCategoriesOn,
  applyMaster,
  type GearCategory,
  type GearSettings,
} from "../data/settings";

interface Props {
  settings: GearSettings;
  install?: {
    canInstall: boolean;
    installed: boolean;
    busy: boolean;
    install: () => Promise<boolean>;
  };
  onToggle: (key: GearCategory | "accessories" | "fx", value: boolean) => void;
  onClose: () => void;
  onProfile?: () => void;
}

function ToggleRow({
  checked,
  icon,
  label,
  onChange,
  bold,
}: {
  checked: boolean;
  icon: string;
  label: string;
  onChange: (v: boolean) => void;
  bold?: boolean;
}) {
  return (
    <label className={`gear-row ${bold ? "is-master" : ""}`}>
      <input
        type="checkbox"
        className="gear-check"
        aria-label={label}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="gear-box" aria-hidden>
        <svg viewBox="0 0 12 12" shapeRendering="crispEdges">
          <rect x="1" y="6" width="2" height="2" fill="#143a66" />
          <rect x="3" y="8" width="2" height="2" fill="#143a66" />
          <rect x="5" y="10" width="2" height="1" fill="#143a66" />
          <rect x="5" y="4" width="2" height="2" fill="#143a66" />
          <rect x="7" y="6" width="2" height="2" fill="#143a66" />
          <rect x="9" y="2" width="2" height="4" fill="#143a66" />
          <rect x="7" y="2" width="2" height="2" fill="#143a66" />
        </svg>
      </span>
      <span className="gear-icon" aria-hidden>
        {icon}
      </span>
      <span className={`gear-label ${bold ? "font-black" : ""}`}>{label}</span>
    </label>
  );
}

export default function SettingsPanel({
  settings,
  install,
  onToggle,
  onClose,
  onProfile,
}: Props) {
  const masterOn = settings.accessories;
  const catsAll = allCategoriesOn(settings);
  // works both at the domain root and under a GitHub Pages sub-path
  const base = typeof window === "undefined" ? "/" : window.location.pathname;
  const widgetHref = (size: "2x2" | "4x2") => `${base}?mode=widget&size=${size}`;

  return (
    <div
      className="settings-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Настройки виджета"
    >
      <div className="settings-card" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-pixel text-[10px] uppercase tracking-[0.3em] text-white/70">
              Ice Dragon
            </p>
            <h3 className="font-display text-lg font-extrabold uppercase tracking-wide">
              Параметры
            </h3>
          </div>
          <button className="ghost-btn px-3" onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-1.5">
          <ToggleRow
            checked={masterOn}
            icon="🎭"
            label="Все аксессуары дракона"
            bold
            onChange={(v) => onToggle("accessories", v)}
          />

          <div className="gear-divider" />

          {GEAR_LABELS.map(({ key, icon, label }) => (
            <ToggleRow
              key={key}
              checked={settings.accessories && settings[key]}
              icon={icon}
              label={label}
              onChange={(v) => onToggle(key, v)}
            />
          ))}

          <div className="gear-divider" />

          <ToggleRow
            checked={settings.fx}
            icon="🌦️"
            label="Спецэффекты сцены (дождь, снег, звёзды)"
            bold
            onChange={(v) => onToggle("fx", v)}
          />
        </div>

        <div className="gear-divider" />

        {onProfile && <div className="panel-section">
          <button className="profile-text-link" type="button" onClick={onProfile}>Гардероб и достижения дракона</button>
          <p className="install-note">Очки и тучка-питомец открываются за достижения. Эти переключатели управляют только видимостью предметов, а не их получением.</p>
        </div>}

        <div className="panel-section">
          <p className="panel-title">Приложение и виджет</p>

          {install?.installed ? (
            <p className="install-note">
              Установлено ✓ Запускается без адресной строки, как обычное приложение.
            </p>
          ) : (
            <>
              {install?.canInstall && (
                <button
                  className="solid-btn install-btn"
                  disabled={install.busy}
                  onClick={() => install.install()}
                >
                  {install.busy ? "Устанавливаю..." : "Установить приложение"}
                </button>
              )}
              <p className="install-note">
                Chrome на Android: меню ⋮ → «Установить приложение» или «Добавить на
                главный экран».
              </p>
            </>
          )}

          <div className="widget-links">
            <a className="link-chip" href={widgetHref("4x2")} target="_blank" rel="noreferrer">
              Виджет 4×2
            </a>
            <a className="link-chip" href={widgetHref("2x2")} target="_blank" rel="noreferrer">
              2×2
            </a>
            <a className="link-chip" href={base} target="_blank" rel="noreferrer">
              Открыть приложение
            </a>
          </div>
          <p className="install-note">
            Режим виджета — это страница без кнопок. Настоящий домашний виджет Android
            собирается отдельно: инструкция в README.
          </p>
        </div>

        <p className="mt-4 text-center text-[11px] tracking-wide text-white/60">
          Настройки сохраняются на этом устройстве · {catsAll ? "всё включено" : "есть выключенное"}
        </p>
      </div>
    </div>
  );
}

export { applyMaster, GEAR_CATEGORIES };
