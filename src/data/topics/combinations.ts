import type { GraphStep, Graph, Topic } from "../../types";
import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import { lookup } from "../../lib/get";
const N = 4;
const K = 2;

// Decision tree for C(4,2): at each node we pick the next (larger) element.
// There is no branch starting with 4 — pruning: the first element can be at
// most n − k + 1 = 3, otherwise not enough elements remain.
const TREE: Record<string, string[]> = {
  "•": ["1", "2", "3"],
  1: ["12", "13", "14"],
  2: ["23", "24"],
  3: ["34"],
};

const NODE_LABELS: Record<string, string> = {
  "•": "{}",
  1: "{1}",
  2: "{2}",
  3: "{3}",
  12: "{1,2}",
  13: "{1,3}",
  14: "{1,4}",
  23: "{2,3}",
  24: "{2,4}",
  34: "{3,4}",
};

// Each parent sits at the mean x of its children; levels share a y.
const GRAPH: Graph = {
  directed: true,
  width: 570,
  height: 300,
  r: 26,
  nodes: {
    "•": { x: 355, y: 48 },
    1: { x: 160, y: 144 },
    2: { x: 385, y: 144 },
    3: { x: 520, y: 144 },
    12: { x: 70, y: 240 },
    13: { x: 160, y: 240 },
    14: { x: 250, y: 240 },
    23: { x: 340, y: 240 },
    24: { x: 430, y: 240 },
    34: { x: 520, y: 240 },
  },
  edges: [
    ["•", "1"],
    ["•", "2"],
    ["•", "3"],
    ["1", "12"],
    ["1", "13"],
    ["1", "14"],
    ["2", "23"],
    ["2", "24"],
    ["3", "34"],
  ],
};

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const nodeState: Record<string, GraphNodeState> = {};
  const edgeState: Record<string, GraphEdgeState> = {};
  const results: string[] = [];

  const snap = (message: string) => {
    steps.push({
      nodeState: { ...nodeState },
      nodeLabels: { ...NODE_LABELS },
      edgeState: { ...edgeState },
      aux: [
        {
          label: "combinations",
          value: results.length ? results.join(" ") : "–",
        },
      ],
      message,
    });
  };

  snap(
    `Goal: every k = ${K} element combination of {1..${N}}. Each tree level picks one element, always larger than the previous one, so order never matters.`,
  );

  const dfs = (nodeId: string, depth: number) => {
    nodeState[nodeId] = "current";

    if (depth === K) {
      results.push(lookup(NODE_LABELS, nodeId));
      nodeState[nodeId] = "done";
      snap(
        `Leaf: ${lookup(NODE_LABELS, nodeId)} has ${K} elements. Record it as a combination.`,
      );
      return;
    }

    if (nodeId === "•") {
      snap(
        `Start at the empty set. Note the pruning: no branch starts with 4, because the first element can be at most n − k + 1 = ${N - K + 1}.`,
      );
    } else {
      snap(
        `${lookup(NODE_LABELS, nodeId)}: extend it only with elements larger than ${nodeId.slice(-1)}. This avoids duplicates like {2,1}.`,
      );
    }

    for (const child of lookup(TREE, nodeId)) {
      edgeState[`${nodeId}-${child}`] = "active";
      nodeState[nodeId] = "frontier";
      dfs(child, depth + 1);
      edgeState[`${nodeId}-${child}`] = "used";
      nodeState[nodeId] = "current";
    }

    nodeState[nodeId] = "visited";
    snap(
      nodeId === "•"
        ? `${lookup(NODE_LABELS, nodeId)}: every first element explored. The search is complete.`
        : `${lookup(NODE_LABELS, nodeId)}: all extensions explored. Backtrack to the parent.`,
    );
  };

  dfs("•", 0);

  snap(
    `Done! C(${N},${K}) = ${results.length} combinations: ${results.join(" ")}.`,
  );

  return steps;
}

export default {
  id: "combinations",
  category: "Backtracking",
  title: "Combinations",
  subtitle: "Choose k of n elements, always extending with a larger element",
  complexity: [
    {
      operation: "Full enumeration",
      time: "O(k · C(n,k))",
      space: "O(k) recursion",
    },
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    "<b>Combinations</b> pick <code>k</code> elements out of <code>n</code> where <i>order does not matter</i>: {1,2} and {2,1} are the same. To avoid duplicates, only ever extend the current set with elements larger than the last chosen one.",
    "This yields a decision tree where each level adds one element and every leaf at depth <code>k</code> is a valid combination. Compare with <b>subsets</b> (skip/include every element → 2ⁿ leaves) and permutations (order matters → n! leaves); here we get exactly <code>C(n,k)</code> leaves.",
    "<b>Pruning:</b> if fewer elements remain than we still need, the branch cannot succeed. For example, with n = 4, k = 2 no branch starts with 4, because the first element can be at most <code>n − k + 1 = 3</code>. This pruning turns a naive search into an efficient one.",
  ],
  code: {
    javascript: `
function combine(n, k) {
  const result = [];
  const path = [];

  function backtrack(start) {
    if (path.length === k) {
      result.push([...path]);
      return;
    }
    // Pruning: i can be at most n - (k - path.length) + 1,
    // otherwise not enough elements remain.
    for (let i = start; i <= n - (k - path.length) + 1; i++) {
      path.push(i);       // choose
      backtrack(i + 1);   // explore with larger elements only
      path.pop();         // un-choose (backtrack)
    }
  }

  backtrack(1);
  return result;
}

combine(4, 2); // [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]
`,
    csharp: `
public IList<IList<int>> Combine(int n, int k) {
    var result = new List<IList<int>>();
    var path = new List<int>();

    void Backtrack(int start) {
        if (path.Count == k) {
            result.Add(new List<int>(path));
            return;
        }
        // Pruning: stop when not enough elements remain.
        for (int i = start; i <= n - (k - path.Count) + 1; i++) {
            path.Add(i);                   // choose
            Backtrack(i + 1);              // explore with larger elements only
            path.RemoveAt(path.Count - 1); // un-choose (backtrack)
        }
    }

    Backtrack(1);
    return result;
}

// Combine(4, 2) → [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]
`,
    go: `
func combine(n, k int) [][]int {
    result := [][]int{}
    path := []int{}

    var backtrack func(start int)
    backtrack = func(start int) {
        if len(path) == k {
            result = append(result, append([]int{}, path...))
            return
        }
        // Pruning: stop when not enough elements remain.
        for i := start; i <= n-(k-len(path))+1; i++ {
            path = append(path, i)    // choose
            backtrack(i + 1)          // explore with larger elements only
            path = path[:len(path)-1] // un-choose (backtrack)
        }
    }

    backtrack(1)
    return result
}

// combine(4, 2) → [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]
`,
  },
  leetcode: [
    {
      num: 77,
      title: "Combinations",
      diff: "medium",
      url: "https://leetcode.com/problems/combinations/",
    },
    {
      num: 78,
      title: "Subsets",
      diff: "medium",
      url: "https://leetcode.com/problems/subsets/",
    },
    {
      num: 90,
      title: "Subsets II",
      diff: "medium",
      url: "https://leetcode.com/problems/subsets-ii/",
    },
    {
      num: 216,
      title: "Combination Sum III",
      diff: "medium",
      url: "https://leetcode.com/problems/combination-sum-iii/",
    },
  ],
  generateSteps,
} satisfies Topic;
