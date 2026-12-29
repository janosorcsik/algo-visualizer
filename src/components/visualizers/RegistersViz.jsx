import { AnimatePresence, m } from "framer-motion";
import { EXIT, SPRING } from "./motion.js";
import { cn } from "../../lib/cn.js";
import { sup } from "../../lib/sup.jsx";
import { BIT_STATE, REGISTER_STATE, STATE } from "./states.js";
import { Caption, Group } from "./shared.jsx";
import { GAP, cellClass } from "./grid.js";

// Named "register" boxes whose values change step by step — for scalar
// algorithms (GCD, fast exponentiation) where the state is a few variables,
// not a collection.

export default function RegistersViz({ step }) {
  const { registers = [], bits = null, equation = null } = step;

  return (
    <div className="flex flex-col items-center gap-6">
      {bits && (
        <Group label={sup(bits.label ?? "bits")}>
          <div className="flex" style={{ gap: GAP }}>
            {bits.values.map((b, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div
                  className={cellClass(BIT_STATE[bits.states?.[i]], {
                    dense: true,
                  })}
                >
                  {b}
                </div>
                {bits.subs && <Caption>{sup(bits.subs[i])}</Caption>}
              </div>
            ))}
          </div>
        </Group>
      )}

      <div className="flex items-start gap-4">
        {registers.map((r) => (
          <Group key={r.label} label={r.label}>
            <div
              className={cn(
                "flex min-w-24 items-center justify-center overflow-hidden rounded-md px-4 py-3 transition-[background-color,opacity] duration-200",
                REGISTER_STATE[r.state] ?? cn(STATE.default, "text-foreground"),
              )}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <m.span
                  key={String(r.value)}
                  initial={{ opacity: 0, transform: "translateY(8px)" }}
                  animate={{ opacity: 1, transform: "translateY(0px)" }}
                  exit={{
                    opacity: 0,
                    transform: "translateY(-8px)",
                    transition: EXIT,
                  }}
                  transition={SPRING}
                  className="text-3xl tabular-nums"
                >
                  {r.value}
                </m.span>
              </AnimatePresence>
            </div>
            {r.note && <Caption>{sup(r.note)}</Caption>}
          </Group>
        ))}
      </div>

      {/* Fixed-height slot so steps with/without an equation don't shift the stage. */}
      <div className="flex min-h-6 items-center">
        <AnimatePresence mode="wait" initial={false}>
          {equation && (
            <m.p
              key={equation}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={EXIT}
              className="text-sm text-foreground-secondary tabular-nums"
            >
              {sup(equation)}
            </m.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
