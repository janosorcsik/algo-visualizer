import type { GraphStep, Graph, Topic } from "../../types";
import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import { get } from "../../lib/get";
const NUMS = [1, 2, 3];

// Decision tree for permutations: each node id is the path chosen so far
// ("•" = empty root). At every level we pick one of the still-unused numbers.
const NODE_LABELS: Record<string, string> = {
  "•": "[]",
  1: "[1]",
  2: "[2]",
  3: "[3]",
  12: "[1,2]",
  13: "[1,3]",
  21: "[2,1]",
  23: "[2,3]",
  31: "[3,1]",
  32: "[3,2]",
  123: "[1,2,3]",
  132: "[1,3,2]",
  213: "[2,1,3]",
  231: "[2,3,1]",
  312: "[3,1,2]",
  321: "[3,2,1]",
};

const GRAPH: Graph = {
  directed: true,
  width: 620,
  height: 384,
  r: 26, // larger circles: 3-char ids + 7-char sub-labels need the room
  nodes: {
    "•": { x: 310, y: 48 },
    1: { x: 110, y: 144 },
    2: { x: 310, y: 144 },
    3: { x: 510, y: 144 },
    12: { x: 60, y: 240 },
    13: { x: 160, y: 240 },
    21: { x: 260, y: 240 },
    23: { x: 360, y: 240 },
    31: { x: 460, y: 240 },
    32: { x: 560, y: 240 },
    123: { x: 60, y: 336 },
    132: { x: 160, y: 336 },
    213: { x: 260, y: 336 },
    231: { x: 360, y: 336 },
    312: { x: 460, y: 336 },
    321: { x: 560, y: 336 },
  },
  edges: [
    ["•", "1"],
    ["•", "2"],
    ["•", "3"],
    ["1", "12"],
    ["1", "13"],
    ["2", "21"],
    ["2", "23"],
    ["3", "31"],
    ["3", "32"],
    ["12", "123"],
    ["13", "132"],
    ["21", "213"],
    ["23", "231"],
    ["31", "312"],
    ["32", "321"],
  ],
};

const fmt = (arr: number[]) => `[${arr.join(",")}]`;

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const nodeState: Record<string, GraphNodeState> = {};
  const edgeState: Record<string, GraphEdgeState> = {};
  const results: number[][] = [];
  const path: number[] = [];
  const used = NUMS.map(() => false);

  const idOf = () => (path.length ? path.join("") : "•");

  const snap = (message: string) => {
    steps.push({
      nodeState: { ...nodeState },
      nodeLabels: { ...NODE_LABELS },
      edgeState: { ...edgeState },
      aux: [
        { label: "path", value: fmt(path) },
        {
          label: "permutations",
          value: results.length > 0 ? results.map(fmt).join(" ") : "–",
        },
      ],
      message,
    });
  };

  const dfs = () => {
    const nodeId = idOf();
    nodeState[nodeId] = "current";

    if (path.length === NUMS.length) {
      // Leaf: every number placed exactly once → a complete permutation
      results.push([...path]);
      nodeState[nodeId] = "done";
      snap(`Leaf! All numbers used → permutation ${fmt(path)} recorded.`);
      return;
    }

    const free = NUMS.filter((_, i) => !used[i]);
    snap(
      path.length === 0
        ? `Start at the root with an empty path. Any of ${free.join(", ")} can go first.`
        : `Chose ${path[path.length - 1]} → path = ${fmt(path)}. Still unused: ${free.join(", ")}.`,
    );

    for (let i = 0; i < NUMS.length; i++) {
      if (used[i]) continue; // already in the path → not a valid choice

      // Choose
      used[i] = true;
      path.push(get(NUMS, i));
      const childId = idOf();
      edgeState[`${nodeId}-${childId}`] = "active";

      // Recurse
      nodeState[nodeId] = "frontier";
      dfs();

      // Un-choose
      edgeState[`${nodeId}-${childId}`] = "used";
      path.pop();
      used[i] = false;
      nodeState[nodeId] = "current";
      snap(
        `Un-choose ${NUMS[i]}: pop it from the path and clear its used flag → back at ${fmt(path)}.`,
      );
    }

    nodeState[nodeId] = "visited";
  };

  dfs();
  snap(`Done! ${NUMS.length}! = ${results.length} permutations collected.`);
  return steps;
}

