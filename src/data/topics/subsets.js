const NUMS = [1, 2, 3];

// Decision tree: at each level we decide whether to skip (×) or include the next number.
// Left child = skip, right child = include.
const TREE = {
  "{}": ["×1", "1"],
  "×1": ["××", "×2"],
  1: ["1×", "12"],
  "××": ["×××", "××3"],
  "×2": ["×2×", "×23"],
  "1×": ["1××", "1×3"],
  12: ["12×", "123"],
};

const NODE_LABELS = {
  "{}": "{}",
  "×1": "{}",
  1: "{1}",
  "××": "{}",
  "×2": "{2}",
  "1×": "{1}",
  12: "{1,2}",
  "×××": "{}",
  "××3": "{3}",
  "×2×": "{2}",
  "×23": "{2,3}",
  "1××": "{1}",
  "1×3": "{1,3}",
  "12×": "{1,2}",
  123: "{1,2,3}",
};

const GRAPH = {
  directed: true,
  width: 670,
  height: 384,
  r: 26, // larger circles: 3-char ids + long sub-labels need the room
  nodes: {
    // Each parent sits at the mean x of its children; levels share a y.
    "{}": { x: 333, y: 48 },
    "×1": { x: 169, y: 144 },
    1: { x: 497, y: 144 },
    "××": { x: 87, y: 240 },
    "×2": { x: 251, y: 240 },
    "1×": { x: 415, y: 240 },
    12: { x: 579, y: 240 },
    "×××": { x: 46, y: 336 },
    "××3": { x: 128, y: 336 },
    "×2×": { x: 210, y: 336 },
    "×23": { x: 292, y: 336 },
    "1××": { x: 374, y: 336 },
    "1×3": { x: 456, y: 336 },
    "12×": { x: 538, y: 336 },
    123: { x: 620, y: 336 },
  },
  edges: [
    ["{}", "×1"],
    ["{}", "1"],
    ["×1", "××"],
    ["×1", "×2"],
    ["1", "1×"],
    ["1", "12"],
    ["××", "×××"],
    ["××", "××3"],
    ["×2", "×2×"],
    ["×2", "×23"],
    ["1×", "1××"],
    ["1×", "1×3"],
    ["12", "12×"],
    ["12", "123"],
  ],
};

const fmt = (arr) => `{${arr.join(",")}}`;

function generateSteps() {
  const steps = [];
  const nodeState = {};
  const edgeState = {};
  const results = [];
  const path = [];

  const snap = (message) => {
    steps.push({
      nodeState: { ...nodeState },
      nodeLabels: { ...NODE_LABELS },
      edgeState: { ...edgeState },
      aux: [
        {
          label: "subsets",
          value: results.length > 0 ? results.map(fmt).join(" ") : "–",
        },
      ],
      message,
    });
  };

  const dfs = (nodeId, idx) => {
    nodeState[nodeId] = "current";

    if (idx === NUMS.length) {
      // Leaf: path is a complete subset
      results.push([...path]);
      nodeState[nodeId] = "done";
      snap(`Leaf! ${fmt(path)} is added to the results.`);
      return;
    }

    snap(
      idx === 0
        ? `Start from the root: subset is empty. Decision on ${NUMS[idx]}.`
        : `Current subset: ${fmt(path)}. Decision: skip or include ${NUMS[idx]}.`,
    );

    const [excl, incl] = TREE[nodeId];

    // Branch 1: skip NUMS[idx] (nothing to modify)
    edgeState[`${nodeId}-${excl}`] = "active";
    dfs(excl, idx + 1);
    edgeState[`${nodeId}-${excl}`] = "used";

    // Branch 2: include NUMS[idx] (modify → recurse → undo)
    path.push(NUMS[idx]);
    edgeState[`${nodeId}-${incl}`] = "active";
    dfs(incl, idx + 1);
    edgeState[`${nodeId}-${incl}`] = "used";
    path.pop();

    nodeState[nodeId] = "visited";
    snap(`Undo: ${NUMS[idx]} removed, backtracking from node ${nodeId}.`);
  };

  dfs("{}", 0);
  snap(`Done! 2³ = ${results.length} subsets collected from the tree leaves.`);
  return steps;
}

