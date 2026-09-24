import { AnimatePresence, m } from "framer-motion";
import { SPRING } from "./motion.js";
import { Legend } from "./shared.jsx";
import { cn } from "../../lib/cn.js";
import { HASH_CHIP_STATE as CHIP_STATE } from "./states.js";

// topic.buckets = number of buckets (default: 5)
// step = {
//   buckets: [][],                    // chain elements per bucket
//   activeBucket: index | null,       // highlighted bucket
//   states: { 'b-i': 'active'|'bad'|'done'|'current' },
//   hashLine: 'hash(12) = 12 % 5 = 2' // optional formula
//   message,
// }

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
              className="rounded-lg bg-white/5 px-3 py-1 text-xs text-neutral-200 tabular-nums"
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
                  "flex size-10 shrink-0 items-center justify-center rounded-lg text-sm tabular-nums transition-colors duration-200",
                  isActive
                    ? "bg-white/15 text-neutral-100 inset-ring-2 inset-ring-white/40"
                    : "bg-white/10 text-neutral-400",
                )}
              >
                {b}
              </div>
              <span className="text-xs text-foreground-subtle">→</span>
              <div className="flex items-center gap-1.5">
                <AnimatePresence initial={false} mode="popLayout">
                  {chain.length === 0 ? (
                    <span className="text-xs text-foreground-subtle">
                      empty
                    </span>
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
                          "flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm tabular-nums transition-colors duration-200",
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
          ["var(--color-neutral-400)", "insert"],
          ["var(--color-rose-400)", "collision"],
          ["var(--color-amber-400)", "lookup"],
          ["var(--color-emerald-400)", "hit"],
        ]}
      />
    </div>
  );
}
