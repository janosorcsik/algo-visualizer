import { lookup } from "../../lib/get";
// Chooses where each node's sublabel goes (below by default) so it doesn't sit
// on an edge, an edge weight, another node, or outside the drawing. The choice
// is made once per topic, over every step, so labels never jump while playing.

import type { Edge, Graph, GraphNode, GraphStep, Value } from "../../types";

type Box = [x1: number, y1: number, x2: number, y2: number];

// Rough text-sm glyph widths: punctuation is about half as wide as the rest.
const NARROW = /[\s.,:;'|()[\]{}]/;
const textWidth = (text: string) =>
  [...text].reduce((w, ch) => w + (NARROW.test(ch) ? 4 : 8), 0);
// In order of preference. "below-right"/"below-left" sit beside an edge that
// leaves the node straight down.
const SIDES = [
  "below",
  "above",
  "below-right",
  "below-left",
  "right",
  "left",
] as const;
export type Side = (typeof SIDES)[number];

function box(n: GraphNode, R: number, w: number, side: Side): Box {
  const top = n.y + R + 3;
  if (side === "below") return [n.x - w / 2, top, n.x + w / 2, top + 17];
  if (side === "above")
    return [n.x - w / 2, n.y - R - 20, n.x + w / 2, n.y - R - 3];
  if (side === "right") return [n.x + R + 4, n.y - 9, n.x + R + 6 + w, n.y + 9];
  if (side === "left") return [n.x - R - 6 - w, n.y - 9, n.x - R - 4, n.y + 9];
  if (side === "below-right") return [n.x + 5, top, n.x + 7 + w, top + 17];
  return [n.x - 7 - w, top, n.x - 5, top + 17];
}

function boxesOverlap(a: Box, b: Box) {
  return a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
}

// Liang–Barsky: does the segment pass through the box?
function segmentHitsBox(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  b: Box,
) {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const clips: [p: number, q: number][] = [
    [-dx, x1 - b[0]],
    [dx, b[2] - x1],
    [-dy, y1 - b[1]],
    [dy, b[3] - y1],
  ];
  for (const [p, q] of clips) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
  }
  return true;
}

function circleHitsBox(c: GraphNode, r: number, b: Box) {
  const dx = c.x - Math.max(b[0], Math.min(c.x, b[2]));
  const dy = c.y - Math.max(b[1], Math.min(c.y, b[3]));
  return dx * dx + dy * dy < r * r;
}

export function placeSublabels(
  graph: Graph,
  steps: readonly Pick<GraphStep, "nodeLabels" | "edges">[],
  R: number,
) {
  const width = graph.width ?? 560;
  const height = graph.height ?? 320;

  // Widest label each node ever shows, and every edge that is ever drawn.
  const widths: Record<string, number> = {};
  const edges = new Map<string, Edge>();
  const see = (id: string, text: Value | undefined) => {
    if (text === undefined || text === "") return;
    widths[id] = Math.max(widths[id] ?? 0, textWidth(String(text)));
  };
  const addEdges = (list: readonly Edge[]) => {
    for (const e of list) edges.set(`${e[0]}-${e[1]}`, e);
  };
  for (const [id, n] of Object.entries(graph.nodes)) see(id, n.sub);
  addEdges(graph.edges);
  for (const s of steps) {
    for (const [id, text] of Object.entries(s.nodeLabels ?? {})) see(id, text);
    if (s.edges) addEdges(s.edges);
  }

  const segments: [number, number, number, number][] = [];
  const taken: Box[] = []; // edge-weight boxes, then the labels placed so far
  for (const [a, b, w] of edges.values()) {
    const na = lookup(graph.nodes, a);
    const nb = lookup(graph.nodes, b);
    segments.push([na.x, na.y, nb.x, nb.y]);
    if (w != null) {
      const mx = (na.x + nb.x) / 2;
      const my = (na.y + nb.y) / 2;
      taken.push([mx - 13, my - 11, mx + 13, my + 11]);
    }
  }

  const sides: Record<string, Side> = {};
  for (const [id, n] of Object.entries(graph.nodes)) {
    if (!widths[id]) continue;
    const w = widths[id] + 4;
    let best: Side = SIDES[0];
    let bestScore = Infinity;
    for (const side of SIDES) {
      const b = box(n, R, w, side);
      let score = 0;
      if (b[0] < 0 || b[1] < 0 || b[2] > width || b[3] > height) score += 3;
      for (const [x1, y1, x2, y2] of segments)
        if (segmentHitsBox(x1, y1, x2, y2, b)) score += 1;
      for (const [other, o] of Object.entries(graph.nodes))
        if (other !== id && circleHitsBox(o, R + 2, b)) score += 2;
      for (const t of taken) if (boxesOverlap(t, b)) score += 2;
      if (score < bestScore) {
        best = side;
        bestScore = score;
      }
      if (score === 0) break;
    }
    sides[id] = best;
    taken.push(box(n, R, w, best));
  }
  return sides;
}

// SVG <text> attributes for a sublabel on the given side of node n.
export function sublabelAttrs(
  n: GraphNode,
  R: number,
  side: Side | undefined,
): { x: number; y: number; textAnchor: "start" | "middle" | "end" } {
  const below = n.y + R + 16;
  if (side === "above") return { x: n.x, y: n.y - R - 7, textAnchor: "middle" };
  if (side === "right")
    return { x: n.x + R + 6, y: n.y + 5, textAnchor: "start" };
  if (side === "left") return { x: n.x - R - 6, y: n.y + 5, textAnchor: "end" };
  if (side === "below-right")
    return { x: n.x + 7, y: below, textAnchor: "start" };
  if (side === "below-left") return { x: n.x - 7, y: below, textAnchor: "end" };
  return { x: n.x, y: below, textAnchor: "middle" };
}
