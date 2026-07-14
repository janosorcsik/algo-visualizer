import { m } from "framer-motion";
import { SPRING, ptrColor } from "./motion.js";
import { cn } from "../../lib/cn.js";

// step = {
//   items: [{ id, value }],          // id: stable key so swaps can animate
//   states: { index: 'compare'|'swap'|'pivot'|'done'|'active' },
//   pointers: { label: index },      // optional
//   message,
// }

const BAR_W = 40;
const GAP = 8;
const MAX_H = 150;
const MIN_H = 26;

const STATE_CLS = {
  compare: "bg-amber-400/15 inset-ring-2 inset-ring-amber-400",
  swap: "bg-rose-500/15 inset-ring-2 inset-ring-rose-500",
  pivot: "bg-violet-600/20 inset-ring-2 inset-ring-violet-500",
  done: "bg-emerald-600/15 inset-ring inset-ring-emerald-500/50",
  active: "bg-blue-600/20 inset-ring-2 inset-ring-blue-500",
};
const STATE_TEXT = {
  compare: "text-amber-300",
  swap: "text-rose-300",
  pivot: "text-violet-300",
  done: "text-emerald-300",
  active: "text-blue-300",
};

export default function SortViz({ step }) {
  const { items = [], states = {}, pointers = {} } = step;
  const max = Math.max(...items.map((it) => it.value), 1);
  const width = items.length * (BAR_W + GAP) - GAP;

  // Pointer chips grouped by index.
  const byIndex = {};
  Object.entries(pointers).forEach(([label, idx], i) => {
    if (idx == null) return;
    (byIndex[idx] ??= []).push([label, ptrColor(label, i)]);
  });
  const hasPointers = Object.keys(byIndex).length > 0;

  return (
    <div className="flex flex-col items-center gap-0" style={{ width }}>
      {hasPointers && (
        <div className="relative mb-2 h-6 w-full">
          {Object.entries(byIndex).map(([idx, labels]) => (
            <m.div
              key={labels.map(([l]) => l).join("+")}
              className="absolute top-0 flex w-10 justify-center gap-1"
              animate={{
                transform: `translateX(${Number(idx) * (BAR_W + GAP)}px)`,
              }}
              transition={SPRING}
            >
              {labels.map(([label, color]) => (
                <span
                  key={label}
                  className="rounded-md px-1.5 font-mono text-xs leading-4 font-semibold"
                  style={{ background: color.bg, color: color.text }}
                >
                  {label}
                </span>
              ))}
            </m.div>
          ))}
        </div>
      )}

      <div className="flex h-38.5 items-end gap-2">
        {items.map((it, i) => {
          const st = states[i];
          const h = MIN_H + (it.value / max) * (MAX_H - MIN_H);
          return (
            <m.div
              key={it.id}
              layout
              transition={SPRING}
              className={cn(
                "flex w-10 items-start justify-center rounded-lg pt-1.5 font-mono text-xs tabular-nums transition-colors duration-200",
                STATE_CLS[st] ?? "bg-white/5 inset-ring inset-ring-white/10",
                STATE_TEXT[st] ?? "text-neutral-300",
              )}
              style={{ height: h }}
            >
              {it.value}
            </m.div>
          );
        })}
      </div>

      <div className="mt-1.5 flex gap-2">
        {Array.from({ length: items.length }, (_, i) => (
          <span
            key={i}
            className="w-10 text-center font-mono text-xs text-neutral-500 tabular-nums"
          >
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}