export default {
  id: "subsets",
  category: "Backtracking",
  title: "Backtracking — Subsets",
  subtitle: "Enumerating all subsets with a decision tree",
  badges: ["Modify → recurse → undo", "2ⁿ leaves = 2ⁿ subsets"],
  time: "O(n · 2ⁿ)",
  space: "O(n)",
  complexity: [
    { operation: "Subsets of n elements", time: "O(n · 2ⁿ)", space: "O(n)" },
    {
      operation: "Permutations of n elements",
      time: "O(n · n!)",
      space: "O(n)",
    },
    {
      operation: "With pruning (problem-dependent)",
      time: "< O(2ⁿ) typically",
      space: "O(n)",
    },
  ],
  patterns: [
    "Subsets / Combinations",
    "Permutations",
    "Constraint Satisfaction",
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    "The essence of <b>backtracking</b> is the <b>modify → recurse → undo</b> pattern: add an element to the partial solution (<code>path.push</code>), recurse, then on the way back <b>undo</b> the modification (<code>path.pop</code>) — reusing the same array throughout.",
    "Subset generation is a <b>binary decision tree</b>: at each level we decide about one number — <b>skip</b> (×) or <b>include</b>. The tree has depth <code>n</code>, <code>2ⁿ</code> leaves, and each leaf corresponds to exactly one subset.",
    "The same skeleton works for permutations, combinations, and Combination Sum — only the <i>set of decisions</i> and the <i>pruning condition</i> change. If a branch can provably not lead to a solution, we turn back immediately.",
  ],
  code: {
    javascript: `
function subsets(nums) {
  const result = [];
  const path = []; // the current subset

  const backtrack = (i) => {
    if (i === nums.length) {
      result.push([...path]); // leaf: need a copy!
      return;
    }
    backtrack(i + 1);   // branch 1: skip nums[i]

    path.push(nums[i]); // modify
    backtrack(i + 1);   // branch 2: include nums[i]
    path.pop();         // undo
  };

  backtrack(0);
  return result;
}
`,
    csharp: `
public IList<IList<int>> Subsets(int[] nums) {
    var result = new List<IList<int>>();
    var path = new List<int>(); // the current subset

    void Backtrack(int i) {
        if (i == nums.Length) {
            result.Add(new List<int>(path)); // leaf: copy!
            return;
        }
        Backtrack(i + 1);    // branch 1: skip nums[i]

        path.Add(nums[i]);   // modify
        Backtrack(i + 1);    // branch 2: include nums[i]
        path.RemoveAt(path.Count - 1); // undo
    }

    Backtrack(0);
    return result;
}
`,
    go: `
func subsets(nums []int) [][]int {
    result := [][]int{}
    path := []int{} // the current subset

    var backtrack func(i int)
    backtrack = func(i int) {
        if i == len(nums) {
            result = append(result, append([]int{}, path...)) // copy!
            return
        }
        backtrack(i + 1) // branch 1: skip nums[i]

        path = append(path, nums[i]) // modify
        backtrack(i + 1)             // branch 2: include nums[i]
        path = path[:len(path)-1]    // undo
    }

    backtrack(0)
    return result
}
`,
  },
  leetcode: [
    {
      num: 78,
      title: "Subsets",
      diff: "medium",
      url: "https://leetcode.com/problems/subsets/",
    },
    {
      num: 46,
      title: "Permutations",
      diff: "medium",
      url: "https://leetcode.com/problems/permutations/",
    },
    {
      num: 39,
      title: "Combination Sum",
      diff: "medium",
      url: "https://leetcode.com/problems/combination-sum/",
    },
    {
      num: 77,
      title: "Combinations",
      diff: "medium",
      url: "https://leetcode.com/problems/combinations/",
    },
    {
      num: 90,
      title: "Subsets II",
      diff: "medium",
      url: "https://leetcode.com/problems/subsets-ii/",
    },
    {
      num: 131,
      title: "Palindrome Partitioning",
      diff: "medium",
      url: "https://leetcode.com/problems/palindrome-partitioning/",
    },
  ],
  generateSteps,
};
