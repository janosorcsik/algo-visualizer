import { m } from "framer-motion";
import { SPRING } from "./motion.js";
import { cn } from "../../lib/cn.js";
import { SORT_STATE, STATE } from "./states.js";
import { Indices, Pointers } from "./shared.jsx";
import { CELL, GAP } from "./grid.js";

// step = {
//   items: [{ id, value }],          // id: stable key so swaps can animate
//   states: { index: 'compare'|'swap'|'pivot'|'done'|'active' },
//   pointers: { label: index },      // optional
//   message,
// }

const MAX_H = 152;
const MIN_H = 28;

export default function SortViz({ step }) {
  const { items = [], states = {}, pointers = {} } = step;
  const max = Math.max(...items.map((it) => it.value), 1);
  const width = items.length * (CELL + GAP) - GAP;
  const hasPointers = Object.values(pointers).some((i) => i != null);

  return (
    <div className="flex flex-col items-center" style={{ width }}>
      {hasPointers && (
        <Pointers
          pointers={pointers}
          width={width}
          x={(i) => i * (CELL + GAP) + CELL / 2}
        />
      )}

      <div className="flex items-end" style={{ gap: GAP, height: MAX_H }}>
        {items.map((it, i) => (
          <m.div
            key={it.id}
            layout
            transition={SPRING}
            className={cn(
              "flex w-11 items-start justify-center rounded-md pt-2 text-xs tabular-nums transition-colors duration-200",
              SORT_STATE[states[i]] ?? STATE.default,
            )}
            style={{ height: MIN_H + (it.value / max) * (MAX_H - MIN_H) }}
          >
            {it.value}
          </m.div>
        ))}
      </div>

      <div className="mt-2">
        <Indices n={items.length} />
      </div>
    </div>
  );
}
