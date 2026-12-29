import { cn } from "../../lib/cn.js";
import { STATE } from "./states.js";

// Every visualizer is built from these parts, on one grid:
// a cell is 44px (36px when dense), cells sit 8px apart, a label sits 8px
// above what it names, and separate groups sit 24px apart.
export const CELL = 44;
export const DENSE = 36;
export const GAP = 8;

export function cellClass(state, { dense = false } = {}) {
  return cn(
    "flex shrink-0 items-center justify-center tabular-nums transition-colors duration-200",
    dense ? "size-9 rounded-sm text-xs" : "size-11 rounded-md text-sm",
    state ?? STATE.default,
  );
}

// Pointer labels that share an index are grouped so they don't overlap.
export function pointersByIndex(pointers = {}) {
  const byIndex = {};
  for (const [label, idx] of Object.entries(pointers)) {
    if (idx == null || idx < 0) continue;
    (byIndex[idx] ??= []).push(label);
  }
  return byIndex;
}

// Stable keys even when values repeat: "7", "7#2", "7#3", …
export function keysOf(list) {
  const seen = {};
  return list.map((v) => {
    const n = (seen[v] = (seen[v] ?? 0) + 1);
    return n > 1 ? `${v}#${n}` : String(v);
  });
}
