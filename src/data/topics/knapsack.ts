import type { MatrixState } from "../../components/visualizers/states";
import type { MatrixStep, Topic } from "../../types";
import { get } from "../../lib/get";
const WEIGHTS = [1, 2, 3, 5];
const VALUES = [1, 3, 6, 8];
const CAP = 7;

function generateSteps(): MatrixStep[] {
  const steps: MatrixStep[] = [];
  const n = WEIGHTS.length;
  const dp = Array.from({ length: n + 1 }, () =>
    new Array<number | null>(CAP + 1).fill(null),
  );
  const cell = (i: number, j: number) => get(get(dp, i), j);

  // Display grid: row 0 holds the capacities and column 0 the items
  // (weight/value) as headers, dp[i][c] is shown at display cell (i+1, c+1).
  const buildGrid = () => [
    ["w/v", ...get(dp, 0).map((_, c) => c)],
    ...dp.map((row, i) => [
      i === 0 ? "–" : `${WEIGHTS[i - 1]}/${VALUES[i - 1]}`,
      ...row.map((v) => v ?? ""),
    ]),
  ];

  const key = (i: number, c: number) => `${i + 1},${c + 1}`; // dp coords → display coords
  const itemHeader = (i: number) => `${i + 1},0`;
  const capHeader = (c: number) => `0,${c + 1}`;

  const inputs = [
    { label: "weights", value: `[${WEIGHTS.join(", ")}]` },
    { label: "values", value: `[${VALUES.join(", ")}]` },
    { label: "capacity", value: CAP },
  ];

  steps.push({
    grid: buildGrid(),
    aux: inputs,
    message: `Which items should we take to maximize value within capacity ${CAP}? Rows are the items (weight/value), columns the capacities 0–${CAP}.`,
  });

  // Row 0: with 0 items the value is always 0 — filled in one step.
  for (let c = 0; c <= CAP; c++) get(dp, 0)[c] = 0;
  steps.push({
    grid: buildGrid(),
    cellState: Object.fromEntries(
      Array.from({ length: CAP + 1 }, (_, c) => [key(0, c), "visited"]),
    ),
    aux: [...inputs, { label: "formula", value: "dp[0][w] = 0" }],
    message:
      "Base case: with 0 items the achievable value is 0 at any capacity.",
  });

  for (let i = 1; i <= n; i++) {
    const wi = get(WEIGHTS, i - 1);
    const vi = get(VALUES, i - 1);

    // Item does not fit (w < weight): copy from above, grouped in one step.
    const copyStates: Record<string, MatrixState> = { [itemHeader(i)]: "done" };
    for (let c = 0; c < wi && c <= CAP; c++) {
      get(dp, i)[c] = cell(i - 1, c);
      copyStates[key(i, c)] = "visited";
      copyStates[key(i - 1, c)] = "frontier";
    }
    steps.push({
      grid: buildGrid(),
      cellState: copyStates,
      aux: [
        ...inputs,
        { label: "item", value: `#${i} (weight ${wi}, value ${vi})` },
        {
          label: "formula",
          value: `dp[${i}][w] = dp[${i - 1}][w], if w < ${wi}`,
        },
      ],
      message: `Item ${i}: doesn't fit at any capacity below ${wi}, so copy from above.`,
    });

    // Item fits: skip vs. take, one step per cell.
    for (let c = wi; c <= CAP; c++) {
      const skip = cell(i - 1, c)!;
      const take = cell(i - 1, c - wi)! + vi;
      get(dp, i)[c] = Math.max(skip, take);
      steps.push({
        grid: buildGrid(),
        cellState: {
          [key(i, c)]: "current",
          [key(i - 1, c)]: "frontier",
          [key(i - 1, c - wi)]: "frontier",
          [itemHeader(i)]: "done",
          [capHeader(c)]: "done",
        },
        aux: [
          ...inputs,
          { label: "item", value: `#${i} (weight ${wi}, value ${vi})` },
          {
            label: "formula",
            value: `dp[${i}][${c}] = max(${skip}, ${cell(i - 1, c - wi)} + ${vi}) = ${cell(i, c)}`,
          },
        ],
        message: `Capacity ${c}: skip ${skip}, take ${take} → dp[${i}][${c}] = ${cell(i, c)}.`,
      });
    }
  }

  // Walk back from the corner: a value that differs from the row above
  // means that row's item was taken.
  const taken: number[] = [];
  for (let i = n, c = CAP; i > 0; i--) {
    if (cell(i, c) !== cell(i - 1, c)) {
      taken.unshift(i);
      c -= get(WEIGHTS, i - 1);
    }
  }

  steps.push({
    grid: buildGrid(),
    cellState: {
      ...Object.fromEntries(taken.map((i) => [itemHeader(i), "path"])),
      [key(n, CAP)]: "done",
    },
    aux: [...inputs, { label: "result", value: cell(n, CAP)! }],
    message: `Done! Max value: ${cell(n, CAP)}. Take the highlighted items: weights ${taken.map((i) => WEIGHTS[i - 1]).join(" + ")} (values ${taken.map((i) => VALUES[i - 1]).join(" + ")}).`,
  });

  return steps;
}

