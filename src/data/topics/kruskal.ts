import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import type { Graph, GraphStep, Topic } from "../../types";
import { get, lookup } from "../../lib/get";
// Kruskal MST – weighted, undirected graph; edges are sorted by weight
// and accepted/rejected one by one via union-find.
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
  const nodes = Object.keys(GRAPH.nodes);

  // --- union-find (the real algorithm runs here) ---
  const parent: Record<string, string> = {};
  const rank: Record<string, number> = {};
  for (const id of nodes) {
    parent[id] = id;
    rank[id] = 0;
  }
  const find = (x: string): string => {
    const p = lookup(parent, x);
    if (p !== x) parent[x] = find(p);
    return lookup(parent, x);
  };
  const union = (a: string, b: string) => {
    let x = find(a);
    let y = find(b);
    if (x === y) return false;
    if (lookup(rank, x) < lookup(rank, y)) [x, y] = [y, x];
    parent[y] = x;
    if (lookup(rank, x) === lookup(rank, y)) rank[x] = lookup(rank, x) + 1;
    return true;
  };
  // read-only root lookup for labels (does not mutate)
  const rootOf = (x: string) => {
    while (lookup(parent, x) !== x) x = lookup(parent, x);
    return x;
  };

  const sorted = [...GRAPH.edges].sort((a, b) => a[2] - b[2]);
  const nodeState: Record<string, GraphNodeState> = {};
  const edgeState: Record<string, GraphEdgeState> = {};
  let treeWeight = 0;
  let treeEdges = 0;
  let idx = -1;

  const snap = (message: string) => {
    const labels: Record<string, string> = {};
    for (const id of nodes) labels[id] = `root: ${rootOf(id)}`;
    steps.push({
      nodeState: { ...nodeState },
      nodeLabels: labels,
      edgeState: { ...edgeState },
      aux: [
        {
          label: "sorted edges",
          value: sorted
            .map(([a, b, w], i) => `${i === idx ? "▶" : ""}${a}${b}:${w}`)
            .join("  "),
        },
        { label: "MST weight", value: String(treeWeight) },
        { label: "tree edges", value: `${treeEdges} / ${nodes.length - 1}` },
      ],
      message,
    });
  };

  snap(
    `Kruskal starts: sort all ${GRAPH.edges.length} edges by weight ascending, and start with every node as its own component (union-find).`,
  );

  for (idx = 0; idx < sorted.length; idx++) {
    const [a, b, w] = get(sorted, idx);
    const key = `${a}-${b}`;
    const ra = rootOf(a);
    const rb = rootOf(b);

    edgeState[key] = "active";
    nodeState[a] = "current";
    nodeState[b] = "current";
    snap(
      `Take the cheapest remaining edge ${a}–${b} (w=${w}). find(${a}) = ${ra}, find(${b}) = ${rb}.`,
    );

    if (union(a, b)) {
      // accepted: connects two different components → tree edge
      treeWeight += w;
      treeEdges++;
      edgeState[key] = "done";
      for (const id of nodes) {
        if (rootOf(id) === rootOf(a)) nodeState[id] = "visited";
      }
      snap(
        `Different roots → ACCEPT ${a}–${b} as a tree edge and union the components. MST weight so far: ${treeWeight}.`,
      );
    } else {
      // rejected: both endpoints already connected → would close a cycle
      edgeState[key] = "bad";
      nodeState[a] = "visited";
      nodeState[b] = "visited";
      snap(
        `Same root (${ra}) → REJECT ${a}–${b}: both endpoints are already connected, so this edge would close a cycle.`,
      );
    }

    if (treeEdges === nodes.length - 1) {
      const skipped = sorted
        .slice(idx + 1)
        .map(([x, y, ww]) => `${x}${y}:${ww}`)
        .join(", ");
      idx = -1;
      for (const id of nodes) nodeState[id] = "done";
      snap(
        `We have V−1 = ${treeEdges} tree edges → the MST is complete. The remaining edges (${skipped}) are skipped. Total weight: ${treeWeight}.`,
      );
      return steps;
    }
  }

  return steps;
}

