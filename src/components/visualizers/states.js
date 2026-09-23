// State → style maps for every visualizer. Kept in one plain module so the
// components files only export components (React Fast Refresh) and tests can
// check that topics only emit states their visualizer knows how to draw.

export const ARRAY_STATE = {
  current: "bg-amber-400/15 text-amber-300 inset-ring-2 inset-ring-amber-400",
  found:
    "bg-emerald-600/20 text-emerald-300 inset-ring-2 inset-ring-emerald-500",
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/50",
  bad: "bg-rose-500/15 text-rose-300 inset-ring-2 inset-ring-rose-500",
  discarded: "opacity-40 bg-white/5 text-neutral-500",
  active: "bg-violet-600/20 text-violet-300 inset-ring-2 inset-ring-violet-500",
};

export const BUCKET_ITEM_STATE = {
  active: "bg-amber-400/15 text-amber-300 inset-ring-2 inset-ring-amber-400",
  compare: "bg-blue-600/20 text-blue-300 inset-ring-2 inset-ring-blue-500/60",
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/50",
};

export const GRAPH_NODE_FILL = {
  current: "var(--color-amber-400)",
  frontier:
    "color-mix(in srgb, var(--color-violet-500) 30%, var(--color-neutral-950))",
  visited:
    "color-mix(in srgb, var(--color-blue-500) 30%, var(--color-neutral-950))",
  done: "color-mix(in srgb, var(--color-emerald-500) 30%, var(--color-neutral-950))",
  bad: "color-mix(in srgb, var(--color-rose-500) 32%, var(--color-neutral-950))",
};

export const GRAPH_EDGE_STROKE = {
  active: "var(--color-amber-400)",
  used: "var(--color-blue-500)",
  done: "var(--color-emerald-500)",
  bad: "var(--color-rose-500)",
};

export const HASH_CHIP_STATE = {
  active: "bg-blue-600/20 text-blue-300 inset-ring-2 inset-ring-blue-500",
  current: "bg-amber-400/15 text-amber-300 inset-ring-2 inset-ring-amber-400",
  bad: "bg-rose-500/15 text-rose-300 inset-ring-2 inset-ring-rose-500",
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/50",
};

export const INTERVAL_BAR_STATE = {
  current: "bg-amber-400/20 text-amber-300 inset-ring-2 inset-ring-amber-400",
  merged: "bg-violet-600/20 text-violet-300 inset-ring-2 inset-ring-violet-500",
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/50",
  bad: "bg-rose-500/15 text-rose-300 inset-ring-2 inset-ring-rose-500",
  default: "bg-white/5 text-neutral-300 inset-ring inset-ring-white/10",
};

export const LIST_NODE_STATE = {
  done: "bg-emerald-600/15 text-emerald-300 inset-ring-2 inset-ring-emerald-500/60",
  curr: "bg-amber-400/15 text-amber-300 inset-ring-2 inset-ring-amber-400",
  found: "bg-violet-600/20 text-violet-300 inset-ring-2 inset-ring-violet-500",
};

export const MATRIX_STATE = {
  visited: "bg-blue-600/20 text-blue-300 inset-ring inset-ring-blue-500/45",
  frontier:
    "bg-violet-600/20 text-violet-300 inset-ring-2 inset-ring-violet-500",
  current: "bg-amber-400/20 text-amber-300 inset-ring-2 inset-ring-amber-400",
  path: "bg-emerald-600/30 text-emerald-300 inset-ring-2 inset-ring-emerald-500",
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/40",
  bad: "bg-rose-500/15 text-rose-300 inset-ring-2 inset-ring-rose-500",
};

export const REGISTER_STATE = {
  current: "bg-amber-400/10 inset-ring-2 inset-ring-amber-400",
  active: "bg-blue-600/15 inset-ring-2 inset-ring-blue-500/60",
  found: "bg-emerald-600/15 inset-ring-2 inset-ring-emerald-500",
  done: "bg-emerald-600/10 inset-ring inset-ring-emerald-500/50",
  discarded: "bg-white/5 opacity-40 inset-ring inset-ring-white/10",
};

export const BIT_STATE = {
  current: "bg-amber-400/15 text-amber-300 inset-ring-2 inset-ring-amber-400",
  found:
    "bg-emerald-600/25 text-emerald-200 inset-ring-2 inset-ring-emerald-500",
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/50",
  discarded:
    "bg-white/5 text-neutral-600 opacity-50 inset-ring inset-ring-white/10",
};

export const SORT_STATE = {
  compare: "bg-amber-400/15 inset-ring-2 inset-ring-amber-400",
  swap: "bg-rose-500/15 inset-ring-2 inset-ring-rose-500",
  pivot: "bg-violet-600/20 inset-ring-2 inset-ring-violet-500",
  done: "bg-emerald-600/15 inset-ring inset-ring-emerald-500/50",
  active: "bg-blue-600/20 inset-ring-2 inset-ring-blue-500",
};

export const STACK_INPUT_STATE = {
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/50",
  current: "bg-amber-400/15 text-amber-300 inset-ring-2 inset-ring-amber-400",
  bad: "bg-rose-500/15 text-rose-300 inset-ring-2 inset-ring-rose-500",
};
