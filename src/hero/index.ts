import type { FrameInfo, OrgGraph } from "./org-graph";

// Kept in sync with org-graph.ts without importing it (that module pulls in three.js).
const NODES = ["Sales", "Engineering", "Operations", "ERP", "CRM", "People"];
const EDGE_COUNT = 10;
const edgeOnAt = (i: number) => 0.08 + i * 0.075 + 0.07;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Wires the hero: scroll progress → CSS (--p), HUD readouts, node labels and the WebGL graph. */
export function initHero(): void {
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  const canvas = document.querySelector<HTMLCanvasElement>("[data-hero-canvas]");
  if (!hero || !canvas) return;

  const count = hero.querySelector<HTMLElement>("[data-hud-count]");
  const mode = hero.querySelector<HTMLElement>("[data-hud-mode]");
  const labelLayer = hero.querySelector<HTMLElement>("[data-hero-labels]");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const labelEls = NODES.map((name) => {
    const el = document.createElement("span");
    el.className = "node-label";
    el.textContent = name;
    labelLayer?.append(el);
    return el;
  });

  let graph: OrgGraph | null = null;
  let progress = 0;
  let queued = false;
  let lastCount = "";
  let lastMode = "";

  const renderHud = (p: number) => {
    let connected = 0;
    for (let i = 0; i < EDGE_COUNT; i++) if (p >= edgeOnAt(i)) connected++;
    const c = `${connected}/${EDGE_COUNT}`;
    if (count && c !== lastCount) count.textContent = lastCount = c;
    const m = connected === 0 ? "Siloed" : connected === EDGE_COUNT ? "Connected" : "Connecting…";
    if (mode && m !== lastMode) mode.textContent = lastMode = m;
  };

  const onFrame = ({ progress: p, labels }: FrameInfo) => {
    renderHud(p);
    labels.forEach((l, i) => {
      const el = labelEls[i];
      el.style.translate = `${l.x.toFixed(1)}px ${l.y.toFixed(1)}px`;
      el.hidden = !l.visible;
    });
  };

  const measure = () => {
    queued = false;
    const rect = hero.getBoundingClientRect();
    const range = rect.height - window.innerHeight;
    progress = range > 0 ? clamp01(-rect.top / (range * 0.8)) : 0;
    hero.style.setProperty("--p", progress.toFixed(4));
    if (graph) graph.setProgress(progress);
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
    const { createOrgGraph } = await import("./org-graph");
    graph = createOrgGraph(canvas, { animate: !reduceMotion, onFrame });
    graph.setProgress(progress);
    hero.dataset.ready = "";
  };
  const schedule = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 120));
  schedule(() => void boot().catch(() => (hero.dataset.static = "")));
}
