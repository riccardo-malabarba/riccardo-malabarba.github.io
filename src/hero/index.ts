import { EDGE_COUNT, NODES, edgeOnAt, literacyAt } from "./graph-data";
import type { FrameInfo, OrgGraph } from "./org-graph";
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

  const count = hero.querySelector<HTMLElement>("[data-hud-count]");
  const mode = hero.querySelector<HTMLElement>("[data-hud-mode]");
  const literacy = hero.querySelector<HTMLElement>("[data-hud-literacy]");
  const labelLayer = hero.querySelector<HTMLElement>("[data-hero-labels]");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    if (count && c !== lastCount) count.textContent = lastCount = c;
    const m = TEXT.modes[connected === 0 ? 0 : connected === EDGE_COUNT ? 2 : 1];
    if (mode && m !== lastMode) mode.textContent = lastMode = m;
    const l = `${Math.round(literacyAt(p) * 100)}%`;
    if (literacy && l !== lastLiteracy) literacy.textContent = lastLiteracy = l;
  };

  const onFrame = ({ progress: p, labels }: FrameInfo) => {
    renderHud(p);
    labels.forEach((l, i) => {
      const el = labelEls[i];
      el.style.translate = `${l.x.toFixed(1)}px ${l.y.toFixed(1)}px`;
      el.hidden = !l.visible;
    });
  };

  /** Wide screens: the canvas area right of the headline and clear of the header and HUD. */
  const freeArea = () => {
    const box = canvas.getBoundingClientRect();
    const range = document.createRange();
    let textRight = 0;
    hero.querySelectorAll(".eyebrow, .hero__title, .hero__lead").forEach((el) => {
      range.selectNodeContents(el);
      textRight = Math.max(textRight, range.getBoundingClientRect().right);
    });
    const header = document.querySelector("[data-header]")?.getBoundingClientRect().height ?? 64;
    const left = textRight + 40 - box.left;
    const top = header + 12;
    const edge = (el: Element | null) => {
      const r = el?.getBoundingClientRect();
      return r && r.width ? r : null;
    };
    const tr = edge(hero.querySelector(".hud--tr"));
    const br = edge(hero.querySelector(".hud--br"));
    const trRight = (tr ? tr.left - 16 : box.right - 16) - box.left;
    // Either stop above the bottom-right readout, or stay left of it: keep whichever leaves more room.
    const candidates = [{ left, top, right: trRight, bottom: (br ? br.top - 12 : box.bottom - 24) - box.top }];
    if (br) candidates.push({ left, top, right: Math.min(trRight, br.left - 16 - box.left), bottom: box.height - 24 });
    const room = (a: { left: number; top: number; right: number; bottom: number }) =>
      Math.min((a.right - a.left) / 4.6, (a.bottom - a.top) / 3.6); // the graph is about 4.6 × 3.6 units
    return candidates.reduce((best, a) => (room(a) > room(best) ? a : best));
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
    graph = createOrgGraph(canvas, { animate: !reduceMotion, onFrame, area: freeArea });
    graph.setProgress(progress);
    hero.dataset.ready = "";
  };
  const schedule = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 120));
  schedule(() => void boot().catch(() => (hero.dataset.static = "")));
}
