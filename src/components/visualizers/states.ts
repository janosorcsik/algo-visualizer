// State → style maps for every visualizer. Kept in one plain module so the
// components files only export components (React Fast Refresh) and tests can
// check that topics only emit states their visualizer knows how to draw.
//
// Nine looks, shared by every visualizer. Three hues carry meaning – warning
// (orange) = the element being looked at, success (green) = finished / found,
// danger (red) = rejected / conflict – and a 2px ring always means "here".
// The neutral looks differ by form, not by a few percent of alpha: resting
// cells are outlined, "seen" cells are solid gray, "waiting" cells are dashed.

export const STATE = {
  default: "bg-fill text-foreground-secondary inset-ring inset-ring-separator",
  marked: "bg-foreground/30 text-foreground",
  queued:
    "bg-fill text-foreground outline-2 -outline-offset-2 outline-foreground-secondary outline-dashed",
  current: "bg-warning/10 text-warning inset-ring-2 inset-ring-warning/70",
  // Two elements trading places: the "now" color at full strength.
  moving: "bg-warning text-background",
  done: "bg-success/10 text-success inset-ring inset-ring-success/40",
  found: "bg-success/15 text-success inset-ring-2 inset-ring-success/70",
  bad: "bg-danger/10 text-danger inset-ring-2 inset-ring-danger/70",
  discarded: "bg-fill text-foreground-subtle opacity-40",
};

// Legend entries for the looks above, so every visualizer explains its colors
// the same way.
export type Look = keyof typeof STATE;

export const legend = (pairs: [label: string, look: Look][]) =>
  pairs.map(([label, look]) => ({ label, className: STATE[look] }));

const { marked, queued, current, done, found, bad, discarded } = STATE;

export const ARRAY_STATE = {
  current,
  found,
  done,
  bad,
  discarded,
  active: marked,
};

export const BUCKET_ITEM_STATE = { active: current, compare: marked, done };

export const HASH_CHIP_STATE = { active: marked, current, bad, done };

export const INTERVAL_BAR_STATE = {
  current,
  merged: marked,
  done,
  bad,
  default: STATE.default,
};

export const LIST_NODE_STATE = { done, curr: current, found };

export const MATRIX_STATE = {
  visited: marked,
  frontier: queued,
  current,
  path: found,
  done,
  bad,
};

export const REGISTER_STATE = {
  current,
  active: marked,
  found,
  done,
  discarded,
};

export const BIT_STATE = { current, found, done, discarded };

export const SORT_STATE = {
  compare: current,
  swap: STATE.moving,
  pivot: marked,
  done,
  active: queued,
};

export const STACK_INPUT_STATE = { done, current, bad };

// SVG paints for the graph, same meanings as above.
const tint = (v: string) => `color-mix(in srgb, var(${v}) 25%, var(--bg))`;

export const GRAPH_NODE_FILL = {
  current: "var(--warning)",
  frontier: "var(--fill-opaque)",
  visited: "color-mix(in srgb, var(--label) 30%, var(--bg))",
  done: tint("--success"),
  bad: tint("--danger"),
};

export const GRAPH_NODE_STROKE = {
  current: "var(--warning)",
  frontier: "var(--label-secondary)",
  visited: "var(--label-tertiary)",
  done: "var(--success)",
  bad: "var(--danger)",
};

export const GRAPH_EDGE_STROKE = {
  active: "var(--warning)",
  used: "var(--label-secondary)",
  done: "var(--success)",
  bad: "var(--danger)",
};

export type ArrayState = keyof typeof ARRAY_STATE;
export type BucketItemState = keyof typeof BUCKET_ITEM_STATE;
export type HashChipState = keyof typeof HASH_CHIP_STATE;
export type IntervalBarState = keyof typeof INTERVAL_BAR_STATE;
export type ListNodeState = keyof typeof LIST_NODE_STATE;
export type MatrixState = keyof typeof MATRIX_STATE;
export type RegisterState = keyof typeof REGISTER_STATE;
export type BitState = keyof typeof BIT_STATE;
export type SortState = keyof typeof SORT_STATE;
export type StackInputState = keyof typeof STACK_INPUT_STATE;
// "hidden" fades a node (and its edges) out instead of coloring it.
export type GraphNodeState = keyof typeof GRAPH_NODE_FILL | "hidden";
export type GraphEdgeState = keyof typeof GRAPH_EDGE_STROKE;

/** The classes for a step's state, or undefined when the step sets none. */
export function styleFor<K extends string>(
  map: Record<K, string>,
  state: K | undefined,
): string | undefined {
  return state === undefined ? undefined : map[state];
}
