import type { ComponentProps, ReactNode } from "react";
import { m } from "framer-motion";
import { cn } from "../../lib/cn";
import { sup } from "../../lib/sup";
import { SPRING } from "./motion";
import { GAP, cellClass, pointersByIndex } from "./grid";
import type { Aux, Pointers as PointerMap } from "../../types";

export function Cell({
  state,
  dense,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { state?: string; dense?: boolean }) {
  return (
    <div className={cn(cellClass(state, { dense }), className)} {...props}>
      {children}
    </div>
  );
}

// A row of cells under a caption ("Input", "Output", "Stack (3)", …).
export function Group({
  label,
  className,
  children,
}: {
  label?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      {label != null && <Caption>{label}</Caption>}
      {children}
    </div>
  );
}

export function Caption({
  className,
  children,
  ...props
}: ComponentProps<"span">) {
  return (
    <span
      className={cn("text-xs text-foreground-subtle", className)}
      {...props}
    >
      {children}
    </span>
  );
}

// Index numbers under a row of cells.
export function Indices({ n, dense }: { n: number; dense?: boolean }) {
  return (
    <div className="flex" style={{ gap: GAP }}>
      {Array.from({ length: n }, (_, i) => (
        <Caption
          key={i}
          className={cn("text-center tabular-nums", dense ? "w-9" : "w-11")}
        >
          {i}
        </Caption>
      ))}
    </div>
  );
}

// A row of pointer chips ("L", "R", "prev"…) above a row of shapes. `x(i)`
// returns the center of slot i.
export function Pointers({
  pointers,
  x,
  width,
}: {
  pointers?: PointerMap;
  x: (i: number) => number;
  width: number;
}) {
  return (
    <div className="relative h-7" style={{ width }}>
      {Object.entries(pointersByIndex(pointers)).map(([idx, labels]) => (
        <m.div
          // Keyed by the leading pointer so the chip glides (instead of
          // remounting) when pointers meet or split apart.
          key={labels[0]}
          className="absolute top-0 flex flex-col items-center"
          initial={false}
          animate={{
            transform: `translateX(${x(Number(idx))}px) translateX(-50%)`,
          }}
          transition={SPRING}
        >
          <span className="rounded-sm bg-fill-strong-opaque px-1.5 text-xs leading-4 font-semibold text-foreground">
            {labels.join("·")}
          </span>
          <svg
            aria-hidden="true"
            width="10"
            height="5"
            viewBox="0 0 10 5"
            className="mt-px fill-foreground-subtle"
          >
            <path d="M0 0h10L5 5Z" />
          </svg>
        </m.div>
      ))}
    </div>
  );
}

// Info chips below a visualization (queue contents, counters, …).
export function AuxChips({ aux }: { aux?: readonly Aux[] }) {
  if (!aux?.length) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {aux.map((a) => (
        <div
          key={a.label}
          className="flex items-baseline gap-1.5 rounded-sm bg-fill px-2 py-1 text-xs"
        >
          <span className="text-foreground-subtle">{sup(a.label)}</span>
          <span className="text-foreground tabular-nums">{sup(a.value)}</span>
        </div>
      ))}
    </div>
  );
}

// Small legend row under a viz. Each swatch is drawn the way the shape it
// explains is drawn: either with the shape's own state classes (`className`)
// or, for SVG shapes, with its fill (`color`) and outline (`border`, `dashed`);
// `round` makes it a circle like a graph node.
export interface LegendItem {
  label: string;
  className?: string;
  color?: string;
  border?: string;
  dashed?: boolean;
  round?: boolean;
}

export function Legend({ items }: { items: readonly LegendItem[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
      {items.map(({ label, className, color, border, dashed, round }) => (
        <span
          key={label}
          className="flex items-center gap-1.5 text-xs text-foreground-subtle"
        >
          <span
            className={cn(
              "inline-block size-3",
              round ? "rounded-full" : "rounded-xs",
              className,
            )}
            style={
              color
                ? {
                    background: color,
                    outline:
                      border &&
                      `1.5px ${dashed ? "dashed" : "solid"} ${border}`,
                    outlineOffset: "-1.5px",
                  }
                : undefined
            }
          />
          {label}
        </span>
      ))}
    </div>
  );
}
