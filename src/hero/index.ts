import type { FrameInfo, LoadSurface } from "./load-surface";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_SAVING = 12; // %, average saving on enabled plants

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Wires the hero: scroll progress → CSS (--p), HUD readouts and the WebGL surface. */
export function initHero(): void {
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  const canvas = document.querySelector<HTMLCanvasElement>("[data-hero-canvas]");
  if (!hero || !canvas) return;

  const delta = hero.querySelector<HTMLElement>("[data-hud-delta]");
  const mode = hero.querySelector<HTMLElement>("[data-hud-mode]");
  const clock = hero.querySelector<HTMLElement>("[data-hud-clock]");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let surface: LoadSurface | null = null;
  let progress = 0;
  let queued = false;
  let lastDelta = "";
  let lastMode = "";
  let lastClock = "";

  const setText = (el: HTMLElement | null, value: string, prev: string) => {
    if (el && value !== prev) el.textContent = value;
    return value;
  };

  const renderHud = (p: number) => {
    lastDelta = setText(delta, `−${(p * MAX_SAVING).toFixed(1)}%`, lastDelta);
    const m = p < 0.08 ? "Baseline" : p > 0.92 ? "Optimised" : "Optimising…";
    lastMode = setText(mode, m, lastMode);
  };

  const onFrame = ({ progress: p, scan }: FrameInfo) => {
    renderHud(p);
    const hours = scan * 7 * 24;
    const day = DAYS[Math.floor(hours / 24) % 7];
    const hh = String(Math.floor(hours % 24)).padStart(2, "0");
    lastClock = setText(clock, `${day} ${hh}:00`, lastClock);
  };

  const measure = () => {
    queued = false;
    const rect = hero.getBoundingClientRect();
    const range = rect.height - window.innerHeight;
    // Finish the morph a little before the hero scrolls away.
    progress = range > 0 ? clamp01(-rect.top / (range * 0.8)) : 0;
    hero.style.setProperty("--p", progress.toFixed(4));
    if (surface) surface.setProgress(progress);
    else renderHud(progress);
  };

  const onScroll = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(measure);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  measure();

  if (!webglAvailable()) {
    hero.dataset.static = "";
    return;
  }

  // Load three.js after first paint so the headline (the LCP element) is never blocked.
  const boot = async () => {
    const { createLoadSurface } = await import("./load-surface");
    surface = createLoadSurface(canvas, { animate: !reduceMotion, onFrame });
    surface.setProgress(progress);
    hero.dataset.ready = "";
  };
  const schedule = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 120));
  schedule(() => void boot().catch(() => (hero.dataset.static = "")));
}
