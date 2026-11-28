import { useEffect, useRef } from "react";

interface Props {
  /** 0..1 — how hard it blows, see blizzardForce() */
  force: number;
}

/** A snowflake carried by the wind. z is depth: 0 far … 1 near, above 1 flies in front of the dragon. */
interface Flake {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
  plus: boolean;
  phase: number;
  swirlFreq: number;
  swirlAmp: number;
}

/** A thin line of snow dust — it shows the wind itself. */
interface Streak {
  x: number;
  y: number;
  speed: number;
  length: number;
  width: number;
  alpha: number;
}

const SNOW = "#f3faff";
const SNOW_RGB = "243, 250, 255";
/** everything wraps around this far outside the screen */
const MARGIN = 48;
/** the wind blows left → right and slightly down */
const WIND_ANGLE = (13 * Math.PI) / 180;
/** plain gravity, px/s */
const FALL = 50;
const MAX_DPR = 2;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);

function makeFlake(w: number, h: number, front: boolean): Flake {
  // more flakes are far away and small, fewer are close and big
  const z = front ? rand(1.25, 1.7) : Math.random() ** 1.4;
  const size = front ? Math.round(rand(7, 11)) : 2 + Math.round(z * 5);
  return {
    x: rand(-MARGIN, w + MARGIN),
    y: rand(-MARGIN, h + MARGIN),
    z,
    size,
    alpha: front ? rand(0.4, 0.65) : 0.4 + 0.55 * z,
    // bigger flakes are pixel "+" snowflakes, the small ones are just specks
    plus: !front && (size >= 5 || (size === 4 && Math.random() < 0.5)),
    phase: rand(0, Math.PI * 2),
    swirlFreq: rand(1.1, 3.1),
    swirlAmp: rand(0.08, 0.3) * (front ? 0.5 : 1),
  };
}

function makeStreak(w: number, h: number): Streak {
  return {
    x: rand(-MARGIN, w + MARGIN),
    y: rand(-MARGIN, h + MARGIN),
    speed: rand(1.4, 2),
    length: rand(36, 110),
    width: rand(1, 2),
    alpha: rand(0.12, 0.34),
  };
}

/**
 * Blizzard: instead of falling, the snow flies with a gusty wind.
 * Drawn on two canvases — one behind the dragon, one (a few close flakes) in front of it.
 */
