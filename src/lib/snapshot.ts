import { domToBlob } from "modern-screenshot";

/** Elements marked with this attribute are left out of the snapshot (buttons, toasts, dialogs). */
export const SNAP_HIDE = "data-snap-hide";

/**
 * Renders what is on screen into a PNG.
 *
 * The page is drawn through an SVG image, where CSS animations would restart
 * from their first frame (rain at the top, snowflakes invisible…). So every
 * cloned element gets the animated values it has right now and its animations
 * are switched off — the picture shows the exact moment of the tap.
 */
export async function captureScreen(root: HTMLElement): Promise<Blob> {
  const scale = Math.min(window.devicePixelRatio || 1, 2);

  return domToBlob(root, {
    scale,
    width: root.clientWidth,
    height: root.clientHeight,
    backgroundColor: "#131f31",
    timeout: 8000,
    filter: (node) =>
      !(node instanceof Element && node.hasAttribute(SNAP_HIDE)),
    onCloneEachNode: (cloned) => {
      if (!(cloned instanceof HTMLElement || cloned instanceof SVGElement)) return;
      cloned.style.setProperty("animation", "none", "important");
      cloned.style.setProperty("transition", "none", "important");
    },
    onCloneNode: (cloned) => {
      if (!(cloned instanceof HTMLElement)) return;
      // Always frame the dragon postcard from the top, regardless of how far
      // the user scrolled down to tap the snapshot button.
      const clonedShell = cloned.querySelector<HTMLElement>(".widget-shell");
      if (clonedShell) {
        clonedShell.style.setProperty("overflow", "hidden", "important");
        clonedShell.style.setProperty("justify-content", "space-between", "important");
        clonedShell.style.setProperty("padding-bottom", "48px", "important");
      }
      const bar = cloned.querySelector<HTMLElement>(".top-bar");
      if (bar) {
        bar.style.setProperty("justify-content", "center", "important");
      }
      const city = cloned.querySelector<HTMLElement>(".top-city");
      if (city) {
        city.style.setProperty("flex", "0 1 auto", "important");
        city.style.setProperty("width", "auto", "important");
        city.style.setProperty("max-width", "100%", "important");
      }
      const title = cloned.querySelector<HTMLElement>(".top-title");
      if (title) {
        title.style.setProperty("flex", "0 1 auto", "important");
        title.style.setProperty("width", "auto", "important");
      }
      const hero = cloned.querySelector<HTMLElement>(".widget-hero");
      if (hero) {
        hero.style.setProperty("margin-top", "auto", "important");
        hero.style.setProperty("margin-bottom", "auto", "important");
      }
      const speech = cloned.querySelector<HTMLElement>(".widget-speech");
      if (speech) {
        speech.style.setProperty("margin-bottom", "14px", "important");
      }
      const mark = cloned.querySelector<HTMLElement>(".snap-mark");
      if (mark) mark.style.setProperty("display", "flex", "important");
    },
  });
}

const TRANSLIT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i",
  й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t",
  у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "",
  э: "e", ю: "yu", я: "ya", і: "i", ї: "yi", є: "ye", ґ: "g", қ: "k", ң: "n", ү: "u",
  ұ: "u", ө: "o", ә: "a", ғ: "g", һ: "h",
};

/**
 * ice-dragon-moskva-2026-11-28-14-05.png
 * ASCII only: Chrome replaces a download name with non-Latin letters by "download".
 */
export function snapshotFileName(city: string): string {
  const slug =
    city
      .toLowerCase()
      .split("")
      .map((ch) => TRANSLIT[ch] ?? ch)
      .join("")
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "weather";
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(
    d.getHours()
  )}-${pad(d.getMinutes())}`;
  return `ice-dragon-${slug}-${stamp}.png`;
}

/** Saves the file through a download — on Android it lands in "Downloads" and shows up in the gallery. */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** True when the system share sheet can take image files (Chrome on Android can). */
export function canShareFiles(file: File): boolean {
  return typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
}
