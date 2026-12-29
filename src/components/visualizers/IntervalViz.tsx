import { m } from "framer-motion";
import { SPRING } from "./motion";
import { cn } from "../../lib/cn";
import { INTERVAL_BAR_STATE, STATE } from "./states";
import { Caption, Group } from "./shared";
import type { Interval, VizProps } from "../../types";

export default function IntervalViz({ step, topic }: VizProps<"intervals">) {
  const [min, max] = topic.range;
  const span = max - min;
  const { intervals, merged = [] } = step;
  const pct = (v: number) => ((v - min) / span) * 100;
  const place = (iv: Interval) => ({
    left: `${pct(iv.start)}%`,
    width: `${pct(iv.end) - pct(iv.start)}%`,
  });
  const bar =
    "absolute flex items-center justify-center rounded-sm text-xs tabular-nums transition-colors duration-200";

  return (
    <div className="flex w-full max-w-160 flex-col items-stretch gap-6 px-2">
      <div className="relative h-5 border-b border-separator">
        {Array.from({ length: span + 1 }, (_, i) => min + i).map((t) => (
          <Caption
            key={t}
            className="absolute -translate-x-1/2 tabular-nums"
            style={{ left: `${pct(t)}%` }}
          >
            {t}
          </Caption>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {intervals.map((iv) => (
          <div key={`${iv.start},${iv.end}`} className="relative h-7">
            <m.div
              layout
              className={cn(
                bar,
                "inset-y-0",
                INTERVAL_BAR_STATE[iv.state ?? "default"],
              )}
              transition={SPRING}
              style={place(iv)}
            >
              [{iv.start},{iv.end}]
            </m.div>
          </div>
        ))}
      </div>

      <Group label="Result" className="items-stretch">
        <div className="relative h-9 rounded-md bg-fill">
          {merged.map((iv) => (
            <m.div
              key={`${iv.start},${iv.end}`}
              layout
              className={cn(bar, "inset-y-1", STATE.done)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={SPRING}
              style={place(iv)}
            >
              [{iv.start},{iv.end}]
            </m.div>
          ))}
        </div>
      </Group>
    </div>
  );
}
