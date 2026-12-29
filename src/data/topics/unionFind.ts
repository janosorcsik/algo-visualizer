import type { GraphNodeState } from "../../components/visualizers/states";
import type { Edge, Graph, GraphStep, Topic } from "../../types";
import { lookup } from "../../lib/get";
// Union-Find (Disjoint Set Union) – the forest is drawn step by step.
const GRAPH = {
  nodes: {
    A: { x: 280, y: 45 },
    B: { x: 421, y: 79 },
    C: { x: 480, y: 160 },
    D: { x: 421, y: 241 },
    E: { x: 280, y: 275 },
    F: { x: 139, y: 241 },
    G: { x: 80, y: 160 },
    H: { x: 139, y: 79 },
  },
  edges: [], // forest edges appear dynamically, step by step
  width: 560,
  height: 320,
} satisfies Graph;

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const nodes = Object.keys(GRAPH.nodes);

  const parent: Record<string, string> = {};
  const rank: Record<string, number> = {};
  for (const id of nodes) {
    parent[id] = id;
    rank[id] = 0;
  }
  let components = nodes.length;

  // find with path compression (the real algorithm runs here)
  const find = (x: string): string => {
    const p = lookup(parent, x);
    if (p !== x) parent[x] = find(p);
    return lookup(parent, x);
  };
  // read-only root lookup for labels (does not mutate)
  const rootOf = (x: string) => {
    while (lookup(parent, x) !== x) x = lookup(parent, x);
    return x;
  };

  const nodeState: Record<string, GraphNodeState> = {};

  const snap = (message: string) => {
    const labels: Record<string, string> = {};
    const edges: Edge[] = [];
    for (const id of nodes) {
      labels[id] = `root: ${rootOf(id)}`;
      const p = lookup(parent, id);
      if (p !== id) edges.push([p, id]);
    }
    steps.push({
      nodeState: { ...nodeState },
      nodeLabels: labels,
      edges,
      aux: [{ label: "components", value: String(components) }],
      message,
    });
  };

  // find that also shows which nodes path compression re-attached
  const compress = (n: string) => {
    const path: string[] = [];
    for (let c = n; lookup(parent, c) !== c; c = lookup(parent, c))
      path.push(c);
    const root = find(n);
    const moved = path.slice(0, -1);
    if (moved.length > 0) {
      snap(
        `Path compression: find(${n}) walked ${[...path, root].join(" → ")}, so ${moved.join(", ")} now ${moved.length > 1 ? "point" : "points"} directly at the root ${root}.`,
      );
    }
    return root;
  };

  snap(
    `Initially every node is its own set: parent[x] = x, ${components} components.`,
  );

  const unions: [string, string][] = [
    ["A", "B"],
    ["C", "D"],
    ["B", "C"],
    ["A", "D"],
    ["E", "F"],
    ["G", "H"],
    ["F", "G"],
    ["A", "H"],
  ];

  for (const [a, b] of unions) {
    const ra = rootOf(a);
    const rb = rootOf(b);
    const prevA = nodeState[ra];
    nodeState[ra] = "current";
    nodeState[rb] = "current";
    snap(`union(${a}, ${b}): find(${a}) = ${ra}, find(${b}) = ${rb}.`);

    // find with path compression, then union by rank
    let x = compress(a);
    let y = compress(b);
    if (x === y) {
      nodeState[x] = prevA ?? "visited";
      snap(
        `${a} and ${b} share the same root (${x}) → already in the same set, nothing to do.`,
      );
      continue;
    }
    if (lookup(rank, x) < lookup(rank, y)) [x, y] = [y, x];
    parent[y] = x;
    if (lookup(rank, x) === lookup(rank, y)) rank[x] = lookup(rank, x) + 1;
    components--;

    nodeState[ra] = "visited";
    nodeState[rb] = "visited";
    for (const id of nodes) {
      if (rootOf(id) === x) nodeState[id] = "visited";
    }
    snap(
      `The tree rooted at ${y} is attached under ${x} (by rank). Components: ${components}.`,
    );
  }

  for (const id of nodes) nodeState[id] = "done";
  snap(
    components === 1
      ? "All nodes in one set: 1 component. The DSU forest is fully assembled."
      : `All unions done: ${components} components remain.`,
  );
  return steps;
}

