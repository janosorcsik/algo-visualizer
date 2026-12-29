import { AnimatePresence, m } from "framer-motion";
import { SPRING, EXIT } from "./motion";
import { cn } from "../../lib/cn";
import { STACK_INPUT_STATE, STATE, styleFor } from "./states";
import { Cell, Group } from "./shared";
import { GAP, keysOf } from "./grid";
import type { VizProps } from "../../types";

export default function StackViz({ step }: VizProps<"stack">) {
  const { input = [], pos = null, stack, states = {} } = step;
  const inputKeys = keysOf(input);
  const stackKeys = keysOf(stack);

  return (
    <div className="flex flex-col items-center gap-6">
      {input.length > 0 && (
        <Group label="Input">
          <div className="flex" style={{ gap: GAP }}>
            {input.map((ch, i) => (
              <Cell
                key={inputKeys[i]}
                state={
                  styleFor(STACK_INPUT_STATE, states[i]) ??
                  (pos === i ? STACK_INPUT_STATE.current : undefined)
                }
              >
                {ch}
              </Cell>
            ))}
          </div>
        </Group>
      )}

      <Group
        label={`Stack${stack.length > 0 ? ` (${stack.length})` : ""}`}
        className="min-h-48 flex-col-reverse justify-start"
      >
        <div className="h-1 w-40 rounded-full bg-fill-strong" />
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
                  transform: "translateY(-8px) scale(0.95)",
                  transition: EXIT,
                }}
                transition={SPRING}
                className={cn(
                  "flex h-9 items-center justify-center rounded-sm text-sm tabular-nums",
                  i === stack.length - 1 ? STATE.marked : STATE.default,
                )}
              >
                {item}
              </m.div>
            ))}
          </AnimatePresence>
        </div>
      </Group>
    </div>
  );
}
