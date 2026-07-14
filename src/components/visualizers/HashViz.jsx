import { AnimatePresence, m } from "framer-motion";
import { SPRING } from "./motion.js";
import { Legend } from "./shared.jsx";
import { cn } from "../../lib/cn.js";

// topic.buckets = number of buckets (default: 5)
// step = {
//   buckets: [][],                    // chain elements per bucket
//   activeBucket: index | null,       // highlighted bucket
//   states: { 'b-i': 'active'|'bad'|'done'|'current' },
//   hashLine: 'hash(12) = 12 % 5 = 2' // optional formula
//   message,
// }

const CHIP_STATE = {
  active: "bg-blue-600/20 text-blue-300 inset-ring-2 inset-ring-blue-500",
  current: "bg-amber-400/15 text-amber-300 inset-ring-2 inset-ring-amber-400",
  bad: "bg-rose-500/15 text-rose-300 inset-ring-2 inset-ring-rose-500",
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/50",
};

export default function HashViz({ step, topic }) {
  const count = topic.buckets ?? 5;
  const {
    buckets = [],
    activeBucket = null,
    states = {},
    hashLine = null,
  } = step;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Fixed-height row so the stage doesn't jump when the formula appears. */}
      <div className="flex h-7 items-center">
        <AnimatePresence mode="wait" initial={false}>
          {hashLine && (
            <m.span
              key={hashLine}
              initial={{ opacity: 0, transform: "translateY(3px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="rounded-lg bg-white/5 px-3 py-1 font-mono text-xs text-orange-300 tabular-nums"
            >
              {hashLine}
            </m.span>
          )}
        </AnimatePresence>
      </div>

      <div className="flex w-full min-w-105 flex-col gap-2">
        {Array.from({ length: count }, (_, b) => {
          const chain = buckets[b] ?? [];
          const isActive = activeBucket === b;
          // Stable keys even when the same value lands twice in one chain.
          const seen = {};
          const chainKeys = chain.map((v) => {
            const n = (seen[v] = (seen[v] ?? 0) + 1);
            return n > 1 ? `${b}-${v}#${n}` : `${b}-${v}`;
          });
          return (
            <div key={b} className="flex h-10 items-center gap-2.5">
              <div
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-lg font-mono text-sm tabular-nums transition-colors duration-200",
                  isActive
                    ? "bg-blue-600/20 text-blue-300 inset-ring-2 inset-ring-blue-500"
                    : "bg-white/10 text-neutral-400",
                )}
              >
                {b}
              </div>
              <span className="text-xs text-neutral-500">→</span>
              <div className="flex items-center gap-1.5">
                <AnimatePresence initial={false} mode="popLayout">
                  {chain.length === 0 ? (
                    <span className="text-xs text-neutral-500">empty</span>
                  ) : (
                    chain.map((v, i) => (
                      <m.div
                        key={chainKeys[i]}
                        layout
                        initial={{
                          opacity: 0,
                          transform: "translateY(-6px) scale(0.95)",
                        }}
                        animate={{
                          opacity: 1,
                          transform: "translateY(0px) scale(1)",
                        }}
                        exit={{
                          opacity: 0,
                          transform: "scale(0.95)",
                          transition: { duration: 0.15, ease: "easeOut" },
                        }}
                        transition={SPRING}
                        className={cn(
                          "flex h-9 min-w-9 items-center justify-center rounded-lg px-2 font-mono text-sm tabular-nums transition-colors duration-200",
                          CHIP_STATE[states[`${b}-${i}`]] ??
                            "bg-white/5 text-neutral-300 inset-ring inset-ring-white/10",
                        )}
                      >
                        {v}
                      </m.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>

      <Legend
        items={[
          ["var(--color-blue-500)", "insert"],
          ["var(--color-rose-500)", "collision"],
          ["var(--color-amber-400)", "lookup"],
          ["var(--color-emerald-500)", "hit"],
        ]}
      />
    </div>
  );
}