export default function BlizzardFX({ force }: Props) {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const back = backRef.current;
    const front = frontRef.current;
    const bctx = back?.getContext("2d");
    const fctx = front?.getContext("2d");
    if (!back || !front || !bctx || !fctx) return;

    let w = 0;
    let h = 0;
    let windSpeed = 0;
    let flakes: Flake[] = [];
    let frontFlakes: Flake[] = [];
    let streaks: Streak[] = [];
    let veilX = 0;
    let veilWidth = 0;

    const build = () => {
      const nextW = back.clientWidth;
      const nextH = back.clientHeight;
      if (!nextW || !nextH || (nextW === w && nextH === h)) return;
      w = nextW;
      h = nextH;

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      for (const canvas of [back, front]) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const area = w * h;
      const density = 0.8 + 0.5 * force;
      // bigger screens get a faster wind, so crossing them takes about as long
      windSpeed = (190 + 330 * force) * clamp(Math.sqrt(area) / 600, 0.9, 1.6);
      veilWidth = Math.max(w * 0.7, 320);
      veilX = -veilWidth;

      flakes = Array.from(
        { length: Math.round(clamp(area / 1050, 200, 900) * density) },
        () => makeFlake(w, h, false)
      ).sort((a, b) => a.z - b.z);
      frontFlakes = Array.from(
        { length: Math.round(clamp(area / 38000, 8, 26) * density) },
        () => makeFlake(w, h, true)
      );
      streaks = Array.from(
        { length: Math.round(clamp(area / 9000, 24, 90) * density) },
        () => makeStreak(w, h)
      );
    };

    let time = 0;
    let last = performance.now();
    let raf = 0;

    const drawFlake = (
      ctx: CanvasRenderingContext2D,
      f: Flake,
      windX: number,
      windY: number,
      dt: number
    ) => {
      // the wind swirls a little around every flake; closer flakes fly faster
      const depth = 0.5 + 0.8 * f.z;
      const swirl = Math.sin(time * f.swirlFreq + f.phase) * f.swirlAmp;
      const cos = Math.cos(swirl);
      const sin = Math.sin(swirl);
      const vx = (windX * cos - windY * sin) * depth;
      const vy = (windX * sin + windY * cos) * depth + FALL * (0.6 + f.z);

      f.x += vx * dt;
      f.y += vy * dt;
      if (f.x > w + MARGIN) f.x -= w + MARGIN * 2;
      if (f.y > h + MARGIN) f.y -= h + MARGIN * 2;
      else if (f.y < -MARGIN) f.y += h + MARGIN * 2;

      // motion streak behind the flake: the faster it flies, the longer
      const v = Math.hypot(vx, vy) || 1;
      const tail = v * 0.03 * (0.3 + f.z);
      const tailX = f.x - (vx / v) * tail;
      const tailY = f.y - (vy / v) * tail;

      if (f.z > 1) {
        // close to the "camera": a round flake with a tapering tail
        const r = f.size / 2;
        const nx = (-vy / v) * r;
        const ny = (vx / v) * r;
        ctx.globalAlpha = f.alpha * 0.45;
        ctx.beginPath();
        ctx.moveTo(f.x + nx, f.y + ny);
        ctx.lineTo(f.x - nx, f.y - ny);
        ctx.lineTo(tailX, tailY);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      ctx.globalAlpha = f.alpha * 0.5;
      ctx.lineWidth = Math.max(1, f.size * 0.5);
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.globalAlpha = f.alpha;
      const x = Math.round(f.x);
      const y = Math.round(f.y);
      const half = f.size >> 1;
      if (f.plus) {
        // pixel "+" snowflake, like the ones in the calm snowfall;
        // arm thickness keeps the parity of the size so the cross stays symmetric
        const arm = f.size === 7 ? 3 : f.size % 2 === 0 ? 2 : 1;
        const armHalf = arm >> 1;
        ctx.fillRect(x - half, y - armHalf, f.size, arm);
        ctx.fillRect(x - armHalf, y - half, arm, f.size);
      } else {
        ctx.fillRect(x - half, y - half, f.size, f.size);
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!w || !h) return;
      time += dt;

      // gusts: the whole field speeds up and slows down together
      const gust =
        1 +
        0.3 * Math.sin(time * 0.7) +
        0.2 * Math.sin(time * 1.9 + 1.3) +
        0.1 * Math.sin(time * 4.3 + 0.6);
      const windX = Math.cos(WIND_ANGLE) * windSpeed * gust;
      const windY = Math.sin(WIND_ANGLE) * windSpeed * gust;

      bctx.clearRect(0, 0, w, h);
      fctx.clearRect(0, 0, w, h);

      // a curtain of snow sweeps through with every strong gust
      const surge = clamp((gust - 0.95) / 0.5, 0, 1);
      veilX += windX * 1.2 * dt;
      if (veilX > w) veilX = -veilWidth;
      if (surge > 0.02) {
        const peak = ((0.07 + 0.09 * force) * surge).toFixed(3);
        const veil = bctx.createLinearGradient(veilX, 0, veilX + veilWidth, 0);
        veil.addColorStop(0, `rgba(${SNOW_RGB}, 0)`);
        veil.addColorStop(0.5, `rgba(${SNOW_RGB}, ${peak})`);
        veil.addColorStop(1, `rgba(${SNOW_RGB}, 0)`);
        bctx.globalAlpha = 1;
        bctx.fillStyle = veil;
        bctx.fillRect(veilX, 0, veilWidth, h);
      }

      bctx.fillStyle = SNOW;
      bctx.strokeStyle = SNOW;
      for (const f of flakes) drawFlake(bctx, f, windX, windY, dt);

      // wind lines: long, fast, stretched by the gusts, brighter at the head
      const stretch = 0.6 + 0.5 * gust;
      for (const s of streaks) {
        const vx = windX * s.speed;
        const vy = windY * s.speed + FALL * 0.6;
        const v = Math.hypot(vx, vy) || 1;
        const tailX = (vx / v) * s.length * stretch;
        const tailY = (vy / v) * s.length * stretch;

        s.x += vx * dt;
        s.y += vy * dt;
        // wrap once the whole line has left the screen
        if (s.x - tailX > w + MARGIN) s.x -= w + MARGIN * 2 + tailX;
        if (s.y - tailY > h + MARGIN) s.y -= h + MARGIN * 2 + tailY;

        bctx.lineWidth = s.width;
        bctx.globalAlpha = s.alpha * 0.5;
        bctx.beginPath();
        bctx.moveTo(s.x, s.y);
        bctx.lineTo(s.x - tailX, s.y - tailY);
        bctx.stroke();
        bctx.globalAlpha = s.alpha;
        bctx.beginPath();
        bctx.moveTo(s.x, s.y);
        bctx.lineTo(s.x - tailX * 0.45, s.y - tailY * 0.45);
        bctx.stroke();
      }

      fctx.fillStyle = SNOW;
      for (const f of frontFlakes) drawFlake(fctx, f, windX, windY, dt);
    };

    build();
    const observer = new ResizeObserver(build);
    observer.observe(back);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [force]);

  return (
    <>
      <div className="fx-whiteout" style={{ opacity: 0.55 + 0.45 * force }} aria-hidden />
      <canvas ref={backRef} className="fx-gale" aria-hidden />
      <canvas ref={frontRef} className="fx-gale is-front" aria-hidden />
    </>
  );
}