export default {
  id: "union-find",
  category: "Graphs",
  title: "Union-Find (DSU)",
  subtitle: "Disjoint sets: find with path compression, union by rank",
  complexity: [
    {
      operation: "Find (with path compression)",
      time: "O(α(n)) ≈ O(1)",
      space: "O(1)",
    },
    { operation: "Union (by rank)", time: "O(α(n)) ≈ O(1)", space: "O(1)" },
    { operation: "Space (n elements)", time: "—", space: "O(n)" },
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    "<b>Union-Find</b> (Disjoint Set Union) manages disjoint sets with two operations: <code>find(x)</code> tells which set <code>x</code> belongs to (returns the root of its tree), and <code>union(x, y)</code> merges the two sets. The foundation is a parent array: every node points to its parent, and the root points to itself.",
    "Two optimizations help: <b>path compression</b> (during find, every visited node is attached directly to the root) and union by rank (always attach the shallower tree under the taller one). Together, they make the amortized cost per operation practically constant.",
    "Typical uses: <b>counting components</b> (every successful union decrements the count by one), cycle detection in an undirected graph (if both roots are the same before union, the edge would close a cycle), and Kruskal's minimum spanning tree.",
  ],
  code: {
    javascript: `
class DSU {
  constructor(n) {
    // parent[i] = i: initially every node is its own set
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.components = n;
  }

  find(x) {
    // path compression: attach everyone directly to the root
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  union(x, y) {
    let rx = this.find(x);
    let ry = this.find(y);
    if (rx === ry) return false; // already in the same set

    // by rank: attach the shallower tree under the taller one
    if (this.rank[rx] < this.rank[ry]) [rx, ry] = [ry, rx];
    this.parent[ry] = rx;
    if (this.rank[rx] === this.rank[ry]) this.rank[rx]++;
    this.components--;
    return true;
  }
}
`,
    csharp: `
public class Dsu {
    private readonly int[] parent;
    private readonly int[] rank;
    public int Components { get; private set; }

    public Dsu(int n) {
        parent = new int[n];
        rank = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        Components = n;
    }

    public int Find(int x) {
        // path compression
        if (parent[x] != x) parent[x] = Find(parent[x]);
        return parent[x];
    }

    public bool Union(int x, int y) {
        int rx = Find(x), ry = Find(y);
        if (rx == ry) return false; // already in the same set

        // union by rank
        if (rank[rx] < rank[ry]) (rx, ry) = (ry, rx);
        parent[ry] = rx;
        if (rank[rx] == rank[ry]) rank[rx]++;
        Components--;
        return true;
    }
}
`,
    go: `
type DSU struct {
    parent     []int
    rank       []int
    Components int
}

func NewDSU(n int) *DSU {
    d := &DSU{
        parent:     make([]int, n),
        rank:       make([]int, n),
        Components: n,
    }
    for i := range d.parent {
        d.parent[i] = i // initially every node is its own set
    }
    return d
}

func (d *DSU) Find(x int) int {
    // path compression
    if d.parent[x] != x {
        d.parent[x] = d.Find(d.parent[x])
    }
    return d.parent[x]
}

func (d *DSU) Union(x, y int) bool {
    rx, ry := d.Find(x), d.Find(y)
    if rx == ry {
        return false // already in the same set
    }
    // union by rank
    if d.rank[rx] < d.rank[ry] {
        rx, ry = ry, rx
    }
    d.parent[ry] = rx
    if d.rank[rx] == d.rank[ry] {
        d.rank[rx]++
    }
    d.Components--
    return true
}
`,
  },
  leetcode: [
    {
      num: 547,
      title: "Number of Provinces",
      diff: "medium",
      url: "https://leetcode.com/problems/number-of-provinces/",
    },
    {
      num: 684,
      title: "Redundant Connection",
      diff: "medium",
      url: "https://leetcode.com/problems/redundant-connection/",
    },
    {
      num: 128,
      title: "Longest Consecutive Sequence",
      diff: "medium",
      url: "https://leetcode.com/problems/longest-consecutive-sequence/",
    },
    {
      num: 721,
      title: "Accounts Merge",
      diff: "medium",
      url: "https://leetcode.com/problems/accounts-merge/",
    },
    {
      num: 323,
      title: "Number of Connected Components in an Undirected Graph (premium)",
      diff: "medium",
      url: "https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/",
    },
    {
      num: 1971,
      title: "Find if Path Exists in Graph",
      diff: "easy",
      url: "https://leetcode.com/problems/find-if-path-exists-in-graph/",
    },
  ],
  generateSteps,
} satisfies Topic;
