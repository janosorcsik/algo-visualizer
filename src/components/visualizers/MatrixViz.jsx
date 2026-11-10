import { m } from "framer-motion";
import { SPRING } from "./motion.js";
import { Legend } from "./shared.jsx";
import { cn } from "../../lib/cn.js";
import { MATRIX_STATE as STATE_CLS } from "./states.js";

// Binary mode (0 = water, 1 = land) – flood fill style topics.
const BINARY_BASE = {
  0: "text-foreground-subtle inset-ring inset-ring-ink/5",
  1: "bg-tone-800 text-tone-300",
};

export default function MatrixViz({ step, topic }) {
  const { grid, cellState = {} } = step;
  const valuesMode = topic?.matrixMode === "values";

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-col gap-1">
        {grid.map((row, r) => (
          <div key={r} className="flex gap-1">
            {row.map((v, c) => {
              const st = cellState[`${r},${c}`];
              const base = valuesMode
                ? "bg-fill text-tone-300 inset-ring inset-ring-separator"
                : (BINARY_BASE[v] ?? "bg-fill text-foreground-subtle");
              const isCurrent = st?.includes("current");
              return (
                <m.div
                  key={c}
                  className={cn(
                    "flex size-10.5 items-center justify-center rounded-md text-xs tabular-nums transition-colors duration-200",
                    st ? (STATE_CLS[st] ?? base) : base,
                  )}
                  initial={false}
                  animate={{
                    transform: isCurrent ? "scale(1.08)" : "scale(1)",
                  }}
                  transition={SPRING}
                >
                  {valuesMode
                    ? v === null || v === undefined
                      ? ""
                      : v
                    : v === 1
                      ? "▲"
                      : "~"}
                </m.div>
              );
            })}
          </div>
        ))}
      </div>

      {!valuesMode && (
        <Legend
          items={[
            { label: "water", className: BINARY_BASE[0] },
            { label: "land", className: BINARY_BASE[1] },
            { label: "current", className: STATE_CLS.current },
            { label: "frontier", className: STATE_CLS.frontier },
            { label: "visited", className: STATE_CLS.visited },
          ]}
        />
      )}
    </div>
  );
}