export default {
  id: "permutations",
  category: "Backtracking",
  title: "Permutations",
  subtitle: "All orderings via choose → recurse → un-choose",
  complexity: [
    {
      operation: "Permutations of n elements",
      time: "O(n · n!)",
      space: "O(n)",
    },
    {
      operation: "With duplicates + sort/skip (LC 47)",
      time: "≤ O(n · n!)",
      space: "O(n)",
    },
    { operation: "Next permutation (LC 31)", time: "O(n)", space: "O(1)" },
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    "Permutations use the same choose → recurse → un-choose skeleton as subsets, but the branching is different: at every level we may pick <b>any still-unused number</b>, not just decide about the next one. A <code>used[]</code> boolean array (or a hash set) tracks which numbers are already in the path. The alternative is swap-based backtracking, which swaps <code>nums[i]</code> into the current position and swaps it back afterwards.",
    "The root has <code>n</code> choices, every node below it <code>n−1</code>, and so on, giving <b>n! leaves</b>, each a complete ordering. Since copying each leaf costs O(n), the total is O(n · n!); the recursion stack only needs O(n).",
    "<b>Pitfalls:</b> forget to reset <code>used[i] = false</code> (or to swap back) and entire branches disappear; push <code>path</code> itself instead of a copy and every result mutates later. For inputs with duplicates (LC 47), sort first and skip <code>nums[i] === nums[i-1]</code> when the previous equal value is unused at this level.",
  ],
  code: {
    javascript: `
function permute(nums) {
  const result = [];
  const path = [];
  const used = new Array(nums.length).fill(false);

  const backtrack = () => {
    if (path.length === nums.length) {
      result.push([...path]); // leaf: need a copy!
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;  // already placed → skip

      used[i] = true;         // choose
      path.push(nums[i]);
      backtrack();            // recurse
      path.pop();             // un-choose
      used[i] = false;
    }
  };

  backtrack();
  return result;
}
`,
    csharp: `
public IList<IList<int>> Permute(int[] nums) {
    var result = new List<IList<int>>();
    var path = new List<int>();
    var used = new bool[nums.Length];

    void Backtrack() {
        if (path.Count == nums.Length) {
            result.Add(new List<int>(path)); // leaf: copy!
            return;
        }
        for (int i = 0; i < nums.Length; i++) {
            if (used[i]) continue;  // already placed → skip

            used[i] = true;         // choose
            path.Add(nums[i]);
            Backtrack();            // recurse
            path.RemoveAt(path.Count - 1); // un-choose
            used[i] = false;
        }
    }

    Backtrack();
    return result;
}
`,
    go: `
func permute(nums []int) [][]int {
    result := [][]int{}
    path := []int{}
    used := make([]bool, len(nums))

    var backtrack func()
    backtrack = func() {
        if len(path) == len(nums) {
            result = append(result, append([]int{}, path...)) // copy!
            return
        }
        for i, n := range nums {
            if used[i] {
                continue // already placed → skip
            }
            used[i] = true // choose
            path = append(path, n)
            backtrack()               // recurse
            path = path[:len(path)-1] // un-choose
            used[i] = false
        }
    }

    backtrack()
    return result
}
`,
  },
  leetcode: [
    {
      num: 46,
      title: "Permutations",
      diff: "medium",
      url: "https://leetcode.com/problems/permutations/",
    },
    {
      num: 47,
      title: "Permutations II",
      diff: "medium",
      url: "https://leetcode.com/problems/permutations-ii/",
    },
    {
      num: 31,
      title: "Next Permutation",
      diff: "medium",
      url: "https://leetcode.com/problems/next-permutation/",
    },
    {
      num: 60,
      title: "Permutation Sequence",
      diff: "hard",
      url: "https://leetcode.com/problems/permutation-sequence/",
    },
  ],
  generateSteps,
} satisfies Topic;
