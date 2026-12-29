import { lookup } from "../../lib/get";
import { useMemo } from "react";
import { AnimatePresence, m } from "framer-motion";
import { placeSublabels, sublabelAttrs } from "./labelPlacement";
import { Legend } from "./shared";
import { EXIT } from "./motion";
import {
  GRAPH_NODE_FILL as NODE_FILL,
  GRAPH_NODE_STROKE as NODE_STROKE,
  GRAPH_EDGE_STROKE as EDGE_STROKE,
  type GraphEdgeState,
  type GraphNodeState,
} from "./states";
import type { LegendItem } from "./shared";
import type { VizProps } from "../../types";

function edgeKey(a: string, b: string) {
  return `${a}-${b}`;
}

const DEFAULT_FILL = "var(--fill-opaque)";
const DEFAULT_STROKE = "var(--separator-opaque)";

// Legend swatches reuse the node colors so they can't drift from the drawing.
const nodeFill = (st: GraphNodeState | undefined) =>
  (st && st !== "hidden" && NODE_FILL[st]) || DEFAULT_FILL;
const nodeStroke = (st: GraphNodeState | undefined) =>
  (st && st !== "hidden" && NODE_STROKE[st]) || DEFAULT_STROKE;
const edgeStroke = (st: GraphEdgeState | undefined) =>
  (st && EDGE_STROKE[st]) || DEFAULT_STROKE;

const swatch = (label: string, state?: GraphNodeState): LegendItem => ({
  label,
  round: true,
  color: nodeFill(state),
  border: nodeStroke(state),
  dashed: state === "frontier",
});
const BASE_LEGEND = [
  swatch("unvisited"),
  swatch("current", "current"),
  swatch("frontier", "frontier"),
  swatch("visited", "visited"),
  swatch("done", "done"),
];
const BAD_LEGEND = swatch("rejected", "bad");

export default function GraphViz({ step, steps, topic }: VizProps<"graph">) {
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
  const nodeCount = Object.keys(graph.nodes).length;
  const hasSublabels =
    Object.keys(nodeLabels).length > 0 ||
    Object.values(graph.nodes).some((n) => n.sub != null);
  const sublabelSides = useMemo(
    () => placeSublabels(graph, steps, R),
    [graph, steps, R],
  );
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
    <div className="flex flex-col items-center gap-6">
      {/* Render 1:1 with the viewBox (capped by the container) so wider
          layouts don't scale the text down below its intended size. */}
      <svg
        role="img"
        aria-label={`${directed ? "Directed" : "Undirected"} graph with ${nodeCount} nodes and ${edges.length} edges; the current step is described in the message below`}
        viewBox={`0 0 ${graph.width ?? 560} ${graph.height ?? 320}`}
        width={graph.width ?? 560}
        height={graph.height ?? 320}
        className="h-auto max-w-full"
      >
        {directed && (
          <defs>
            {[DEFAULT_STROKE, ...Object.values(EDGE_STROKE)].map((c) => (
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
            ))}
          </defs>
        )}

        <AnimatePresence initial={false}>
          {edges.map(([a, b, w]) => {
            const na = lookup(graph.nodes, a);
            const nb = lookup(graph.nodes, b);
            // Undirected edges may be keyed from either end; a directed edge
            // must not pick up the state of its reverse.
            const st =
              edgeState[edgeKey(a, b)] ??
              (directed ? undefined : edgeState[edgeKey(b, a)]);
            const stroke = edgeStroke(st);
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
                transition={EXIT}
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
                      fill="var(--bg)"
                      stroke="var(--separator-opaque)"
                    />
                    <text
                      x={(x1 + x2) / 2}
                      y={(y1 + y2) / 2 + 4}
                      textAnchor="middle"
                      className="text-xs tabular-nums"
                      fill={st ? stroke : "var(--label-tertiary)"}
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
              transition={EXIT}
            >
              {/* Highlighting only changes color; the circle keeps its size. */}
              <circle
                cx={n.x}
                cy={n.y}
                r={R}
                fill={nodeFill(st)}
                stroke={nodeStroke(st)}
                strokeWidth={st ? 2.5 : 1.5}
                // Waiting in the frontier reads as dashed, like a queued cell.
                strokeDasharray={st === "frontier" ? "4 3" : undefined}
                className="transition-[fill,stroke] duration-200"
              />
              <text
                x={n.x}
                y={n.y + 5}
                textAnchor="middle"
                fill={st === "current" ? "var(--bg)" : "var(--label-secondary)"}
                className="pointer-events-none text-base font-semibold tabular-nums transition-[fill] duration-200"
              >
                {nodeValues[id] ?? n.label ?? id}
              </text>
              {hasSublabels && sub != null && sub !== "" && (
                <text
                  {...sublabelAttrs(n, R, sublabelSides[id])}
                  className="text-sm tabular-nums"
                  fill="var(--label-secondary)"
                  // Background-colored outline keeps the text readable if an
                  // edge still runs behind it.
                  stroke="var(--bg)"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  paintOrder="stroke"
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
