import type { GraphStep, Graph, Topic } from "../../types";
import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import { get } from "../../lib/get";
const CANDIDATES = [2, 3, 6, 7]; // sorted!
const TARGET = 7;

// Node id = picks so far joined ("•" = empty root).
// Sub-labels show the remaining target after that node's pick.
const NODE_LABELS: Record<string, string> = {
  "•": "rem 7",
  2: "rem 5",
  3: "rem 4",
  6: "rem 1",
  7: "rem 0",
  22: "rem 3",
  23: "rem 2",
  26: "rem −1",
  33: "rem 1",
  36: "rem −2",
  66: "rem −5",
  222: "rem 1",
  223: "rem 0",
  226: "rem −3",
  233: "rem −1",
  333: "rem −2",
  2222: "rem −1",
};

const GRAPH: Graph = {
  directed: true,
  width: 710,
  height: 436,
  r: 26, // larger circles: the "2222" id barely fit in the default r=20
  nodes: {
    // Each parent sits at the mean x of its children; levels share a y.
    "•": { x: 537, y: 45 },
    2: { x: 333, y: 130 },
    3: { x: 525, y: 130 },
    6: { x: 615, y: 130 },
    7: { x: 675, y: 130 },
    22: { x: 175, y: 215 },
    23: { x: 385, y: 215 },
    26: { x: 440, y: 215 },
    33: { x: 495, y: 215 },
    36: { x: 555, y: 215 },
    66: { x: 615, y: 215 },
    222: { x: 70, y: 300 },
    223: { x: 175, y: 300 },
    226: { x: 280, y: 300 },
    233: { x: 385, y: 300 },
    333: { x: 495, y: 300 },
    2222: { x: 70, y: 385 },
  },
  edges: [
    ["•", "2"],
    ["•", "3"],
    ["•", "6"],
    ["•", "7"],
    ["2", "22"],
    ["2", "23"],
    ["2", "26"],
    ["3", "33"],
    ["3", "36"],
    ["6", "66"],
    ["22", "222"],
    ["22", "223"],
    ["22", "226"],
    ["23", "233"],
    ["33", "333"],
    ["222", "2222"],
  ],
};

const fmt = (arr: number[]) => `[${arr.join(",")}]`;

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const nodeState: Record<string, GraphNodeState> = {};
  const edgeState: Record<string, GraphEdgeState> = {};
  const results: number[][] = [];
  const path: number[] = [];

  const idOf = () => (path.length ? path.join("") : "•");

  const snap = (message: string) => {
    steps.push({
      nodeState: { ...nodeState },
      nodeLabels: { ...NODE_LABELS },
      edgeState: { ...edgeState },
      aux: [
        { label: "path", value: fmt(path) },
        {
          label: "found",
          value: results.length > 0 ? results.map(fmt).join(" ") : "–",
        },
      ],
      message,
    });
  };

  const dfs = (start: number, rem: number) => {
    const nodeId = idOf();
    nodeState[nodeId] = "current";

    if (rem === 0) {
      // Exact hit: the path sums to the target
      results.push([...path]);
      nodeState[nodeId] = "done";
      snap(`Remaining = 0 → ${fmt(path)} sums to ${TARGET}. Recorded!`);
      return;
    }

    snap(
      path.length === 0
        ? `Target ${TARGET}. Try candidates in order; the same number may be reused, so we recurse with the SAME start index.`
        : `Chose ${path[path.length - 1]} → path = ${fmt(path)}, remaining = ${rem}. Try candidates from index ${start} (no going back → no duplicate combinations).`,
    );

    for (let i = start; i < CANDIDATES.length; i++) {
      const c = get(CANDIDATES, i);
      const childId = [...path, c].join("");

      if (c > rem) {
        // Prune before choosing: overshoot, and since candidates are sorted, so would every later one
        nodeState[childId] = "bad";
        edgeState[`${nodeId}-${childId}`] = "bad";
        snap(
          `Prune! ${c} > remaining ${rem} → adding it to ${fmt(path)} would overshoot. Candidates are sorted, so stop this whole level.`,
        );
        break;
      }

      // Choose
      path.push(c);
      edgeState[`${nodeId}-${childId}`] = "active";

      // Recurse: start stays i, so c may be reused
      nodeState[nodeId] = "frontier";
      dfs(i, rem - c);

      // Un-choose
      edgeState[`${nodeId}-${childId}`] = "used";
      path.pop();
      nodeState[nodeId] = "current";
      snap(
        `Un-choose ${c} → back to ${fmt(path)}, remaining resets to ${rem}.`,
      );
    }

    nodeState[nodeId] = "visited";
  };

  dfs(0, TARGET);
  snap(
    `Done! ${results.length} combinations sum to ${TARGET}: ${results.map(fmt).join(" and ")}.`,
  );
  return steps;
}

