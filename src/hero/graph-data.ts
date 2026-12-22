/**
 * The hero graph as plain data, shared by the HUD (loaded eagerly) and the
 * WebGL scene (loaded lazily with three.js). No three.js imports here.
 *
 * Teams never talk to each other directly: every link goes through a system
 * (CRM, ERP, PLM), and systems integrate with each other.
 *
 * Systems start as a row above the teams, cut off from them; as the hero
 * scrolls they come down into the middle of the wheel, then the links connect.
 */

export type NodeKind = "team" | "system";

export interface GraphNode {
  name: string;
  kind: NodeKind;
  /** Final position. */
  at: [number, number, number];
  /** Where a system waits before it comes down into place (teams never move). */
  start?: [number, number, number];
}

/** A team on the outer wheel, facing the viewer. */
const wheel = (deg: number, z: number): [number, number, number] => {
  const a = (deg * Math.PI) / 180;
  return [Math.cos(a) * 1.75, Math.sin(a) * 1.12, z];
};

export const NODES: readonly GraphNode[] = [
  { name: "Sales", kind: "team", at: wheel(165, 0.2) },
  { name: "Engineering", kind: "team", at: wheel(102, -0.15) },
  { name: "Operations", kind: "team", at: wheel(28, 0.15) },
  { name: "Logistics", kind: "team", at: wheel(328, -0.2) },
  { name: "Procurement", kind: "team", at: wheel(266, 0.25) },
  { name: "Support", kind: "team", at: wheel(206, -0.1) },
  { name: "CRM", kind: "system", at: [-0.74, 0.16, 0.1], start: [-1.3, 1.72, 0] },
  { name: "PLM", kind: "system", at: [0.64, 0.4, -0.05], start: [1.35, 1.72, 0] },
  { name: "ERP", kind: "system", at: [0.12, -0.44, 0.12], start: [0.5, 1.8, 0] },
];

const byName = (name: string) => {
  const i = NODES.findIndex((n) => n.name === name);
  if (i < 0) throw new Error(`Unknown node ${name}`);
  return i;
};

/** Links, in the order they connect as the hero scrolls. */
export const EDGES: readonly [number, number][] = (
  [
    ["Sales", "CRM"],
    ["Engineering", "CRM"], // bids & tenders: sales and engineering meet in the CRM
    ["Support", "CRM"],
    ["CRM", "ERP"],
    ["Sales", "ERP"],
    ["Operations", "ERP"],
    ["Logistics", "ERP"],
    ["Procurement", "ERP"],
    ["Engineering", "PLM"],
    ["Operations", "PLM"],
    ["ERP", "PLM"],
    ["Support", "ERP"],
  ] as const
).map(([a, b]) => [byName(a), byName(b)] as [number, number]);

export const EDGE_COUNT = EDGES.length;
export const EDGE_START = 0.24;
export const EDGE_STEP = 0.054;
export const EDGE_RAMP = 0.07;

/** Progress at which link i is fully connected. */
export const edgeOnAt = (i: number) => EDGE_START + i * EDGE_STEP + EDGE_RAMP;

/** Smootherstep: zero speed and zero acceleration at both ends, so a descent never snaps. */
const glide = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (6 * x - 15) + 10);
};

/**
 * How far system i has come down into place at a given progress, 0–1 (teams: always 1).
 * Each descent spans 0.22 of the scroll (CRM 0.02–0.24, PLM 0.05–0.27, ERP 0.08–0.30): on a phone the
 * systems then move at about the speed of the finger instead of dropping twice as fast. Each one has
 * landed before its first link starts.
 */
export const ARRIVAL_START = 0.02;
export const ARRIVAL_STAGGER = 0.03;
export const ARRIVAL_SPAN = 0.22;
export const arrivalAt = (i: number, p: number) => {
  if (!NODES[i].start) return 1;
  const order = NODES.slice(0, i).filter((n) => n.start).length;
  return glide((p - ARRIVAL_START - order * ARRIVAL_STAGGER) / ARRIVAL_SPAN);
};

/** Position of node i at a given progress. */
export const nodeAt = (i: number, p: number): [number, number, number] => {
  const { at, start } = NODES[i];
  if (!start) return at;
  const t = arrivalAt(i, p);
  return [0, 1, 2].map((k) => start[k] + (at[k] - start[k]) * t) as [number, number, number];
};

/** Share of people (team points) who are AI-literate at a given progress, 0–1. */
export const literacyAt = (p: number) => Math.min(1, Math.max(0, (p - 0.05) / 0.8));
