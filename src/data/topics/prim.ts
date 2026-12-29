import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import type { Graph, GraphStep, Topic } from "../../types";
// Same graph as the Kruskal topic — so the two MST algorithms can be compared
// edge by edge. (Both find the same MST here, but in a different order.)
const GRAPH = {
  nodes: {
    A: { x: 90, y: 80 },
    B: { x: 280, y: 50 },
    C: { x: 470, y: 80 },
    D: { x: 90, y: 250 },
    E: { x: 280, y: 280 },
    F: { x: 470, y: 250 },
  },
  edges: [
    ["A", "B", 4],
    ["A", "D", 3],
    ["A", "E", 8],
    ["B", "C", 6],
    ["B", "E", 2],
    ["C", "F", 5],
    ["D", "E", 1],
    ["E", "F", 7],
  ] satisfies [string, string, number][],
  width: 560,
  height: 320,
} satisfies Graph;

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const inTree = new Set<string>();
  const treeEdges: [string, string][] = [];
  const start = "A";
  let weight = 0;

  const frontierEdges = () =>
    GRAPH.edges.filter(
      ([a, b]) => inTree.has(a) !== inTree.has(b), // exactly one endpoint inside
    );

  const snap = (
    message: string,
    currentNode: string | null = null,
    pickedKey: string | null = null,
  ) => {
    const nodeState: Record<string, GraphNodeState> = {};
    const nodeLabels: Record<string, string> = {};
    const edgeState: Record<string, GraphEdgeState> = {};

    for (const id of Object.keys(GRAPH.nodes)) {
      if (inTree.has(id)) nodeState[id] = "visited";
    }
    if (currentNode) nodeState[currentNode] = "current";

    for (const [a, b] of treeEdges) edgeState[`${a}-${b}`] = "done";
    const frontier = frontierEdges();
    for (const [a, b] of frontier) edgeState[`${a}-${b}`] = "active";
    if (pickedKey) edgeState[pickedKey] = "done";
    // Edges with both endpoints already inside the tree were never needed.
    for (const [a, b] of GRAPH.edges) {
      if (
        inTree.has(a) &&
        inTree.has(b) &&
        !treeEdges.some(([x, y]) => x === a && y === b)
      ) {
        edgeState[`${a}-${b}`] = "bad";
      }
    }

    // Cheapest known connection cost ("key") for every frontier node.
    const key: Record<string, number> = {};
    for (const [a, b, w] of frontier) {
      const out = inTree.has(a) ? b : a;
      key[out] = Math.min(key[out] ?? Infinity, w);
    }
    for (const [id, k] of Object.entries(key)) nodeLabels[id] = `key: ${k}`;

    steps.push({
      nodeState,
      nodeLabels,
      edgeState,
      aux: [
        {
          label: "frontier",
          value: frontier.map(([a, b, w]) => `${a}${b}:${w}`).join("  ") || "–",
        },
        { label: "MST weight", value: weight },
        {
          label: "tree edges",
          value: `${treeEdges.length} / ${Object.keys(GRAPH.nodes).length - 1}`,
        },
      ],
      message,
    });
  };

  snap(
    `Prim's algorithm grows the MST from a single node. Start from ${start}. Every edge crossing the tree boundary is a frontier edge.`,
  );

  inTree.add(start);
  snap(
    `${start} joins the tree. Frontier edges: everything that connects ${start} to the outside. Always pick the cheapest one.`,
    start,
  );

  while (treeEdges.length < Object.keys(GRAPH.nodes).length - 1) {
    const frontier = frontierEdges();
    const [a, b, w] = frontier.reduce((min, e) => (e[2] < min[2] ? e : min));
    const newNode = inTree.has(a) ? b : a;

    snap(
      `Cheapest frontier edge: ${a}–${b} (weight ${w}). It connects ${newNode} to the tree, so accept it.`,
      newNode,
      `${a}-${b}`,
    );

    inTree.add(newNode);
    treeEdges.push([a, b]);
    weight += w;

    snap(
      `${newNode} joins the tree (MST weight so far: ${weight}). The frontier is recomputed, and edges now inside the tree are discarded.`,
      newNode,
    );
  }

  const done: Record<string, GraphNodeState> = {};
  for (const id of Object.keys(GRAPH.nodes)) done[id] = "done";
  const edgeState: Record<string, GraphEdgeState> = {};
  for (const [a, b] of treeEdges) edgeState[`${a}-${b}`] = "done";
  steps.push({
    nodeState: done,
    nodeLabels: {},
    edgeState,
    aux: [
      { label: "MST weight", value: weight },
      {
        label: "tree edges",
        value: `${treeEdges.length} / ${Object.keys(GRAPH.nodes).length - 1}`,
      },
    ],
    message: `Done! The MST has ${treeEdges.length} edges with total weight ${weight}: the same tree Kruskal finds, built node by node instead of edge by edge.`,
  });

  return steps;
}

