import type { Graph } from "../../types";
import { lookup } from "../../lib/get";

// Shared graph for BFS/DFS animations.
// 8 nodes, manually arranged positions for the SVG (560×320 viewBox).
export const GRAPH: Graph = {
  nodes: {
    A: { x: 80, y: 160 },
    B: { x: 200, y: 70 },
    C: { x: 200, y: 250 },
    D: { x: 320, y: 40 },
    E: { x: 320, y: 160 },
    F: { x: 320, y: 280 },
    G: { x: 460, y: 100 },
    H: { x: 460, y: 230 },
  },
  edges: [
    ["A", "B"],
    ["A", "C"],
    ["B", "D"],
    ["B", "E"],
    ["C", "E"],
    ["C", "F"],
    ["D", "G"],
    ["E", "G"],
    ["E", "H"],
    ["F", "H"],
    ["G", "H"],
  ],
};

export function adjacency() {
  const adj: Record<string, string[]> = {};
  for (const id of Object.keys(GRAPH.nodes)) adj[id] = [];
  for (const [a, b] of GRAPH.edges) {
    lookup(adj, a).push(b);
    lookup(adj, b).push(a);
  }
  for (const list of Object.values(adj)) list.sort();
  return adj;
}
