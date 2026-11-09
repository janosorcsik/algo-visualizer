import { AnimatePresence, m } from "framer-motion";
import { SPRING } from "./motion.js";
import { cn } from "../../lib/cn.js";
import { sup } from "../../lib/sup.jsx";
import { REGISTER_STATE as REG_STATE, BIT_STATE } from "./states.js";

// Named "register" boxes whose values change step by step — for scalar
// algorithms (GCD, fast exponentiation) where the state is a few variables,
// not a collection.

const VALUE_STATE = {
  current: "text-warning-text",
  active: "text-tone-100",
  found: "text-success-text",
  done: "text-success-text",
};

export default function RegistersViz({ step }) {
  const { registers = [], bits = null, equation = null } = step;

  return (
    <div className="flex flex-col items-center gap-6">
      {bits && (
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs text-foreground-subtle">
            {sup(bits.label ?? "bits")}
          </span>
          <div className="flex gap-1.5">
            {bits.values.map((b, i) => (
              <div key={i} className="flex flex-col items-center gap-0.5">
                <div
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg text-sm tabular-nums transition-colors duration-200",
                    BIT_STATE[bits.states?.[i]] ??
                      "bg-fill text-tone-300 inset-ring inset-ring-separator",
                  )}
                >
                  {b}
                </div>
                {bits.subs && (
                  <span className="text-xs text-foreground-subtle">
                    {sup(bits.subs[i])}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-start gap-4">
        {registers.map((r) => (
          <div key={r.label} className="flex flex-col items-center gap-1.5">
            <span className="text-xs text-foreground-subtle">{r.label}</span>
            <div
              className={cn(
                "flex min-w-24 items-center justify-center overflow-hidden rounded-xl px-4 py-3.5 transition-[background-color,opacity] duration-200",
                REG_STATE[r.state] ?? "bg-fill inset-ring inset-ring-separator",
              )}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <m.span
                  key={String(r.value)}
                  initial={{ opacity: 0, transform: "translateY(10px)" }}
                  animate={{ opacity: 1, transform: "translateY(0px)" }}
                  exit={{
                    opacity: 0,
                    transform: "translateY(-10px)",
                    transition: { duration: 0.12, ease: "easeOut" },
                  }}
                  transition={SPRING}
                  className={cn(
                    "text-2xl tabular-nums",
                    VALUE_STATE[r.state] ?? "text-tone-100",
                  )}
                >
                  {r.value}
                </m.span>
              </AnimatePresence>
            </div>
            {r.note && (
              <span className="text-xs text-foreground-subtle">
                {sup(r.note)}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Fixed-height slot so steps with/without an equation don't shift the stage. */}
      <div className="flex min-h-6 items-center">
        <AnimatePresence mode="wait" initial={false}>
          {equation && (
            <m.p
              key={equation}
              initial={{ opacity: 0, transform: "translateY(4px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              exit={{
                opacity: 0,
                transition: { duration: 0.08, ease: "easeOut" },
              }}
              transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
              className="text-sm text-tone-300 tabular-nums"
            >
              {sup(equation)}
            </m.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
