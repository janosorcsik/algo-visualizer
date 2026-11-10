import { clsx } from "clsx";
import { sup } from "../../lib/sup.jsx";

// Info chips below a visualization (queue contents, counters, …).
export function AuxChips({ aux }) {
  if (!aux?.length) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {aux.map((a) => (
        <div
          key={a.label}
          className="flex items-baseline gap-1.5 rounded-lg bg-fill px-2.5 py-1 text-xs"
        >
          <span className="text-foreground-subtle">{sup(a.label)}</span>
          <span className="text-tone-100 tabular-nums">{sup(a.value)}</span>
        </div>
      ))}
    </div>
  );
}

// Small legend row under a viz. Each swatch is drawn the way the shape it
// explains is drawn: either with the shape's own state classes (`className`)
// or, for SVG shapes, with its fill (`color`) and outline (`border`);
// `round` makes it a circle like a graph node.
export function Legend({ items }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
      {items.map(({ label, className, color, border, round }) => (
        <span
          key={label}
          className="flex items-center gap-1.5 text-xs text-foreground-subtle"
        >
          <span
            className={clsx(
              "inline-block size-3",
              round ? "rounded-full" : "rounded-sm",
              className,
            )}
            style={
              color && {
                background: color,
                boxShadow: border && `inset 0 0 0 1.5px ${border}`,
              }
            }
          />
          {label}
        </span>
      ))}
    </div>
  );
}
