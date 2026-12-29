import { AnimatePresence, m } from "framer-motion";
import { EXIT, SPRING } from "./motion.js";
import { Caption, Legend } from "./shared.jsx";
import { cellClass, keysOf } from "./grid.js";
import { cn } from "../../lib/cn.js";
import { HASH_CHIP_STATE, STATE, legend } from "./states.js";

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
    <div className="flex flex-col items-center gap-6">
      {/* Fixed-height row so the stage doesn't jump when the formula appears. */}
      <div className="flex h-7 items-center">
        <AnimatePresence mode="wait" initial={false}>
          {hashLine && (
            <m.span
              key={hashLine}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={EXIT}
              className="rounded-sm bg-fill px-2 py-1 font-mono text-xs text-foreground"
            >
              {hashLine}
            </m.span>
          )}
        </AnimatePresence>
      </div>

      <div className="flex w-full min-w-105 flex-col gap-2">
        {Array.from({ length: count }, (_, b) => {
          const chain = buckets[b] ?? [];
          const chainKeys = keysOf(chain);
          return (
            <div key={b} className="flex h-9 items-center gap-2">
              <div
                className={cellClass(
                  activeBucket === b
                    ? STATE.current
                    : "bg-fill-strong text-foreground-secondary",
                  { dense: true },
                )}
              >
                {b}
              </div>
              <Caption>→</Caption>
              <div className="flex items-center gap-2">
                <AnimatePresence initial={false} mode="popLayout">
                  {chain.length === 0 ? (
                    <Caption>empty</Caption>
                  ) : (
                    chain.map((v, i) => (
                      <m.div
                        key={chainKeys[i]}
                        layout
                        initial={{ opacity: 0, transform: "scale(0.95)" }}
                        animate={{ opacity: 1, transform: "scale(1)" }}
                        exit={{
                          opacity: 0,
                          transform: "scale(0.95)",
                          transition: EXIT,
                        }}
                        transition={SPRING}
                        className={cn(
                          cellClass(HASH_CHIP_STATE[states[`${b}-${i}`]], {
                            dense: true,
                          }),
                          "w-auto min-w-9 px-2",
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
        items={legend([
          ["insert", "marked"],
          ["collision", "bad"],
          ["lookup", "current"],
          ["hit", "done"],
        ])}
      />
    </div>
  );
}
