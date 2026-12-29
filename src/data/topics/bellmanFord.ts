import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import type { Graph, GraphStep, Topic } from "../../types";
import { get, lookup } from "../../lib/get";
// Bellman–Ford – weighted DIRECTED graph with one negative edge (B→A, weight -2).
// The shortest S→E path only emerges after multiple relaxation rounds.
const GRAPH = {
  nodes: {
    S: { x: 60, y: 160 },
    A: { x: 200, y: 70 },
    B: { x: 200, y: 250 },
    C: { x: 360, y: 70 },
    D: { x: 360, y: 250 },
    E: { x: 500, y: 160 },
  },
  // relaxation order = list order; the negative edge is deliberately last,
  // so its improvement only propagates in the NEXT round
  edges: [
    ["S", "A", 4],
    ["S", "B", 5],
    ["A", "C", 3],
    ["A", "D", 6],
    ["B", "D", 4],
    ["C", "E", 2],
    ["D", "E", 3],
    ["B", "A", -2],
  ] satisfies [string, string, number][],
  width: 560,
  height: 320,
  directed: true,
} satisfies Graph;

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const nodes = Object.keys(GRAPH.nodes);
  const start = "S";
  const target = "E";

  const dist: Record<string, number> = {};
  const prev: Record<string, string> = {};
  for (const id of nodes) dist[id] = Infinity;
  dist[start] = 0;

  const nodeState: Record<string, GraphNodeState> = { [start]: "current" };
  const edgeState: Record<string, GraphEdgeState> = {};
  let round = 0;
  let changesThisRound = 0;

  const snap = (message: string) => {
    const labels: Record<string, string> = {};
    for (const id of nodes)
      labels[id] = dist[id] === Infinity ? "∞" : String(dist[id]);
    steps.push({
      nodeState: { ...nodeState },
      nodeLabels: labels,
      edgeState: { ...edgeState },
      aux: [
        {
          label: "round",
          value: round === 0 ? "—" : `${round} / ${nodes.length - 1}`,
        },
        { label: "changes this round", value: String(changesThisRound) },
      ],
      message,
    });
  };

  snap(
    `Bellman–Ford starts: dist[${start}] = 0, all other nodes ∞. We will relax EVERY edge, up to V−1 = ${nodes.length - 1} rounds.`,
  );
  nodeState[start] = "done";

  // main phase: up to V-1 rounds of relaxing all edges
  for (round = 1; round < nodes.length; round++) {
    changesThisRound = 0;
    snap(`Round ${round}: relax all ${GRAPH.edges.length} edges in order.`);

    for (const [u, v, w] of GRAPH.edges) {
      const du = lookup(dist, u);
      if (du === Infinity) continue;
      if (du + w < lookup(dist, v)) {
        // un-highlight the old predecessor edge of v
        if (prev[v] !== undefined) delete edgeState[`${prev[v]}-${v}`];
        dist[v] = du + w;
        prev[v] = u;
        changesThisRound++;
        edgeState[`${u}-${v}`] = "active";
        const prevNodeSt = nodeState[v];
        nodeState[v] = "frontier";
        const sum = w < 0 ? `− ${-w}` : `+ ${w}`;
        snap(
          `Relax ${u}→${v} (w=${String(w).replace("-", "−")}): dist[${u}] ${sum} = ${lookup(dist, v)} improves dist[${v}]. Update and remember prev[${v}] = ${u}.`,
        );
        edgeState[`${u}-${v}`] = "used";
        nodeState[v] = prevNodeSt === "done" ? "done" : "visited";
      }
    }

    if (changesThisRound === 0) {
      snap(
        `Round ${round} made no changes → distances are stable, we can stop early (no need for all V−1 rounds).`,
      );
      break;
    }
    snap(`Round ${round} finished with ${changesThisRound} improvement(s).`);
  }

  // negative-cycle check: one extra pass over all edges
  let negCycle = false;
  for (const [u, v, w] of GRAPH.edges) {
    const du = lookup(dist, u);
    if (du !== Infinity && du + w < lookup(dist, v)) negCycle = true;
  }
  snap(
    negCycle
      ? "Extra check pass: a distance still improves → a NEGATIVE CYCLE is reachable, shortest paths are undefined!"
      : `Extra check pass: no edge improves any distance → no negative cycle reachable from ${start}. Distances are final.`,
  );

  // reconstruct and highlight the S→E shortest path
  const path: string[] = [];
  for (let at: string | undefined = target; at !== undefined; at = prev[at])
    path.unshift(at);
  for (const id of path) nodeState[id] = "done";
  const negative: string[] = [];
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [get(path, i), get(path, i + 1)];
    edgeState[`${a}-${b}`] = "done";
    const w = lookup(dist, b) - lookup(dist, a);
    if (w < 0) negative.push(`${a}→${b} (−${-w})`);
  }
  snap(
    `Done! Shortest path: ${path.join(" → ")}, total cost ${lookup(dist, target)}.${negative.length > 0 ? ` It goes through the negative edge ${negative.join(", ")}!` : ""}`,
  );

  return steps;
}

