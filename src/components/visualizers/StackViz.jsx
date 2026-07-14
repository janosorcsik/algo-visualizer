import { AnimatePresence, m } from "framer-motion";
import { SPRING } from "./motion.js";
import { cn } from "../../lib/cn.js";

const INPUT_STATE = {
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/50",
  current: "bg-amber-400/15 text-amber-300 inset-ring-2 inset-ring-amber-400",
  bad: "bg-rose-500/15 text-rose-300 inset-ring-2 inset-ring-rose-500",
};

// Stable keys even when values repeat: "(", "(#2", "(#3", …
function keysOf(list) {
  const seen = {};
  return list.map((v) => {
    const n = (seen[v] = (seen[v] ?? 0) + 1);
    return n > 1 ? `${v}#${n}` : String(v);
  });
}

export default function StackViz({ step }) {
  const { input = [], pos = null, stack = [], states = {} } = step;

  const inputKeys = keysOf(input);
  const stackKeys = keysOf(stack);

  return (
    <div className="flex flex-col items-center gap-5">
      {input.length > 0 && (
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs text-neutral-500 lowercase">input</span>
          <div className="flex gap-1.5">
            {input.map((ch, i) => (
              <div
                key={inputKeys[i]}
                className={cn(
                  "flex size-10 items-center justify-center rounded-lg font-mono text-sm tabular-nums transition-colors duration-200",
                  INPUT_STATE[states[i]] ??
                    (pos === i
                      ? INPUT_STATE.current
                      : "bg-white/5 text-neutral-300 inset-ring inset-ring-white/10"),
                )}
              >
                {ch}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex min-h-45 flex-col items-center justify-end">
        <div className="flex w-32 flex-col-reverse items-stretch gap-1">
          <AnimatePresence initial={false}>
            {stack.map((item, i) => (
              <m.div
                key={stackKeys[i]}
                layout
                initial={{
                  opacity: 0,
                  transform: "translateY(-8px) scale(0.95)",
                }}
                animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
                exit={{
                  opacity: 0,
                  transform: "translateY(-10px) scale(0.95)",
                  transition: { duration: 0.15, ease: "easeOut" },
                }}
                transition={SPRING}
                className={cn(
                  "flex h-9 items-center justify-center rounded-lg font-mono text-sm tabular-nums",
                  i === stack.length - 1
                    ? "bg-blue-600/20 text-blue-300 inset-ring-2 inset-ring-blue-500/60"
                    : "bg-white/5 text-neutral-300 inset-ring inset-ring-white/10",
                )}
              >
                {item}
              </m.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="mt-1 h-1 w-40 rounded-full bg-white/10" />
        <span className="mt-1.5 text-xs text-neutral-500 lowercase">
          stack {stack.length > 0 && `(${stack.length})`}
        </span>
      </div>
    </div>
  );
}
