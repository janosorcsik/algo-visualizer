import { m } from "framer-motion";
import { SPRING } from "./motion.js";
import { cn } from "../../lib/cn.js";
import { Legend } from "./shared.jsx";

const ITEM_STATE = {
  active: "bg-amber-400/15 text-amber-300 inset-ring-2 inset-ring-amber-400",
  compare: "bg-blue-600/20 text-blue-300 inset-ring-2 inset-ring-blue-500/60",
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/50",
};

// Shared layoutId per element id lets a chip "fly" between the input row,
// its bucket, and the output row as it moves across sections.
function Chip({ item, state }) {
  return (
    <m.div
      layoutId={item.id}
      transition={SPRING}
      className={cn(
        "flex size-10 items-center justify-center rounded-lg font-mono text-sm tabular-nums",
        ITEM_STATE[state] ??
          "bg-white/5 text-neutral-300 inset-ring inset-ring-white/10",
      )}
    >
      {item.value}
    </m.div>
  );
}

// Fixed-size slot: keeps row geometry stable while chips move away.
function Slot({ item, states }) {
  return item ? (
    <Chip item={item} state={states[item.id]} />
  ) : (
    <div className="size-10 rounded-lg border border-dashed border-white/10" />
  );
}

export default function BucketViz({ step }) {
  const {
    input = [],
    buckets = [],
    output = [],
    states = {},
    activeBucket = null,
  } = step;

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-1">
        <span className="text-xs text-neutral-500 lowercase">input</span>
        <div className="flex gap-1.5">
          {input.map((item, i) => (
            <Slot key={item?.id ?? `in-${i}`} item={item} states={states} />
          ))}
        </div>
      </div>

      <div className="flex items-end gap-3">
        {buckets.map((b) => (
          <div key={b.id} className="flex flex-col items-center gap-1">
            {/* flex-col-reverse: items stack upward from the bucket floor.
                min-h fits the fullest bucket (4 chips: 4×40 + 3×4 gap + 2×6
                padding = 184px) so the layout never jumps as chips land. */}
            <div
              className={cn(
                "flex min-h-46 w-13 flex-col-reverse items-center gap-1 rounded-t-sm rounded-b-xl border-x border-b p-1.5 transition-colors duration-200",
                b.id === activeBucket
                  ? "border-amber-400/60 bg-amber-400/5"
                  : "border-white/15 bg-white/2",
              )}
            >
              {b.items.map((item) => (
                <Chip key={item.id} item={item} state={states[item.id]} />
              ))}
            </div>
            <span className="font-mono text-xs text-neutral-500 tabular-nums">
              {b.range}
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center gap-1">
        <div className="flex gap-1.5">
          {output.map((item, i) => (
            <Slot key={item?.id ?? `out-${i}`} item={item} states={states} />
          ))}
        </div>
        <span className="text-xs text-neutral-500 lowercase">output</span>
      </div>

      <Legend
        items={[
          ["var(--color-amber-400)", "current"],
          ["var(--color-blue-400)", "in bucket sort"],
          ["var(--color-emerald-500)", "sorted"],
        ]}
      />
    </div>
  );
}
