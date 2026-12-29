// Shared animation constants and helpers for the visualizers.
// Kept separate from shared.jsx so that file only exports components
// (a requirement for React Fast Refresh to work).
//
// Two motions only: SPRING for anything that moves or resizes, and a 150ms
// ease-out fade for things that appear and leave (exits never wait on a spring).

// Springs follow the "bounce: 0" rule – motion without wobble.
/** @type {import("framer-motion").Transition} */
export const SPRING = { type: "spring", duration: 0.3, bounce: 0 };

/** @type {import("framer-motion").Transition} */
export const EXIT = { duration: 0.15, ease: [0.23, 1, 0.32, 1] };