export default {
  id: "bellman-ford",
  category: "Graphs",
  title: "Bellman–Ford",
  subtitle:
    "Shortest paths with negative edge weights in V−1 relaxation rounds",
  complexity: [
    {
      operation: "Shortest paths (V−1 rounds)",
      time: "O(V · E)",
      space: "O(V)",
    },
    {
      operation: "Negative-cycle check (1 extra pass)",
      time: "O(E)",
      space: "O(1)",
    },
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    "<b>Bellman–Ford</b> finds shortest paths from a single source even when some edge weights are negative, which is exactly where Dijkstra fails. The idea is brute-force relaxation: relax every edge, and repeat up to V−1 rounds. Why V−1? A shortest path uses at most V−1 edges, and each round guarantees paths one edge longer are correct.",
    "<b>When to use?</b> When edge weights can be negative (currency arbitrage, cost models with rebates), or when you must detect negative cycles: after V−1 rounds, run one extra pass. If any distance still improves, a negative cycle is reachable and shortest paths are undefined. A practical optimization: if a whole round makes no changes, stop early.",
    "<b>Pitfalls:</b> only relax an edge <code>u→v</code> if <code>dist[u]</code> is already finite (otherwise ∞ + w overflows or produces bogus values). Bellman–Ford is O(V·E), much slower than Dijkstra's O((V+E) log V), so prefer Dijkstra when all weights are non-negative. The k-round variant (relax only k times, using the previous round's values) solves \"at most k stops\" problems like LeetCode 787.",
  ],
  code: {
    javascript: `
function bellmanFord(n, edges, start) {
  // edges: array of [u, v, w] (directed)
  const dist = new Array(n).fill(Infinity); // Infinity = unreachable
  dist[start] = 0;

  // relax every edge, up to V-1 rounds
  for (let round = 1; round < n; round++) {
    let changed = false;
    for (const [u, v, w] of edges) {
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w; // relaxation
        changed = true;
      }
    }
    if (!changed) break; // early exit: already stable
  }

  // one extra pass: any improvement => negative cycle reachable
  for (const [u, v, w] of edges) {
    if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
      return null; // negative cycle detected
    }
  }
  return dist;
}
`,
    csharp: `
// returns null if a negative cycle is reachable from start;
// unreachable nodes keep long.MaxValue
public long[]? BellmanFord(int n, int[][] edges, int start) {
    var dist = new long[n];
    Array.Fill(dist, long.MaxValue);
    dist[start] = 0;

    // relax every edge, up to V-1 rounds
    for (int round = 1; round < n; round++) {
        bool changed = false;
        foreach (var e in edges) {
            int u = e[0], v = e[1], w = e[2];
            if (dist[u] != long.MaxValue && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w; // relaxation
                changed = true;
            }
        }
        if (!changed) break; // early exit: already stable
    }

    // one extra pass: any improvement => negative cycle
    foreach (var e in edges) {
        int u = e[0], v = e[1], w = e[2];
        if (dist[u] != long.MaxValue && dist[u] + w < dist[v])
            return null; // negative cycle detected
    }
    return dist;
}
`,
    go: `
import "math"

// returns (dist, true), or (nil, false) if a negative cycle is reachable;
// unreachable nodes keep math.MaxInt
func bellmanFord(n int, edges [][3]int, start int) ([]int, bool) {
    const inf = math.MaxInt
    dist := make([]int, n)
    for i := range dist {
        dist[i] = inf
    }
    dist[start] = 0

    // relax every edge, up to V-1 rounds
    for round := 1; round < n; round++ {
        changed := false
        for _, e := range edges {
            u, v, w := e[0], e[1], e[2]
            if dist[u] != inf && dist[u]+w < dist[v] {
                dist[v] = dist[u] + w // relaxation
                changed = true
            }
        }
        if !changed {
            break // early exit: already stable
        }
    }

    // one extra pass: any improvement => negative cycle
    for _, e := range edges {
        u, v, w := e[0], e[1], e[2]
        if dist[u] != inf && dist[u]+w < dist[v] {
            return nil, false // negative cycle detected
        }
    }
    return dist, true
}
`,
  },
  leetcode: [
    {
      num: 787,
      title: "Cheapest Flights Within K Stops",
      diff: "medium",
      url: "https://leetcode.com/problems/cheapest-flights-within-k-stops/",
    },
    {
      num: 743,
      title: "Network Delay Time",
      diff: "medium",
      url: "https://leetcode.com/problems/network-delay-time/",
    },
    {
      num: 1334,
      title:
        "Find the City With the Smallest Number of Neighbors at a Threshold Distance",
      diff: "medium",
      url: "https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/",
    },
    {
      num: 1514,
      title: "Path with Maximum Probability",
      diff: "medium",
      url: "https://leetcode.com/problems/path-with-maximum-probability/",
    },
  ],
  generateSteps,
} satisfies Topic;
