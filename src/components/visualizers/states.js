// State → style maps for every visualizer. Kept in one plain module so the
// components files only export components (React Fast Refresh) and tests can
// check that topics only emit states their visualizer knows how to draw.
//
// Three hues carry meaning: amber = the element being looked at, emerald =
// finished / found, rose = rejected / conflict. Everything else is neutral.

const DEFAULT = "bg-ink/5 text-tone-300 inset-ring inset-ring-separator";
const MARKED = "bg-ink/15 text-tone-100 inset-ring inset-ring-ink/30";
const QUEUED = "bg-ink/5 text-tone-100 inset-ring-2 inset-ring-ink/50";
const CURRENT =
  "bg-amber-500/10 text-warning-text inset-ring-2 inset-ring-warning/70";
const DONE =
  "bg-emerald-500/10 text-success-text inset-ring inset-ring-success/40";
const FOUND =
  "bg-emerald-500/15 text-success-text inset-ring-2 inset-ring-success/70";
const BAD = "bg-rose-500/10 text-danger-text inset-ring-2 inset-ring-danger/70";
const DISCARDED = "opacity-40 bg-ink/5 text-tone-500";

export const ARRAY_STATE = {
  current: CURRENT,
  found: FOUND,
  done: DONE,
  bad: BAD,
  discarded: DISCARDED,
  active: MARKED,
};

export const BUCKET_ITEM_STATE = {
  active: CURRENT,
  compare: MARKED,
  done: DONE,
};

export const GRAPH_NODE_FILL = {
  current: "var(--color-amber-400)",
  frontier: "var(--color-tone-900)",
  visited: "var(--color-tone-700)",
  done: "color-mix(in srgb, var(--color-emerald-500) 25%, var(--color-background))",
  bad: "color-mix(in srgb, var(--color-rose-500) 25%, var(--color-background))",
};

export const GRAPH_NODE_STROKE = {
  current: "var(--color-amber-400)",
  frontier: "var(--color-tone-300)",
  visited: "var(--color-tone-500)",
  done: "var(--color-emerald-400)",
  bad: "var(--color-rose-400)",
};

export const GRAPH_EDGE_STROKE = {
  active: "var(--color-amber-400)",
  used: "var(--color-tone-300)",
  done: "var(--color-emerald-400)",
  bad: "var(--color-rose-400)",
};

export const HASH_CHIP_STATE = {
  active: MARKED,
  current: CURRENT,
  bad: BAD,
  done: DONE,
};

export const INTERVAL_BAR_STATE = {
  current: CURRENT,
  merged: MARKED,
  done: DONE,
  bad: BAD,
  default: DEFAULT,
};

export const LIST_NODE_STATE = {
  done: DONE,
  curr: CURRENT,
  found: FOUND,
};

export const MATRIX_STATE = {
  visited: MARKED,
  frontier: QUEUED,
  current: CURRENT,
  path: FOUND,
  done: DONE,
  bad: BAD,
};

export const REGISTER_STATE = {
  current: "bg-amber-500/10 inset-ring-2 inset-ring-warning/70",
  active: "bg-ink/15 inset-ring inset-ring-ink/30",
  found: "bg-emerald-500/15 inset-ring-2 inset-ring-success/70",
  done: "bg-emerald-500/10 inset-ring inset-ring-success/40",
  discarded: "bg-ink/5 opacity-40 inset-ring inset-ring-separator",
};

export const BIT_STATE = {
  current: CURRENT,
  found: FOUND,
  done: DONE,
  discarded: DISCARDED,
};

export const SORT_STATE = {
  compare: "bg-amber-500/10 inset-ring-2 inset-ring-warning/70",
  swap: "bg-rose-500/10 inset-ring-2 inset-ring-danger/70",
  pivot: "bg-ink/15 inset-ring inset-ring-ink/30",
  done: "bg-emerald-500/10 inset-ring inset-ring-success/40",
  active: "bg-ink/5 inset-ring-2 inset-ring-ink/50",
};

export const STACK_INPUT_STATE = {
  done: DONE,
  current: CURRENT,
  bad: BAD,
};