export default {
  id: "prim-mst",
  category: "Graphs",
  title: "Minimum Spanning Tree (Prim)",
  subtitle:
    "Grow the MST from one node, always taking the cheapest frontier edge",
  complexity: [
    { operation: "With binary heap", time: "O(E log V)", space: "O(V + E)" },
    { operation: "With adjacency matrix", time: "O(V²)", space: "O(V)" },
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    "<b>Prim's algorithm</b> builds the minimum spanning tree by <i>growing a single tree</i>: start from any node, and repeatedly add the cheapest edge that connects a tree node to a non-tree node (a <i>frontier edge</i>).",
    "Contrast with <b>Kruskal</b>: Kruskal sorts all edges globally and merges forests with union-find; Prim keeps one connected tree and uses a priority queue of frontier edges. Both are greedy and both are correct by the <i>cut property</i>: the cheapest edge crossing any cut belongs to some MST.",
    "With a binary heap Prim runs in <code>O(E log V)</code>. On <b>dense</b> graphs the simple O(V²) array version is often faster in practice, while Kruskal tends to win on sparse graphs.",
  ],
  code: {
    javascript: `
function primMST(nodes, edges, start) {
  // adjacency list: node -> [neighbor, weight]
  const adj = new Map(nodes.map((n) => [n, []]));
  for (const [a, b, w] of edges) {
    adj.get(a).push([b, w]);
    adj.get(b).push([a, w]);
  }

  const inTree = new Set([start]);
  const mst = [];
  let total = 0;

  // (A real implementation uses a priority queue instead of a scan.)
  while (inTree.size < nodes.length) {
    let best = null;
    for (const node of inTree) {
      for (const [nb, w] of adj.get(node)) {
        if (!inTree.has(nb) && (!best || w < best[2])) best = [node, nb, w];
      }
    }
    if (!best) return null; // disconnected: no spanning tree
    const [a, b, w] = best;
    inTree.add(b);
    mst.push([a, b, w]);
    total += w;
  }
  return { mst, total };
}

const edges = [
  ["A", "B", 4], ["A", "D", 3], ["A", "E", 8], ["B", "C", 6],
  ["B", "E", 2], ["C", "F", 5], ["D", "E", 1], ["E", "F", 7],
];
primMST(["A", "B", "C", "D", "E", "F"], edges, "A"); // { mst: [5 edges], total: 17 }
`,
    csharp: `
// returns null if the graph is disconnected
public (List<(string, string, int)> Mst, int Total)? PrimMST(
    List<string> nodes, List<(string A, string B, int W)> edges, string start) {
    var adj = nodes.ToDictionary(n => n, _ => new List<(string, int)>());
    foreach (var (a, b, w) in edges) {
        adj[a].Add((b, w));
        adj[b].Add((a, w));
    }

    var inTree = new HashSet<string> { start };
    var mst = new List<(string, string, int)>();
    int total = 0;
    // PriorityQueue keyed by edge weight.
    var pq = new PriorityQueue<(string From, string To, int W), int>();
    foreach (var (nb, w) in adj[start]) pq.Enqueue((start, nb, w), w);

    while (inTree.Count < nodes.Count && pq.TryDequeue(out var e, out _)) {
        if (inTree.Contains(e.To)) continue; // stale entry
        inTree.Add(e.To);
        mst.Add((e.From, e.To, e.W));
        total += e.W;
        foreach (var (nb, w) in adj[e.To])
            if (!inTree.Contains(nb)) pq.Enqueue((e.To, nb, w), w);
    }
    return inTree.Count < nodes.Count ? null : (mst, total);
}

// edges: A–B 4, A–D 3, A–E 8, B–C 6, B–E 2, C–F 5, D–E 1, E–F 7
// PrimMST(["A", "B", "C", "D", "E", "F"], edges, "A") → (Mst: [5 edges], Total: 17)
`,
    go: `
import "container/heap"

type edge struct {
    from, to string
    w        int
}

type pq []edge

func (p pq) Len() int           { return len(p) }
func (p pq) Less(i, j int) bool { return p[i].w < p[j].w }
func (p pq) Swap(i, j int)      { p[i], p[j] = p[j], p[i] }
func (p *pq) Push(x any)        { *p = append(*p, x.(edge)) }
func (p *pq) Pop() any {
    old := *p
    e := old[len(old)-1]
    *p = old[:len(old)-1]
    return e
}

// ok is false if the graph is disconnected
func primMST(nodes []string, edges []edge, start string) (mst []edge, total int, ok bool) {
    adj := map[string][]edge{}
    for _, e := range edges {
        adj[e.from] = append(adj[e.from], e)
        adj[e.to] = append(adj[e.to], edge{e.to, e.from, e.w})
    }

    inTree := map[string]bool{start: true}
    q := &pq{}
    for _, e := range adj[start] {
        heap.Push(q, e)
    }

    for len(inTree) < len(nodes) && q.Len() > 0 {
        e := heap.Pop(q).(edge)
        if inTree[e.to] {
            continue // stale entry
        }
        inTree[e.to] = true
        mst = append(mst, e)
        total += e.w
        for _, next := range adj[e.to] {
            if !inTree[next.to] {
                heap.Push(q, next)
            }
        }
    }
    if len(inTree) < len(nodes) {
        return nil, 0, false
    }
    return mst, total, true
}

// edges: A–B 4, A–D 3, A–E 8, B–C 6, B–E 2, C–F 5, D–E 1, E–F 7
// primMST([]string{"A", "B", "C", "D", "E", "F"}, edges, "A") → mst: [5 edges], total: 17, ok: true
`,
  },
  leetcode: [
    {
      num: 1584,
      title: "Min Cost to Connect All Points",
      diff: "medium",
      url: "https://leetcode.com/problems/min-cost-to-connect-all-points/",
    },
    {
      num: 1489,
      title: "Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree",
      diff: "hard",
      url: "https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/",
    },
    {
      num: 1135,
      title: "Connecting Cities With Minimum Cost (premium)",
      diff: "medium",
      url: "https://leetcode.com/problems/connecting-cities-with-minimum-cost/",
    },
  ],
  generateSteps,
} satisfies Topic;
