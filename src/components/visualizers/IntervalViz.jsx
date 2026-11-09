import { m } from "framer-motion";
import { SPRING } from "./motion.js";
import { cn } from "../../lib/cn.js";
import { INTERVAL_BAR_STATE as BAR_STATE } from "./states.js";

export default function IntervalViz({ step, topic }) {
  const [min, max] = topic.range;
  const span = max - min;
  const { intervals = [], merged = [] } = step;
  const pct = (v) => ((v - min) / span) * 100;

  return (
    <div className="flex w-full max-w-160 flex-col items-stretch gap-4 px-2">
      <div className="relative h-5 border-b border-separator">
        {Array.from({ length: span + 1 }, (_, i) => min + i).map((t) => (
          <span
            key={t}
            className="absolute -translate-x-1/2 text-xs text-foreground-subtle tabular-nums"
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
                "absolute inset-y-0 flex items-center justify-center rounded-md text-xs tabular-nums transition-colors duration-200",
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
        <span className="text-xs text-foreground-subtle">Result</span>
        <div className="relative h-8 rounded-lg bg-fill-strong">
          {merged.map((iv) => (
            <m.div
              key={`${iv.start},${iv.end}`}
              layout
              className="absolute inset-y-1 flex items-center justify-center rounded-md bg-emerald-500/10 text-xs text-success-text tabular-nums inset-ring inset-ring-success/40"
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
