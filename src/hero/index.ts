import { EDGE_COUNT, NODES, edgeOnAt, literacyAt } from "./graph-data";
import type { FrameInfo, Layout, OrgGraph, Rect } from "./org-graph";
import { pick } from "../i18n";

const TEXT = pick({
  en: {
    modes: ["Siloed", "Connecting…", "Connected"],
    names: {} as Record<string, string>,
  },
  it: {
    modes: ["A silos", "In connessione…", "Connessa"],
    names: {
      Sales: "Vendite",
      Engineering: "Ingegneria",
      Logistics: "Logistica",
      Procurement: "Acquisti",
      Support: "Assistenza",
    } as Record<string, string>,
  },
  es: {
    modes: ["En silos", "Conectando…", "Conectada"],
    names: {
      Sales: "Ventas",
      Engineering: "Ingeniería",
      Operations: "Operaciones",
      Logistics: "Logística",
      Procurement: "Compras",
      Support: "Soporte",
    } as Record<string, string>,
  },
});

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

  // Each readout exists twice: the corner HUD (wide screens) and the strip under the text (phones).
  const count = [...hero.querySelectorAll<HTMLElement>("[data-hud-count]")];
  const mode = [...hero.querySelectorAll<HTMLElement>("[data-hud-mode]")];
  const literacy = [...hero.querySelectorAll<HTMLElement>("[data-hud-literacy]")];
  const show = (els: HTMLElement[], text: string) => els.forEach((el) => (el.textContent = text));
  const labelLayer = hero.querySelector<HTMLElement>("[data-hero-labels]");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(pointer: coarse)").matches;

  const labelEls = NODES.map(({ name, kind }) => {
    const el = document.createElement("span");
    el.className = `node-label node-label--${kind}`;
    el.textContent = TEXT.names[name] ?? name;
    labelLayer?.append(el);
    return el;
  });

  let graph: OrgGraph | null = null;
  let progress = 0;
  let queued = false;
  let lastCount = "";
  let lastMode = "";
  let lastLiteracy = "";

  const renderHud = (p: number) => {
    let connected = 0;
    for (let i = 0; i < EDGE_COUNT; i++) if (p >= edgeOnAt(i)) connected++;
    const c = `${connected}/${EDGE_COUNT}`;
    if (c !== lastCount) show(count, (lastCount = c));
    const m = TEXT.modes[connected === 0 ? 0 : connected === EDGE_COUNT ? 2 : 1];
    if (m !== lastMode) show(mode, (lastMode = m));
    const l = `${Math.round(literacyAt(p) * 100)}%`;
    if (l !== lastLiteracy) show(literacy, (lastLiteracy = l));
  };

  const onFrame = ({ progress: p, labels }: FrameInfo) => {
    renderHud(p);
    labels.forEach((l, i) => {
      const el = labelEls[i];
      el.style.translate = `${l.x.toFixed(1)}px ${l.y.toFixed(1)}px`;
      el.hidden = !l.visible;
    });
  };

  /** Wide screens: where the graph may go, clear of every line of text and every readout. */
  const layout = (): Layout => {
    const box = canvas.getBoundingClientRect();
    const local = (r: DOMRect, pad: number) => ({
      left: r.left - box.left - pad,
      top: r.top - box.top - pad,
      right: r.right - box.left + pad,
      bottom: r.bottom - box.top + pad,
    });
    const avoid: Rect[] = [];
    let textRight = 0;
    const range = document.createRange();
    hero.querySelectorAll(".eyebrow, .hero__title, .hero__lead, .hero__scroll").forEach((el) => {
      range.selectNodeContents(el);
      for (const r of range.getClientRects()) {
        if (!r.width) continue;
        avoid.push(local(r, 20));
        textRight = Math.max(textRight, r.right - box.left);
      }
    });
    hero.querySelectorAll(".hud").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width) avoid.push(local(r, 14));
    });
    const header = document.querySelector("[data-header]")?.getBoundingClientRect().height ?? 64;
    return {
      bounds: { left: 16, top: header + 8, right: box.width - 16, bottom: box.height - 16 },
      avoid,
      labels: labelEls.map((el) => ({ width: el.offsetWidth || 100, height: el.offsetHeight || 18 })),
      prefer: { x: (textRight + box.width) / 2, y: box.height * 0.45 },
    };
  };

  const measure = () => {
    queued = false;
    const rect = hero.getBoundingClientRect();
    const range = rect.height - window.innerHeight;
    // Touch screens: the first swipe slides the browser's address bar away, which moves the whole page up.
    // Hold the scene still until it is gone (~56 px in Chrome on Android), so nothing changes while the page
    // moves, and the new window height lands while progress is still 0.
    const hold = touch ? Math.min(72, range * 0.1) : 0;
    progress = range > 0 ? clamp01((-rect.top - hold) / (range * 0.8 - hold)) : 0;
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
    graph = createOrgGraph(canvas, { animate: !reduceMotion, onFrame, layout });
    graph.setProgress(progress);
    hero.dataset.ready = "";
  };
  const schedule = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 120));
  schedule(() => void boot().catch(() => (hero.dataset.static = "")));
}
