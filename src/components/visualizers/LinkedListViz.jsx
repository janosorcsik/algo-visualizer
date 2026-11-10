import { m } from "framer-motion";
import { SPRING } from "./motion.js";
import { cn } from "../../lib/cn.js";
import { LIST_NODE_STATE as NODE_STATE } from "./states.js";

const NODE = 46;
const ARROW_W = 34;

const NULL_W = 60;

export default function LinkedListViz({ step }) {
  const { nodes, arrows = [], pointers = {}, states = {}, headNull } = step;
  const slotW = NODE + ARROW_W;
  // Steps that define headNull (the first node pointing back at null) reserve
  // room for the leading "null ←" from the start, so the row never shifts.
  const lead = headNull === undefined ? 0 : NULL_W;
  const rowW = lead + nodes.length * slotW + NULL_W; // trailing null

  const byIndex = {};
  Object.entries(pointers).forEach(([label, idx]) => {
    if (idx == null || idx < 0) return;
    (byIndex[idx] ??= []).push(label);
  });

  // Stable per-node keys even when values repeat: "7", "7#2", "7#3", …
  const seen = {};
  const nodeKeys = nodes.map((v) => {
    const n = (seen[v] = (seen[v] ?? 0) + 1);
    return n > 1 ? `${v}#${n}` : String(v);
  });

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-col" style={{ minWidth: rowW }}>
        <div className="relative h-7" style={{ width: rowW }}>
          {Object.entries(byIndex).map(([idx, labels]) => (
            <m.div
              // Keyed by the leading pointer so the chip glides (instead of
              // remounting) when pointers meet or split apart.
              key={labels[0]}
              className="absolute top-0 flex flex-col items-center"
              initial={false}
              animate={{
                transform: `translateX(${lead + Number(idx) * slotW + NODE / 2}px) translateX(-50%)`,
              }}
              transition={SPRING}
            >
              <span className="rounded-md bg-tone-800 px-1.5 text-xs leading-4 font-semibold text-tone-100">
                {labels.join("·")}
              </span>
              <svg
                aria-hidden="true"
                width="10"
                height="5"
                viewBox="0 0 10 5"
                className="mt-px fill-tone-500"
              >
                <path d="M0 0h10L5 5Z" />
              </svg>
            </m.div>
          ))}
        </div>

        <div className="flex items-center">
          {headNull !== undefined && (
            <span
              aria-hidden={!headNull}
              className={cn(
                "mr-3 w-12 shrink-0 text-right text-xs text-foreground-subtle transition-opacity duration-200",
                !headNull && "opacity-0",
              )}
            >
              null ←
            </span>
          )}
          {nodes.map((v, i) => (
            <div key={nodeKeys[i]} className="flex items-center">
              <div
                className={cn(
                  "flex size-11.5 items-center justify-center rounded-xl text-sm tabular-nums transition-colors duration-200",
                  NODE_STATE[states[i]] ??
                    "bg-fill text-tone-300 inset-ring inset-ring-separator",
                )}
              >
                {v}
              </div>
              {i < nodes.length - 1 && <Arrow dir={arrows[i] ?? "next"} />}
            </div>
          ))}
          <span className="ml-3 text-xs text-foreground-subtle">
            {arrows[nodes.length - 1] === "none" ? "" : "→ null"}
          </span>
        </div>
      </div>
    </div>
  );
}

function Arrow({ dir }) {
  // 'next' points right, 'reversed' points left, 'none' hidden
  return (
    <m.svg
      aria-hidden="true"
      width={ARROW_W}
      height="16"
      viewBox="0 0 34 16"
      initial={false}
      animate={{
        opacity: dir === "none" ? 0 : 1,
        transform: dir === "reversed" ? "rotate(180deg)" : "rotate(0deg)",
      }}
      transition={SPRING}
    >
      <path
        d="M2 8h24m0 0-6-5m6 5-6 5"
        fill="none"
        stroke={
          dir === "reversed"
            ? "var(--color-emerald-400)"
            : "var(--color-tone-700)"
        }
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-[stroke] duration-200"
      />
    </m.svg>
  );
}