export default {
  id: "combination-sum",
  category: "Backtracking",
  title: "Combination Sum",
  subtitle: "Reuse allowed, sorted candidates, prune on overshoot",
  complexity: [
    {
      operation: "Combination Sum (T = target, m = min candidate)",
      time: "O(n^(T/m))",
      space: "O(T/m)",
    },
    {
      operation: "Combination Sum II (no reuse, skip duplicates)",
      time: "O(2ⁿ)",
      space: "O(n)",
    },
    {
      operation: "Combinations C(n, k) (LC 77)",
      time: "O(k · C(n,k))",
      space: "O(k)",
    },
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    "Combination Sum is subset-style backtracking with two twists: a candidate <b>may be reused</b> (recurse with the same start index <code>i</code>, not <code>i + 1</code>), and instead of a fixed depth we stop when the remaining target hits 0 (record) or drops below 0 (prune).",
    "The <b>start index</b> is what prevents duplicate combinations: once we move past a candidate, we never pick it again in that branch, so <code>[2,3]</code> is generated but <code>[3,2]</code> is not. Sorting the candidates first makes pruning stronger: the moment one candidate overshoots, every later one will too, so we can <code>break</code> out of the whole level.",
    '<b>Pitfalls:</b> passing <code>i + 1</code> by accident turns it into Combination Sum II (no reuse); forgetting to copy the path at a hit; in LC 40 duplicates must be skipped with <code>candidates[i] === candidates[i-1] &amp;&amp; i &gt; start</code> after sorting. When to use? "All ways to reach a total/quota from a choice set." This is coin-style enumeration where you need the actual combinations, not just a count (counting is DP territory).',
  ],
  code: {
    javascript: `
function combinationSum(candidates, target) {
  candidates.sort((a, b) => a - b); // sorted → early break works
  const result = [];
  const path = [];

  const backtrack = (start, remaining) => {
    if (remaining === 0) {
      result.push([...path]); // exact hit: copy!
      return;
    }
    for (let i = start; i < candidates.length; i++) {
      if (candidates[i] > remaining) break; // prune whole level

      path.push(candidates[i]);       // choose
      backtrack(i, remaining - candidates[i]); // same i → reuse allowed
      path.pop();                     // un-choose
    }
  };

  backtrack(0, target);
  return result;
}
`,
    csharp: `
public IList<IList<int>> CombinationSum(int[] candidates, int target) {
    Array.Sort(candidates); // sorted → early break works
    var result = new List<IList<int>>();
    var path = new List<int>();

    void Backtrack(int start, int remaining) {
        if (remaining == 0) {
            result.Add(new List<int>(path)); // exact hit: copy!
            return;
        }
        for (int i = start; i < candidates.Length; i++) {
            if (candidates[i] > remaining) break; // prune whole level

            path.Add(candidates[i]);          // choose
            Backtrack(i, remaining - candidates[i]); // same i → reuse
            path.RemoveAt(path.Count - 1);    // un-choose
        }
    }

    Backtrack(0, target);
    return result;
}
`,
    go: `
import "sort"

func combinationSum(candidates []int, target int) [][]int {
    sort.Ints(candidates) // sorted → early break works
    result := [][]int{}
    path := []int{}

    var backtrack func(start, remaining int)
    backtrack = func(start, remaining int) {
        if remaining == 0 {
            result = append(result, append([]int{}, path...)) // copy!
            return
        }
        for i := start; i < len(candidates); i++ {
            if candidates[i] > remaining {
                break // prune whole level
            }
            path = append(path, candidates[i])    // choose
            backtrack(i, remaining-candidates[i]) // same i → reuse
            path = path[:len(path)-1]             // un-choose
        }
    }

    backtrack(0, target)
    return result
}
`,
  },
  leetcode: [
    {
      num: 39,
      title: "Combination Sum",
      diff: "medium",
      url: "https://leetcode.com/problems/combination-sum/",
    },
    {
      num: 40,
      title: "Combination Sum II",
      diff: "medium",
      url: "https://leetcode.com/problems/combination-sum-ii/",
    },
    {
      num: 216,
      title: "Combination Sum III",
      diff: "medium",
      url: "https://leetcode.com/problems/combination-sum-iii/",
    },
    {
      num: 77,
      title: "Combinations",
      diff: "medium",
      url: "https://leetcode.com/problems/combinations/",
    },
  ],
  generateSteps,
} satisfies Topic;
