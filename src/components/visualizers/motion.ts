// Kept out of shared.tsx so that file only exports components (React Fast
// Refresh).
//
// Two motions only: SPRING for anything that moves or resizes, and a 150ms
// ease-out fade for things that appear and leave (exits never wait on a spring).

import type { Transition } from "framer-motion";

export const SPRING: Transition = { type: "spring", duration: 0.3, bounce: 0 };

export const EXIT: Transition = { duration: 0.15, ease: [0.23, 1, 0.32, 1] };
