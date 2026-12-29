import { m } from "framer-motion";
import { SPRING } from "./motion";
import { cn } from "../../lib/cn";
import { LIST_NODE_STATE, styleFor } from "./states";
import { Caption, Cell, Pointers } from "./shared";
import { CELL, keysOf } from "./grid";
import type { ListArrow, VizProps } from "../../types";

const ARROW_W = 32;
const NULL_W = 56;

export default function LinkedListViz({ step }: VizProps<"linkedlist">) {
  const { nodes, arrows = [], pointers, states = {}, headNull } = step;
  const slotW = CELL + ARROW_W;
  // Steps that define headNull (the first node pointing back at null) reserve
  // room for the leading "null ←" from the start, so the row never shifts.
  const lead = headNull === undefined ? 0 : NULL_W;
  const rowW = lead + nodes.length * slotW + NULL_W; // trailing null
  const nodeKeys = keysOf(nodes);

  return (
    <div className="flex flex-col" style={{ minWidth: rowW }}>
      <Pointers
        pointers={pointers}
        width={rowW}
        x={(i) => lead + i * slotW + CELL / 2}
      />

      <div className="flex items-center">
        {headNull !== undefined && (
          <Caption
            aria-hidden={!headNull}
            className={cn(
              "w-14 shrink-0 pr-3 text-right transition-opacity duration-200",
              !headNull && "opacity-0",
            )}
          >
            null ←
          </Caption>
        )}
        {nodes.map((v, i) => (
          <div key={nodeKeys[i]} className="flex items-center">
            <Cell state={styleFor(LIST_NODE_STATE, states[i])}>{v}</Cell>
            {i < nodes.length - 1 && <Arrow dir={arrows[i] ?? "next"} />}
          </div>
        ))}
        <Caption className="pl-3">
          {arrows[nodes.length - 1] === "none" ? "" : "→ null"}
        </Caption>
      </div>
    </div>
  );
}

function Arrow({ dir }: { dir: ListArrow }) {
  // 'next' points right, 'reversed' points left, 'none' hidden
  return (
    <m.svg
      aria-hidden="true"
      width={ARROW_W}
      height="16"
      viewBox="0 0 32 16"
      initial={false}
      animate={{
        opacity: dir === "none" ? 0 : 1,
        transform: dir === "reversed" ? "rotate(180deg)" : "rotate(0deg)",
      }}
      transition={SPRING}
    >
      <path
        d="M4 8h22m0 0-5-4m5 4-5 4"
        fill="none"
        stroke={dir === "reversed" ? "var(--success)" : "var(--label-tertiary)"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-[stroke] duration-200"
      />
    </m.svg>
  );
}
