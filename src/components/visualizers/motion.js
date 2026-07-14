// Shared animation constants and helpers for the visualizers.
// Kept separate from shared.jsx so that file only exports components
// (a requirement for React Fast Refresh to work).

// Springs follow the "bounce: 0" rule – motion without wobble.
/** @type {import("framer-motion").Transition} */
export const SPRING = { type: "spring", duration: 0.3, bounce: 0 };

// Pointer chip hues keyed by common label names.
const PTR_HUE_MAP = {
  L: "blue",
  R: "violet",
  i: "orange",
  j: "violet",
  k: "emerald",
  lo: "blue",
  hi: "rose",
  mid: "amber",
  slow: "blue",
  fast: "orange",
  prev: "neutral",
  curr: "amber",
  next: "violet",
};
const FALLBACK_HUES = ["blue", "orange", "violet", "emerald"];

// Pointer chips share the translucent badge language of the rest of the UI:
// tinted dark background, bright text, solid stem.
export function ptrColor(label, i = 0) {
  const hue = PTR_HUE_MAP[label] ?? FALLBACK_HUES[i % FALLBACK_HUES.length];
  return {
    bg: `color-mix(in srgb, var(--color-${hue}-500) 25%, var(--color-neutral-950))`,
    text: `var(--color-${hue}-300)`,
    arrow: `var(--color-${hue}-400)`,
  };
}
