import { get } from "../../lib/get";
import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import type { Aux, Graph, GraphStep, Topic } from "../../types";
const A = [2, 4, 1, 7];

// Complete binary tree layout (same coordinates as the heap topic).
const GRAPH = {
  width: 560,
  height: 300,
  nodes: {
    0: { x: 280, y: 50 },
    1: { x: 160, y: 145 },
    2: { x: 400, y: 145 },
    3: { x: 95, y: 245 },
    4: { x: 225, y: 245 },
    5: { x: 335, y: 245 },
    6: { x: 465, y: 245 },
  },
  edges: [
    ["0", "1"],
    ["0", "2"],
    ["1", "3"],
    ["1", "4"],
    ["2", "5"],
    ["2", "6"],
  ],
} satisfies Graph;

// Which array range each tree node covers (shown as the sub-label).
const RANGES: Record<string, string> = {
  0: "[0,3]",
  1: "[0,1]",
  2: "[2,3]",
  3: "[0,0]",
  4: "[1,1]",
  5: "[2,2]",
  6: "[3,3]",
};

// Sum stored in each node once built: leaves 3–6 hold a[0..3], parents add up.
const SUMS: number[] = [];
A.forEach((v, i) => {
  SUMS[i + 3] = v;
});
for (let i = 2; i >= 0; i--)
  SUMS[i] = get(SUMS, 2 * i + 1) + get(SUMS, 2 * i + 2);

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const built = new Set<string>();

  const snap = ({
    states = {},
    edges = {},
    aux = [],
    message,
  }: {
    states?: Record<string, GraphNodeState>;
    edges?: Record<string, GraphEdgeState>;
    aux?: Aux[];
    message: string;
  }) => {
    const nodeState: Record<string, GraphNodeState> = {};
    const nodeValues: Record<string, number | string> = {};
    for (const id of Object.keys(GRAPH.nodes)) {
      if (built.has(id)) {
        nodeState[id] = "visited";
        nodeValues[id] = get(SUMS, Number(id));
      } else {
        nodeState[id] = "hidden";
        nodeValues[id] = "";
      }
    }
    Object.assign(nodeState, states);
    steps.push({
      nodeState,
      nodeValues,
      nodeLabels: { ...RANGES },
      edgeState: { ...edges },
      aux: [{ label: "array", value: `[${A.join(", ")}]` }, ...aux],
      message,
    });
  };

  snap({
    message: `Segment tree over [${A.join(", ")}]: every node stores the SUM of an array range (the label next to it). Leaves cover single elements, and the root covers everything.`,
  });

  // Build: fill the leaves first.
  const leaves = ["3", "4", "5", "6"];
  for (const [i, leaf] of leaves.entries()) {
    built.add(leaf);
    snap({
      states: { [leaf]: "current" },
      message: `Leaf ${RANGES[leaf]} stores a single element: a[${i}] = ${A[i]}.`,
    });
  }

  // Internal nodes bottom-up: parent = left child + right child.
  built.add("1");
  snap({
    states: { 1: "current", 3: "frontier", 4: "frontier" },
    edges: { "1-3": "active", "1-4": "active" },
    message: `Internal node ${RANGES[1]} = sum of its children: ${SUMS[3]} + ${SUMS[4]} = ${SUMS[1]}.`,
  });
  built.add("2");
  snap({
    states: { 2: "current", 5: "frontier", 6: "frontier" },
    edges: { "2-5": "active", "2-6": "active" },
    message: `Internal node ${RANGES[2]} = ${SUMS[5]} + ${SUMS[6]} = ${SUMS[2]}.`,
  });
  built.add("0");
  snap({
    states: { 0: "current", 1: "frontier", 2: "frontier" },
    edges: { "0-1": "active", "0-2": "active" },
    message: `Root ${RANGES[0]} = ${SUMS[1]} + ${SUMS[2]} = ${SUMS[0]}, the sum of the whole array. Build done in O(n).`,
  });

  // Query: sum(1, 3) = a[1] + a[2] + a[3], answered from the nodes [1,1] and [2,3].
  const result = get(SUMS, 4) + get(SUMS, 2);
  snap({
    states: { 0: "current" },
    aux: [{ label: "query", value: "sum(1, 3)" }],
    message:
      "Query sum(1,3). Start at the root: [0,3] only PARTIALLY overlaps [1,3], so we must descend into both children.",
  });
  snap({
    states: { 0: "frontier", 1: "current" },
    edges: { "0-1": "active" },
    aux: [
      { label: "query", value: "sum(1, 3)" },
      { label: "sum so far", value: 0 },
    ],
    message:
      "Left child [0,1]: partial overlap with [1,3] again, so descend further.",
  });
  snap({
    states: { 0: "frontier", 1: "frontier", 3: "bad", 4: "done" },
    edges: { "0-1": "active", "1-3": "bad", "1-4": "done" },
    aux: [
      { label: "query", value: "sum(1, 3)" },
      { label: "sum so far", value: get(SUMS, 4) },
    ],
    message: `Leaf [0,0] is DISJOINT from [1,3] → contributes 0. Leaf [1,1] is FULLY inside → take its value ${SUMS[4]} without descending further.`,
  });
  snap({
    states: { 0: "frontier", 4: "done", 2: "done", 3: "bad" },
    edges: { "0-2": "done", "1-4": "done", "1-3": "bad" },
    aux: [
      { label: "query", value: "sum(1, 3)" },
      { label: "sum so far", value: result },
    ],
    message: `Right child [2,3] is FULLY inside [1,3] → take its stored sum ${SUMS[2]} directly. This skip is where the O(log n) speed comes from!`,
  });
  snap({
    states: { 0: "done", 2: "done", 4: "done", 3: "bad" },
    edges: { "0-2": "done", "1-4": "done" },
    aux: [{ label: "result", value: `sum(1, 3) = ${result}` }],
    message: `Done! sum(1,3) = ${SUMS[4]} + ${SUMS[2]} = ${result}. Only O(log n) nodes were touched instead of scanning the array.`,
  });

  return steps;
}