export default {
  id: "knapsack",
  category: "Dynamic Programming",
  title: "0/1 Knapsack Problem",
  subtitle: "Maximum value under a weight limit, each item used at most once",
  complexity: [
    { operation: "2D tabulation", time: "O(n·W)", space: "O(n·W)" },
    { operation: "1D space-optimized", time: "O(n·W)", space: "O(W)" },
  ],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "The <b>0/1 knapsack</b> problem: given <code>n</code> items with weights and values, and a capacity <code>W</code>, select the subset whose total value is maximized while keeping the total weight at most <code>W</code>. Each item is either taken (1) or skipped (0).",
    "The 2D DP table: <code>dp[i][w]</code> = the maximum value using the first <code>i</code> items with capacity <code>w</code>. For each item there are two choices: <b>skip it</b> (<code>dp[i][w] = dp[i-1][w]</code>), or if it fits, take it (<code>dp[i-1][w-weight] + value</code>). We take the maximum of the two.",
    "The 1D space optimization iterates the weight dimension <b>backwards</b> for each item. The reverse direction guarantees that <code>dp[w - weight]</code> still reflects the state <i>without</i> the current item, so no item is counted twice.",
    "The 0/1 knapsack pattern appears in <b>subset-sum</b>, Partition Equal Subset Sum, Target Sum, and Last Stone Weight II. Each one asks which subset sums are reachable: can a subset hit the target exactly, how many subsets do, or how close can one get?",
  ],
  code: {
    javascript: `
// 0/1 knapsack: maximum value within the capacity
function knapsack(weights, values, capacity) {
  const n = weights.length;
  // dp[i][w] = max value using the first i items with capacity w
  const dp = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      dp[i][w] = dp[i - 1][w]; // skip item i
      if (weights[i - 1] <= w) {
        // Take it if it fits: value from remaining capacity + item's value.
        dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - weights[i - 1]] + values[i - 1]);
      }
    }
  }
  return dp[n][capacity];
}

// Space-optimized 1D (w backwards so the item is not repeated)
function knapsackOpt(weights, values, capacity) {
  const dp = new Array(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    for (let w = capacity; w >= weights[i]; w--) {
      dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);
    }
  }
  return dp[capacity];
}

const w = [1, 2, 3, 5], v = [1, 3, 6, 8];
knapsack(w, v, 7);    // 11
knapsackOpt(w, v, 7); // 11
`,
    csharp: `
// 0/1 knapsack: maximum value within the capacity
public int Knapsack(int[] weights, int[] values, int capacity) {
    int n = weights.Length;
    // dp[i, w] = max value using the first i items with capacity w
    var dp = new int[n + 1, capacity + 1];
    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= capacity; w++) {
            dp[i, w] = dp[i - 1, w]; // skip item i
            if (weights[i - 1] <= w)
                // Take it if it fits: remaining capacity value + item's value.
                dp[i, w] = Math.Max(dp[i, w],
                    dp[i - 1, w - weights[i - 1]] + values[i - 1]);
        }
    }
    return dp[n, capacity];
}

// Space-optimized 1D (w backwards so the item is not repeated)
public int KnapsackOpt(int[] weights, int[] values, int capacity) {
    var dp = new int[capacity + 1];
    for (int i = 0; i < weights.Length; i++)
        for (int w = capacity; w >= weights[i]; w--)
            dp[w] = Math.Max(dp[w], dp[w - weights[i]] + values[i]);
    return dp[capacity];
}

// int[] w = { 1, 2, 3, 5 }, v = { 1, 3, 6, 8 };
// Knapsack(w, v, 7)    → 11
// KnapsackOpt(w, v, 7) → 11
`,
    go: `
// 0/1 knapsack: maximum value within the capacity
func knapsack(weights, values []int, capacity int) int {
    n := len(weights)
    // dp[i][w] = max value using the first i items with capacity w
    dp := make([][]int, n+1)
    for i := range dp {
        dp[i] = make([]int, capacity+1)
    }
    for i := 1; i <= n; i++ {
        for w := 0; w <= capacity; w++ {
            dp[i][w] = dp[i-1][w] // skip item i
            if weights[i-1] <= w {
                // Take it if it fits: remaining capacity value + item's value.
                if v := dp[i-1][w-weights[i-1]] + values[i-1]; v > dp[i][w] {
                    dp[i][w] = v
                }
            }
        }
    }
    return dp[n][capacity]
}

// Space-optimized 1D (w backwards so the item is not repeated)
func knapsackOpt(weights, values []int, capacity int) int {
    dp := make([]int, capacity+1)
    for i, wi := range weights {
        for w := capacity; w >= wi; w-- {
            if v := dp[w-wi] + values[i]; v > dp[w] {
                dp[w] = v
            }
        }
    }
    return dp[capacity]
}

// w, v := []int{1, 2, 3, 5}, []int{1, 3, 6, 8}
// knapsack(w, v, 7)    → 11
// knapsackOpt(w, v, 7) → 11
`,
  },
  leetcode: [
    {
      num: 416,
      title: "Partition Equal Subset Sum",
      diff: "medium",
      url: "https://leetcode.com/problems/partition-equal-subset-sum/",
    },
    {
      num: 494,
      title: "Target Sum",
      diff: "medium",
      url: "https://leetcode.com/problems/target-sum/",
    },
    {
      num: 474,
      title: "Ones and Zeroes",
      diff: "medium",
      url: "https://leetcode.com/problems/ones-and-zeroes/",
    },
    {
      num: 1049,
      title: "Last Stone Weight II",
      diff: "medium",
      url: "https://leetcode.com/problems/last-stone-weight-ii/",
    },
    {
      num: 2915,
      title: "Length of the Longest Subsequence That Sums to Target",
      diff: "medium",
      url: "https://leetcode.com/problems/length-of-the-longest-subsequence-that-sums-to-target/",
    },
    {
      num: 879,
      title: "Profitable Schemes",
      diff: "hard",
      url: "https://leetcode.com/problems/profitable-schemes/",
    },
  ],
  generateSteps,
} satisfies Topic;
