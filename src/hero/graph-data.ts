/**
 * The hero graph as plain data, shared by the HUD (loaded eagerly) and the
 * WebGL scene (loaded lazily with three.js). No three.js imports here.
 *
 * Teams never talk to each other directly: every link goes through a system
 * (CRM, ERP, PLM), and systems integrate with each other.
 */

export type NodeKind = "team" | "system";

export interface GraphNode {
  name: string;
  kind: NodeKind;
  at: [number, number, number];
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
  { name: "CRM", kind: "system", at: [-0.74, 0.16, 0.1] },
  { name: "PLM", kind: "system", at: [0.64, 0.4, -0.05] },
  { name: "ERP", kind: "system", at: [0.12, -0.44, 0.12] },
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
export const EDGE_START = 0.08;
export const EDGE_STEP = 0.065;
export const EDGE_RAMP = 0.07;

/** Progress at which link i is fully connected. */
export const edgeOnAt = (i: number) => EDGE_START + i * EDGE_STEP + EDGE_RAMP;

/** Share of people (team points) who are AI-literate at a given progress, 0–1. */
export const literacyAt = (p: number) => Math.min(1, Math.max(0, (p - 0.05) / 0.8));
