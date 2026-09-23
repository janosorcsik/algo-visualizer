import { sup } from "../../lib/sup.jsx";

// Info chips below a visualization (queue contents, counters, …).
export function AuxChips({ aux }) {
  if (!aux?.length) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {aux.map((a) => (
        <div
          key={a.label}
          className="flex items-baseline gap-1.5 rounded-lg bg-white/5 px-2.5 py-1 text-xs"
        >
          <span className="text-neutral-500">{sup(a.label)}</span>
          <span className="font-mono text-neutral-100 tabular-nums">
            {sup(a.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

// Small legend row under a viz.
export function Legend({ items }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
      {items.map(([color, label]) => (
        <span
          key={label}
          className="flex items-center gap-1.5 text-xs text-neutral-500"
        >
          <span
            className="inline-block size-2.5 rounded-sm"
            style={{ background: color }}
          />
          {label}
        </span>
      ))}
    </div>
  );
}
