const WEIGHTS = [1, 3, 4, 5];
const VALUES = [1, 4, 5, 7];
const CAP = 7;

function generateSteps() {
  const steps = [];
  const n = WEIGHTS.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(CAP + 1).fill(null));

  const snapshot = () => dp.map((row) => [...row]);

  steps.push({
    grid: snapshot(),
    aux: [
      { label: "weights", value: "[1, 3, 4, 5]" },
      { label: "values", value: "[1, 4, 5, 7]" },
      { label: "capacity", value: CAP },
    ],
    message:
      "Which items should we take to maximize value within a weight limit of 7?",
  });

  // Row 0: with 0 items the value is always 0 — filled in one step.
  for (let c = 0; c <= CAP; c++) dp[0][c] = 0;
  steps.push({
    grid: snapshot(),
    cellState: Object.fromEntries(
      Array.from({ length: CAP + 1 }, (_, c) => [`0,${c}`, "visited"]),
    ),
    aux: [{ label: "formula", value: "dp[0][w] = 0" }],
    message:
      "Base case: with 0 items the achievable value is 0 at any capacity.",
  });

  for (let i = 1; i <= n; i++) {
    const wi = WEIGHTS[i - 1];
    const vi = VALUES[i - 1];

    // Item does not fit (w < weight): copy from above, grouped in one step.
    const copyStates = {};
    for (let c = 0; c < wi && c <= CAP; c++) {
      dp[i][c] = dp[i - 1][c];
      copyStates[`${i},${c}`] = "visited";
      copyStates[`${i - 1},${c}`] = "frontier";
    }
    steps.push({
      grid: snapshot(),
      cellState: { ...copyStates },
      aux: [
        { label: "item", value: `#${i} (weight ${wi}, value ${vi})` },
        {
          label: "formula",
          value: `dp[${i}][w] = dp[${i - 1}][w], if w < ${wi}`,
        },
      ],
      message: `Item ${i}: doesn’t fit at any capacity below ${wi} — copy from above.`,
    });

    // Item fits: skip vs. take, one step per cell.
    for (let c = wi; c <= CAP; c++) {
      const skip = dp[i - 1][c];
      const take = dp[i - 1][c - wi] + vi;
      dp[i][c] = Math.max(skip, take);
      steps.push({
        grid: snapshot(),
        cellState: {
          [`${i},${c}`]: "current",
          [`${i - 1},${c}`]: "frontier",
          [`${i - 1},${c - wi}`]: "frontier",
        },
        aux: [
          { label: "item", value: `#${i} (weight ${wi}, value ${vi})` },
          {
            label: "formula",
            value: `dp[${i}][${c}] = max(${skip}, ${dp[i - 1][c - wi]} + ${vi}) = ${dp[i][c]}`,
          },
        ],
        message: `Capacity ${c}: skip ${skip}, take ${take} → dp[${i}][${c}] = ${dp[i][c]}.`,
      });
    }
  }

  steps.push({
    grid: snapshot(),
    cellState: { [`${n},${CAP}`]: "done" },
    aux: [{ label: "result", value: dp[n][CAP] }],
    message: `Done! Max value: ${dp[n][CAP]} — the items with weight 3 and 4 (values 4 + 5) fit.`,
  });

  return steps;
}

export default {
  id: "knapsack",
  category: "Dynamic Programming",
  title: "0/1 Knapsack Problem",
  subtitle: "Maximum value under a weight limit — each item used at most once",
  badges: ["2D DP table", "Skip or take"],
  time: "O(n·W)",
  space: "O(n·W) → O(W)",
  complexity: [
    { operation: "2D DP table", time: "O(n·W)", space: "O(n·W)" },
    { operation: "1D space-optimized", time: "O(n·W)", space: "O(W)" },
  ],
  patterns: ["0/1 Knapsack", "Subset Sum", "Partition"],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "The <b>0/1 knapsack</b> problem: given <code>n</code> items with weights and values, and a capacity <code>W</code> — select the subset whose total value is maximized while keeping the total weight at most <code>W</code>. Each item is either <b>taken (1)</b> or <b>skipped (0)</b>.",
    "The 2D DP table: <code>dp[i][w]</code> = the maximum value using the first <code>i</code> items with capacity <code>w</code>. For each item there are two choices: <b>skip it</b> (<code>dp[i][w] = dp[i-1][w]</code>), or if it fits, <b>take it</b> (<code>dp[i-1][w-weight] + value</code>) — we take the maximum of the two.",
    "The <b>1D space optimization</b> iterates the weight dimension <b>backwards</b> for each item. The reverse direction guarantees that <code>dp[w - weight]</code> still reflects the state <i>without</i> the current item — preventing an item from being counted twice.",
    'The 0/1 knapsack pattern appears in <b>subset-sum</b>, <b>Partition Equal Subset Sum</b>, <b>Target Sum</b>, and <b>Last Stone Weight II</b>. The key insight: "can I select a subset that exactly reaches a target value or weight?"',
  ],
  code: {
    javascript: `
// 0/1 knapsack: maximum value under a weight limit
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

const w = [1, 3, 4, 5], v = [1, 4, 5, 7];
knapsack(w, v, 7);    // 9
knapsackOpt(w, v, 7); // 9
`,
    csharp: `
// 0/1 knapsack: maximum value under a weight limit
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
`,
    go: `
// 0/1 knapsack: maximum value under a weight limit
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
      num: 698,
      title: "Partition to K Equal Sum Subsets",
      diff: "medium",
      url: "https://leetcode.com/problems/partition-to-k-equal-sum-subsets/",
    },
    {
      num: 879,
      title: "Profitable Schemes",
      diff: "hard",
      url: "https://leetcode.com/problems/profitable-schemes/",
    },
  ],
  generateSteps,
};
