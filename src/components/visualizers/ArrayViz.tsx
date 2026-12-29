import { m } from "framer-motion";
import { SPRING } from "./motion";
import { ARRAY_STATE, styleFor } from "./states";
import { Cell, Indices, Pointers } from "./shared";
import { CELL, GAP } from "./grid";
import type { VizProps } from "../../types";

export default function ArrayViz({ step }: VizProps<"array">) {
  const { values, pointers, window: win, states = {} } = step;
  const n = values.length;
  const rowW = n * (CELL + GAP) - GAP;

  return (
    <div className="flex flex-col items-center">
      <Pointers
        pointers={pointers}
        width={rowW}
        x={(i) => i * (CELL + GAP) + CELL / 2}
      />

      <div className="relative flex" style={{ gap: GAP }}>
        {win && (
          <m.div
            layout
            className="absolute -inset-y-1 rounded-md bg-fill inset-ring inset-ring-foreground/30"
            transition={SPRING}
            style={{
              left: win[0] * (CELL + GAP) - 4,
              width: (win[1] - win[0] + 1) * (CELL + GAP) - GAP + 8,
            }}
          />
        )}
        {values.map((v, i) => (
          <Cell
            key={i}
            state={styleFor(ARRAY_STATE, states[i])}
            className="relative"
          >
            {v ?? "·"}
          </Cell>
        ))}
      </div>

      <div className="mt-2">
        <Indices n={n} />
      </div>
    </div>
  );
}
