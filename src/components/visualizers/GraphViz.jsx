import { useMemo } from "react";
import { AnimatePresence, m } from "framer-motion";
import { SPRING } from "./motion.js";
import { Legend } from "./shared.jsx";
import {
  GRAPH_NODE_FILL as NODE_FILL,
  GRAPH_EDGE_STROKE as EDGE_STROKE,
} from "./states.js";

const NODE_STROKE = {
  current: "var(--color-amber-400)",
  frontier: "var(--color-violet-500)",
  visited: "var(--color-blue-500)",
  done: "var(--color-emerald-500)",
  bad: "var(--color-rose-500)",
};
function edgeKey(a, b) {
  return `${a}-${b}`;
}

const BASE_LEGEND = [
  ["var(--color-neutral-700)", "unvisited"],
  ["var(--color-amber-400)", "current"],
  ["var(--color-violet-500)", "frontier"],
  ["var(--color-blue-500)", "visited"],
  ["var(--color-emerald-500)", "done"],
];
const BAD_LEGEND = ["var(--color-rose-500)", "rejected"];

export default function GraphViz({ step, steps = [], topic }) {
  const graph = topic.graph;
  // Node radius: topics with long labels (e.g. backtracking trees) can bump
  // this via graph.r so multi-character ids stay comfortably inside circles.
  const R = graph.r ?? 20;
  const {
    nodeState = {},
    nodeLabels = {},
    nodeValues = {},
    edgeState = {},
  } = step;
  const edges = step.edges ?? graph.edges;
  const directed = graph.directed ?? false;
  const hasSublabels =
    Object.keys(nodeLabels).length > 0 ||
    Object.values(graph.nodes).some((n) => n.sub != null);
  // Only list "rejected" for topics that actually use it (so the legend
  // stays the same for every step of a topic).
  const usesBad = useMemo(
    () =>
      steps.some(
        (s) =>
          Object.values(s.nodeState ?? {}).includes("bad") ||
          Object.values(s.edgeState ?? {}).includes("bad"),
      ),
    [steps],
  );

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Render 1:1 with the viewBox (capped by the container) so wider
          layouts don't scale the text down below its intended size. */}
      <svg
        viewBox={`0 0 ${graph.width ?? 560} ${graph.height ?? 320}`}
        width={graph.width ?? 560}
        height={graph.height ?? 320}
        className="h-auto max-w-full"
      >
        {directed && (
          <defs>
            {["var(--color-neutral-700)", ...Object.values(EDGE_STROKE)].map(
              (c) => (
                <marker
                  key={c}
                  id={`arrow-${c.replace(/[^a-z0-9]/gi, "")}`}
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M0 0L10 5L0 10z" fill={c} />
                </marker>
              ),
            )}
          </defs>
        )}

        <AnimatePresence initial={false}>
          {edges.map(([a, b, w]) => {
            const na = graph.nodes[a];
            const nb = graph.nodes[b];
            const st = edgeState[edgeKey(a, b)] ?? edgeState[edgeKey(b, a)];
            const stroke = EDGE_STROKE[st] ?? "var(--color-neutral-700)";
            // shorten toward target so arrowheads sit outside the node circle
            const dx = nb.x - na.x;
            const dy = nb.y - na.y;
            const len = Math.hypot(dx, dy);
            const pad = directed ? R + 7 : R;
            const x1 = na.x + (dx / len) * R;
            const y1 = na.y + (dy / len) * R;
            const x2 = nb.x - (dx / len) * pad;
            const y2 = nb.y - (dy / len) * pad;
            // Fade edges into hidden nodes along with the nodes themselves.
            const hidden =
              nodeState[a] === "hidden" || nodeState[b] === "hidden";
            return (
              <m.g
                key={edgeKey(a, b)}
                initial={{ opacity: 0 }}
                animate={{ opacity: hidden ? 0.15 : 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={stroke}
                  strokeWidth={st ? 2.5 : 1.5}
                  markerEnd={
                    directed
                      ? `url(#arrow-${stroke.replace(/[^a-z0-9]/gi, "")})`
                      : undefined
                  }
                  className="transition-[stroke] duration-200"
                />
                {w != null && (
                  <>
                    <rect
                      x={(x1 + x2) / 2 - 11}
                      y={(y1 + y2) / 2 - 9}
                      width="22"
                      height="18"
                      rx="5"
                      fill="var(--color-neutral-950)"
                      stroke="var(--color-neutral-700)"
                    />
                    <text
                      x={(x1 + x2) / 2}
                      y={(y1 + y2) / 2 + 4}
                      textAnchor="middle"
                      className="font-mono text-xs"
                      fill={st ? stroke : "var(--color-neutral-500)"}
                    >
                      {w}
                    </text>
                  </>
                )}
              </m.g>
            );
          })}
        </AnimatePresence>

        {Object.entries(graph.nodes).map(([id, n]) => {
          const st = nodeState[id];
          const sub = nodeLabels[id] ?? n.sub;
          return (
            <m.g
              key={id}
              initial={false}
              animate={{ opacity: st === "hidden" ? 0.15 : 1 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {/* The circle stays put at (n.x, n.y); highlighting only
                  changes its color and radius — no transforms, so there is
                  no SVG transform-origin ambiguity. */}
              <m.circle
                cx={n.x}
                cy={n.y}
                initial={false}
                animate={{ r: st === "current" ? R * 1.15 : R }}
                transition={SPRING}
                fill={NODE_FILL[st] ?? "var(--color-neutral-900)"}
                stroke={NODE_STROKE[st] ?? "var(--color-neutral-700)"}
                strokeWidth={st ? 2.5 : 1.5}
                className="transition-[fill,stroke] duration-200"
              />
              <text
                x={n.x}
                y={n.y + 5}
                textAnchor="middle"
                fill={
                  st === "current"
                    ? "var(--color-neutral-950)"
                    : "var(--color-neutral-300)"
                }
                className="pointer-events-none font-mono text-base font-semibold transition-[fill] duration-200"
              >
                {nodeValues[id] ?? n.label ?? id}
              </text>
              {hasSublabels && sub != null && sub !== "" && (
                <text
                  x={n.x}
                  y={n.y + R + 16}
                  textAnchor="middle"
                  className="font-mono text-sm"
                  fill="var(--color-orange-400)"
                >
                  {sub}
                </text>
              )}
            </m.g>
          );
        })}
      </svg>

      <Legend items={usesBad ? [...BASE_LEGEND, BAD_LEGEND] : BASE_LEGEND} />
    </div>
  );
}
