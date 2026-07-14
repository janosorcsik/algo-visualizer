import { m } from "framer-motion";
import { SPRING } from "./motion.js";
import { Legend } from "./shared.jsx";
import { cn } from "../../lib/cn.js";

// Binary mode (0 = water, 1 = land) – flood fill style topics.
const BINARY_BASE = {
  0: "bg-sky-400/15 text-sky-300",
  1: "bg-emerald-600/20 text-emerald-300 inset-ring inset-ring-emerald-500/35",
};

const STATE_CLS = {
  visited: "bg-blue-600/20 text-blue-300 inset-ring inset-ring-blue-500/45",
  frontier:
    "bg-violet-600/20 text-violet-300 inset-ring-2 inset-ring-violet-500",
  current: "bg-amber-400/20 text-amber-300 inset-ring-2 inset-ring-amber-400",
  path: "bg-emerald-600/30 text-emerald-300 inset-ring-2 inset-ring-emerald-500",
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/40",
  bad: "bg-rose-500/15 text-rose-300 inset-ring-2 inset-ring-rose-500",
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
                ? "bg-white/5 text-neutral-300 inset-ring inset-ring-white/10"
                : (BINARY_BASE[v] ?? "bg-white/5 text-neutral-500");
              const isCurrent = st?.includes("current");
              return (
                <m.div
                  key={c}
                  className={cn(
                    "flex size-10.5 items-center justify-center rounded-md font-mono text-xs tabular-nums transition-colors duration-200",
                    st ? (STATE_CLS[st.split(" ").pop()] ?? base) : base,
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
            ["var(--color-sky-400)", "water"],
            [
              "color-mix(in srgb, var(--color-emerald-500) 40%, transparent)",
              "land",
            ],
            ["var(--color-amber-400)", "current"],
            ["var(--color-violet-500)", "frontier"],
            ["var(--color-blue-500)", "visited"],
          ]}
        />
      )}
    </div>
  );
}