export default {
  id: "segment-tree",
  category: "Trees",
  title: "Segment Tree",
  subtitle:
    "Range queries in O(log n), with every node storing an aggregate of a range",
  complexity: [
    { operation: "Build", time: "O(n)", space: "O(n)" },
    { operation: "Range query", time: "O(log n)", space: "O(1)" },
    { operation: "Point update", time: "O(log n)", space: "O(1)" },
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    "A <b>segment tree</b> stores an aggregate (sum, min, max, …) for <i>ranges</i> of an array: leaves cover single elements, and every internal node covers the union of its children's ranges.",
    "A range query descends from the root with three cases: the node's range is <b>fully inside</b> the query → take its stored value and stop; disjoint → contribute nothing; partial overlap → recurse into both children. Any query decomposes into at most <code>O(log n)</code> node values.",
    "A <b>point update</b> changes one leaf and recomputes the O(log n) ancestors on the path to the root. This makes the segment tree ideal when <i>both</i> updates and range queries must be fast. A plain prefix-sum array answers queries in O(1) but needs O(n) per update. The animation shows the recursive top-down descent. The code below uses the iterative (bottom-up) implementation, which adds up the same nodes: leaves live at indices [n, 2n) of a flat array. This halves the constant factor and avoids recursion overhead.",
  ],
  code: {
    javascript: `
class SegmentTree {
  constructor(a) {
    this.n = a.length;
    this.tree = new Array(2 * this.n).fill(0);
    // Iterative build: leaves live at [n, 2n), parents above them.
    for (let i = 0; i < this.n; i++) this.tree[this.n + i] = a[i];
    for (let i = this.n - 1; i >= 1; i--)
      this.tree[i] = this.tree[2 * i] + this.tree[2 * i + 1];
  }

  update(i, value) {
    let pos = this.n + i;
    this.tree[pos] = value;
    while (pos > 1) {
      pos = Math.floor(pos / 2);
      this.tree[pos] = this.tree[2 * pos] + this.tree[2 * pos + 1];
    }
  }

  // Sum of a[l..r] inclusive.
  query(l, r) {
    let sum = 0;
    for (let lo = this.n + l, hi = this.n + r + 1; lo < hi; lo = Math.floor(lo / 2), hi = Math.floor(hi / 2)) {
      if (lo % 2 === 1) sum += this.tree[lo++];
      if (hi % 2 === 1) sum += this.tree[--hi];
    }
    return sum;
  }
}

const st = new SegmentTree([2, 4, 1, 7]);
st.query(1, 3); // 12
`,
    csharp: `
public class SegmentTree {
    private readonly int n;
    private readonly int[] tree;

    public SegmentTree(int[] a) {
        n = a.Length;
        tree = new int[2 * n];
        // Iterative build: leaves live at [n, 2n), parents above them.
        for (int i = 0; i < n; i++) tree[n + i] = a[i];
        for (int i = n - 1; i >= 1; i--) tree[i] = tree[2 * i] + tree[2 * i + 1];
    }

    public void Update(int i, int value) {
        int pos = n + i;
        tree[pos] = value;
        while (pos > 1) {
            pos /= 2;
            tree[pos] = tree[2 * pos] + tree[2 * pos + 1];
        }
    }

    // Sum of a[l..r] inclusive.
    public int Query(int l, int r) {
        int sum = 0;
        for (int lo = n + l, hi = n + r + 1; lo < hi; lo /= 2, hi /= 2) {
            if (lo % 2 == 1) sum += tree[lo++];
            if (hi % 2 == 1) sum += tree[--hi];
        }
        return sum;
    }
}

// var st = new SegmentTree(new[] { 2, 4, 1, 7 });
// st.Query(1, 3) → 12
`,
    go: `
type SegmentTree struct {
    n    int
    tree []int
}

func NewSegmentTree(a []int) *SegmentTree {
    n := len(a)
    t := &SegmentTree{n: n, tree: make([]int, 2*n)}
    // Iterative build: leaves live at [n, 2n), parents above them.
    for i, v := range a {
        t.tree[n+i] = v
    }
    for i := n - 1; i >= 1; i-- {
        t.tree[i] = t.tree[2*i] + t.tree[2*i+1]
    }
    return t
}

func (t *SegmentTree) Update(i, value int) {
    pos := t.n + i
    t.tree[pos] = value
    for pos > 1 {
        pos /= 2
        t.tree[pos] = t.tree[2*pos] + t.tree[2*pos+1]
    }
}

// Query returns the sum of a[l..r] inclusive.
func (t *SegmentTree) Query(l, r int) int {
    sum := 0
    for lo, hi := t.n+l, t.n+r+1; lo < hi; lo, hi = lo/2, hi/2 {
        if lo%2 == 1 {
            sum += t.tree[lo]
            lo++
        }
        if hi%2 == 1 {
            hi--
            sum += t.tree[hi]
        }
    }
    return sum
}

// st := NewSegmentTree([]int{2, 4, 1, 7})
// st.Query(1, 3) → 12
`,
  },
  leetcode: [
    {
      num: 307,
      title: "Range Sum Query - Mutable",
      diff: "medium",
      url: "https://leetcode.com/problems/range-sum-query-mutable/",
    },
    {
      num: 303,
      title: "Range Sum Query - Immutable",
      diff: "easy",
      url: "https://leetcode.com/problems/range-sum-query-immutable/",
    },
    {
      num: 315,
      title: "Count of Smaller Numbers After Self",
      diff: "hard",
      url: "https://leetcode.com/problems/count-of-smaller-numbers-after-self/",
    },
    {
      num: 218,
      title: "The Skyline Problem",
      diff: "hard",
      url: "https://leetcode.com/problems/the-skyline-problem/",
    },
  ],
  generateSteps,
} satisfies Topic;
