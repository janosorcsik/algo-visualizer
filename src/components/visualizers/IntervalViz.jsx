import { m } from "framer-motion";
import { SPRING } from "./motion.js";
import { cn } from "../../lib/cn.js";

const BAR_STATE = {
  current: "bg-amber-400/20 text-amber-300 inset-ring-2 inset-ring-amber-400",
  merged: "bg-violet-600/20 text-violet-300 inset-ring-2 inset-ring-violet-500",
  done: "bg-emerald-600/15 text-emerald-300 inset-ring inset-ring-emerald-500/50",
  bad: "bg-rose-500/15 text-rose-300 inset-ring-2 inset-ring-rose-500",
  default: "bg-white/5 text-neutral-300 inset-ring inset-ring-white/10",
};

export default function IntervalViz({ step, topic }) {
  const [min, max] = topic.range;
  const span = max - min;
  const { intervals = [], merged = [] } = step;
  const pct = (v) => ((v - min) / span) * 100;

  return (
    <div className="flex w-full max-w-160 flex-col items-stretch gap-4 px-2">
      <div className="relative h-5 border-b border-white/10">
        {Array.from({ length: span + 1 }, (_, i) => min + i).map((t) => (
          <span
            key={t}
            className="absolute -translate-x-1/2 font-mono text-xs text-neutral-500 tabular-nums"
            style={{ left: `${pct(t)}%` }}
          >
            {t}
          </span>
        ))}
      </div>

      <div className="flex flex-col gap-1.5">
        {intervals.map((iv) => (
          <div key={`${iv.start},${iv.end}`} className="relative h-7">
            <m.div
              layout
              className={cn(
                "absolute inset-y-0 flex items-center justify-center rounded-md font-mono text-xs tabular-nums transition-colors duration-200",
                BAR_STATE[iv.state ?? "default"],
              )}
              transition={SPRING}
              style={{
                left: `${pct(iv.start)}%`,
                width: `${pct(iv.end) - pct(iv.start)}%`,
              }}
            >
              [{iv.start},{iv.end}]
            </m.div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs text-neutral-500 lowercase">result</span>
        <div className="relative h-8 rounded-lg bg-white/10">
          {merged.map((iv) => (
            <m.div
              key={`${iv.start},${iv.end}`}
              layout
              className="absolute inset-y-1 flex items-center justify-center rounded-md bg-blue-600/20 font-mono text-xs text-blue-300 tabular-nums inset-ring-2 inset-ring-blue-500/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={SPRING}
              style={{
                left: `${pct(iv.start)}%`,
                width: `${pct(iv.end) - pct(iv.start)}%`,
              }}
            >
              [{iv.start},{iv.end}]
            </m.div>
          ))}
        </div>
      </div>
    </div>
  );
}
