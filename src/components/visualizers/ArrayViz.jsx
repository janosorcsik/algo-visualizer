import { m } from "framer-motion";
import { SPRING, ptrColor } from "./motion.js";
import { cn } from "../../lib/cn.js";

const CELL = 44;
const GAP = 6;

const STATE_CLS = {
  current: "bg-amber-400/15 text-amber-300 inset-ring-2 inset-ring-amber-400",
  found:
    "bg-emerald-600/20 text-emerald-300 inset-ring-2 inset-ring-emerald-500",
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/50",
  bad: "bg-rose-500/15 text-rose-300 inset-ring-2 inset-ring-rose-500",
  discarded: "opacity-40 bg-white/5 text-neutral-500",
  active: "bg-violet-600/20 text-violet-300 inset-ring-2 inset-ring-violet-500",
};

export default function ArrayViz({ step }) {
  const { values, pointers = {}, window: win, states = {} } = step;
  const n = values.length;
  const rowW = n * (CELL + GAP) - GAP;

  // Group pointer labels that share an index so they don't overlap.
  const byIndex = {};
  Object.entries(pointers).forEach(([label, idx], i) => {
    if (idx == null || idx < 0) return;
    (byIndex[idx] ??= []).push({ label, color: ptrColor(label, i) });
  });

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-0">
        <div className="relative h-7" style={{ width: rowW }}>
          {Object.entries(byIndex).map(([idx, labels]) => (
            <m.div
              key={labels.map((l) => l.label).join("·")}
              className="absolute top-0 flex flex-col items-center"
              initial={false}
              animate={{
                transform: `translateX(${Number(idx) * (CELL + GAP) + CELL / 2}px) translateX(-50%)`,
              }}
              transition={SPRING}
            >
              <span
                className="rounded-md px-1.5 font-mono text-xs leading-4 font-semibold"
                style={{
                  background: labels[0].color.bg,
                  color: labels[0].color.text,
                }}
              >
                {labels.map((l) => l.label).join("·")}
              </span>
              <svg width="10" height="5" viewBox="0 0 10 5" className="mt-px">
                <path d="M0 0h10L5 5Z" fill={labels[0].color.arrow} />
              </svg>
            </m.div>
          ))}
        </div>

        <div className="relative flex gap-1.5">
          {win && (
            <m.div
              layout
              className="absolute -inset-y-1 rounded-xl bg-blue-600/15 inset-ring-2 inset-ring-blue-500/50"
              transition={SPRING}
              style={{
                left: win[0] * (CELL + GAP) - 4,
                width: (win[1] - win[0] + 1) * (CELL + GAP) - GAP + 8,
              }}
            />
          )}
          {values.map((v, i) => (
            <div
              key={i}
              className={cn(
                "relative z-10 flex size-11 items-center justify-center rounded-lg font-mono text-sm tabular-nums transition-colors duration-200",
                STATE_CLS[states[i]] ??
                  "bg-white/5 text-neutral-300 inset-ring inset-ring-white/10",
              )}
            >
              {v === null || v === undefined ? "·" : v}
            </div>
          ))}
        </div>

        <div className="mt-1.5 flex gap-1.5">
          {Array.from({ length: n }, (_, i) => (
            <span
              key={i}
              className="w-11 text-center font-mono text-xs text-neutral-500 tabular-nums"
            >
              {i}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
