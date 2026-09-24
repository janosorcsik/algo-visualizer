// Shared animation constants and helpers for the visualizers.
// Kept separate from shared.jsx so that file only exports components
// (a requirement for React Fast Refresh to work).

// Springs follow the "bounce: 0" rule – motion without wobble.
/** @type {import("framer-motion").Transition} */
export const SPRING = { type: "spring", duration: 0.3, bounce: 0 };
