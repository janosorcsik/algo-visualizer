import { Legend } from "./shared";
import { cellClass } from "./grid";
import { MATRIX_STATE, legend, styleFor } from "./states";
import type { Value, VizProps } from "../../types";

// Binary mode (0 = water, 1 = land) – flood fill style topics.
const BINARY_BASE: Record<Value, string> = {
  0: "inset-ring inset-ring-separator",
  1: "bg-fill-strong-opaque",
};

export default function MatrixViz({ step, topic }: VizProps<"matrix">) {
  const { grid, cellState = {} } = step;
  const valuesMode = topic?.matrixMode === "values";

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-col gap-1">
        {grid.map((row, r) => (
          <div key={r} className="flex gap-1">
            {row.map((v, c) => (
              <div
                key={c}
                className={cellClass(
                  styleFor(MATRIX_STATE, cellState[`${r},${c}`]) ??
                    (valuesMode ? undefined : BINARY_BASE[v]),
                  { dense: true },
                )}
              >
                {valuesMode ? v : null}
              </div>
            ))}
          </div>
        ))}
      </div>

      {!valuesMode && (
        <Legend
          items={[
            { label: "water", className: BINARY_BASE[0] },
            { label: "land", className: BINARY_BASE[1] },
            ...legend([
              ["current", "current"],
              ["frontier", "queued"],
              ["visited", "marked"],
            ]),
          ]}
        />
      )}
    </div>
  );
}
