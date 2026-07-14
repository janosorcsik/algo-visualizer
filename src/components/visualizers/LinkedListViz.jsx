import { m } from "framer-motion";
import { SPRING, ptrColor } from "./motion.js";
import { cn } from "../../lib/cn.js";

const NODE = 46;
const ARROW_W = 34;

const NODE_STATE = {
  done: "bg-emerald-600/15 text-emerald-300 inset-ring-2 inset-ring-emerald-500/60",
  curr: "bg-amber-400/15 text-amber-300 inset-ring-2 inset-ring-amber-400",
  found: "bg-violet-600/20 text-violet-300 inset-ring-2 inset-ring-violet-500",
};

export default function LinkedListViz({ step }) {
  const { nodes, arrows = [], pointers = {}, states = {} } = step;
  const slotW = NODE + ARROW_W;
  const rowW = nodes.length * slotW + 60; // trailing null

  const byIndex = {};
  Object.entries(pointers).forEach(([label, idx], i) => {
    if (idx == null || idx < 0) return;
    (byIndex[idx] ??= []).push({ label, color: ptrColor(label, i) });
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
              key={labels.map((l) => l.label).join("·")}
              className="absolute top-0 flex flex-col items-center"
              initial={false}
              animate={{
                transform: `translateX(${Number(idx) * slotW + NODE / 2}px) translateX(-50%)`,
              }}
              transition={SPRING}
            >
              <span
                className="rounded-md px-1.5 font-mono text-xs leading-4 font-semibold"
                style={{
                  background: labels[0].color.bg,
                  color: labels[0].color.text,
                }}
              >
                {labels.map((l) => l.label).join("·")}
              </span>
              <svg width="10" height="5" viewBox="0 0 10 5" className="mt-px">
                <path d="M0 0h10L5 5Z" fill={labels[0].color.arrow} />
              </svg>
            </m.div>
          ))}
        </div>

        <div className="flex items-center">
          {nodes.map((v, i) => (
            <div key={nodeKeys[i]} className="flex items-center">
              <div
                className={cn(
                  "flex size-11.5 items-center justify-center rounded-xl font-mono text-sm tabular-nums transition-colors duration-200",
                  NODE_STATE[states[i]] ??
                    "bg-white/5 text-neutral-300 inset-ring inset-ring-white/10",
                )}
              >
                {v}
              </div>
              {i < nodes.length - 1 && <Arrow dir={arrows[i] ?? "next"} />}
            </div>
          ))}
          <span className="ml-3 font-mono text-xs text-neutral-500">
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
      width={ARROW_W}
      height="16"
      viewBox="0 0 34 16"
      initial={false}
      animate={{
        opacity: dir === "none" ? 0.15 : 1,
        transform: dir === "reversed" ? "rotate(180deg)" : "rotate(0deg)",
      }}
      transition={SPRING}
    >
      <path
        d="M2 8h24m0 0-6-5m6 5-6 5"
        fill="none"
        stroke={
          dir === "reversed"
            ? "var(--color-emerald-500)"
            : "var(--color-neutral-700)"
        }
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-[stroke] duration-200"
      />
    </m.svg>
  );
}