export default {
  id: "kruskal-mst",
  category: "Graphs",
  title: "Minimum Spanning Tree (Kruskal)",
  subtitle: "Cheapest edges first, cycles rejected with union-find",
  complexity: [
    { operation: "Sort edges", time: "O(E log E)", space: "O(E)" },
    {
      operation: "Union-find over all edges",
      time: "O(E · α(V)) ≈ O(E)",
      space: "O(V)",
    },
    { operation: "Total", time: "O(E log E)", space: "O(V + E)" },
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    "A <b>minimum spanning tree (MST)</b> connects all V nodes with exactly V−1 edges of minimum total weight. Kruskal's algorithm is greedy on edges: sort every edge by weight, then take them cheapest-first. Accept an edge if it connects two different components, and reject it if its endpoints are already connected (it would close a cycle).",
    "The component check is exactly what <b>union-find</b> is built for: <code>find(a) === find(b)</code> means the edge would create a cycle; otherwise <code>union(a, b)</code> merges the two trees. The greedy choice is safe by the cut property: the cheapest edge crossing any cut between components always belongs to some MST. You can stop early once V−1 edges are accepted.",
    '<b>When to use?</b> Kruskal shines on sparse graphs and when edges are given as a list (e.g. "connect all points at minimum cost"). Pitfall: a disconnected graph has no spanning tree (you end with fewer than V−1 edges; check for it!). For dense graphs given as an adjacency matrix, Prim\'s O(V²) variant can be faster.',
  ],
  code: {
    javascript: `
function kruskal(n, edges) {
  // edges: array of [u, v, w] (undirected)
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Array(n).fill(0);

  const find = (x) => {
    if (parent[x] !== x) parent[x] = find(parent[x]); // path compression
    return parent[x];
  };
  const union = (a, b) => {
    let x = find(a), y = find(b);
    if (x === y) return false; // would close a cycle
    if (rank[x] < rank[y]) [x, y] = [y, x]; // union by rank
    parent[y] = x;
    if (rank[x] === rank[y]) rank[x]++;
    return true;
  };

  edges.sort((a, b) => a[2] - b[2]); // cheapest edges first
  const mst = [];
  let total = 0;

  for (const [u, v, w] of edges) {
    if (union(u, v)) {
      mst.push([u, v, w]);
      total += w;
      if (mst.length === n - 1) break; // early exit: tree complete
    }
  }
  // fewer than n - 1 edges => the graph is disconnected, no spanning tree
  return mst.length === n - 1 ? { mst, total } : null;
}
`,
    csharp: `
private int[] parent = [];
private int[] rank = [];

private int Find(int x) {
    // path compression
    if (parent[x] != x) parent[x] = Find(parent[x]);
    return parent[x];
}

private bool Union(int a, int b) {
    int x = Find(a), y = Find(b);
    if (x == y) return false; // would close a cycle
    if (rank[x] < rank[y]) (x, y) = (y, x); // union by rank
    parent[y] = x;
    if (rank[x] == rank[y]) rank[x]++;
    return true;
}

// returns null if the graph is disconnected
public (List<int[]> Mst, int Total)? Kruskal(int n, int[][] edges) {
    parent = new int[n];
    rank = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;

    Array.Sort(edges, (a, b) => a[2] - b[2]); // cheapest first
    var mst = new List<int[]>();
    int total = 0;

    foreach (var e in edges) {
        if (Union(e[0], e[1])) {
            mst.Add(e);
            total += e[2];
            if (mst.Count == n - 1) break; // early exit: tree complete
        }
    }
    return mst.Count == n - 1 ? (mst, total) : null;
}
`,
    go: `
import "sort"

type dsu struct {
    parent, rank []int
}

func newDSU(n int) *dsu {
    d := &dsu{parent: make([]int, n), rank: make([]int, n)}
    for i := range d.parent {
        d.parent[i] = i
    }
    return d
}

func (d *dsu) find(x int) int {
    if d.parent[x] != x {
        d.parent[x] = d.find(d.parent[x]) // path compression
    }
    return d.parent[x]
}

func (d *dsu) union(a, b int) bool {
    x, y := d.find(a), d.find(b)
    if x == y {
        return false // would close a cycle
    }
    if d.rank[x] < d.rank[y] { // union by rank
        x, y = y, x
    }
    d.parent[y] = x
    if d.rank[x] == d.rank[y] {
        d.rank[x]++
    }
    return true
}

// ok is false if the graph is disconnected
func kruskal(n int, edges [][3]int) (mst [][3]int, total int, ok bool) {
    sort.Slice(edges, func(i, j int) bool {
        return edges[i][2] < edges[j][2] // cheapest first
    })

    d := newDSU(n)
    for _, e := range edges {
        if d.union(e[0], e[1]) {
            mst = append(mst, e)
            total += e[2]
            if len(mst) == n-1 {
                break // early exit: tree complete
            }
        }
    }
    if len(mst) != n-1 {
        return nil, 0, false
    }
    return mst, total, true
}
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
      num: 1135,
      title: "Connecting Cities With Minimum Cost (premium)",
      diff: "medium",
      url: "https://leetcode.com/problems/connecting-cities-with-minimum-cost/",
    },
    {
      num: 684,
      title: "Redundant Connection",
      diff: "medium",
      url: "https://leetcode.com/problems/redundant-connection/",
    },
    {
      num: 1489,
      title: "Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree",
      diff: "hard",
      url: "https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/",
    },
    {
      num: 1168,
      title: "Optimize Water Distribution in a Village (premium)",
      diff: "hard",
      url: "https://leetcode.com/problems/optimize-water-distribution-in-a-village/",
    },
  ],
  generateSteps,
} satisfies Topic;
