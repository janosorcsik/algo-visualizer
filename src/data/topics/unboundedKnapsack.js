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
      "Unbounded knapsack: same items as the 0/1 version, but each item can be taken ANY number of times.",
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

    // Item fits: skip vs. take — but "take" reads from the SAME row (item stays available).
    for (let c = wi; c <= CAP; c++) {
      const skip = dp[i - 1][c];
      const take = dp[i][c - wi] + vi;
      dp[i][c] = Math.max(skip, take);
      steps.push({
        grid: snapshot(),
        cellState: {
          [`${i},${c}`]: "current",
          [`${i - 1},${c}`]: "frontier",
          // KEY DIFFERENCE vs 0/1: the take-source is in the SAME row —
          // after taking item i it is still available.
          [`${i},${c - wi}`]: "frontier",
        },
        aux: [
          { label: "item", value: `#${i} (weight ${wi}, value ${vi})` },
          {
            label: "formula",
            value: `dp[${i}][${c}] = max(${skip}, ${dp[i][c - wi]} + ${vi}) = ${dp[i][c]}`,
          },
        ],
        message: `Capacity ${c}: skip ${skip}, take ${take} (source in the SAME row — item ${i} can be reused) → dp[${i}][${c}] = ${dp[i][c]}.`,
      });
    }
  }

  steps.push({
    grid: snapshot(),
    cellState: { [`${n},${CAP}`]: "done" },
    aux: [{ label: "result", value: dp[n][CAP] }],
    message: `Done! Max value: ${dp[n][CAP]} — e.g. weight 3 + weight 4 (4 + 5), or take the weight-1 item repeatedly where it helps.`,
  });

  return steps;
}

export default {
  id: "unbounded-knapsack",
  category: "Dynamic Programming",
  title: "Unbounded Knapsack",
  subtitle: "Maximum value under a weight limit — items can repeat",
  badges: ["2D DP table", "Reuse allowed"],
  time: "O(n·W)",
  space: "O(n·W) → O(W)",
  complexity: [
    { operation: "2D DP table", time: "O(n·W)", space: "O(n·W)" },
    { operation: "1D space-optimized", time: "O(n·W)", space: "O(W)" },
  ],
  patterns: ["Unbounded Knapsack", "Coin Change", "Rod Cutting"],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "The <b>unbounded knapsack</b> is the 0/1 knapsack's sibling: same weights, values and capacity — but every item may be taken <b>any number of times</b>.",
    "Only <i>one index</i> changes in the recurrence. 0/1: <code>dp[i][w] = max(dp[i-1][w], dp[i-1][w-weight] + value)</code>. Unbounded: <code>dp[i][w] = max(dp[i-1][w], <b>dp[i][w-weight]</b> + value)</code> — the take-branch reads from the <b>same row</b>, because after taking item <code>i</code> it is still available.",
    "In the 1D version this flips the loop direction: 0/1 iterates capacity <b>backwards</b> (to avoid reuse), unbounded iterates <b>forwards</b> (to allow reuse). One arrow in the table — one loop direction in the code.",
    "This is exactly the structure of <b>Coin Change</b> (fewest/most coins, unlimited supply), <b>Coin Change II</b> (count the ways) and <b>rod cutting</b>.",
  ],
  code: {
    javascript: `
// Unbounded knapsack: each item can be taken any number of times
function unboundedKnapsack(weights, values, capacity) {
  const n = weights.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      dp[i][w] = dp[i - 1][w]; // skip item i
      if (weights[i - 1] <= w) {
        // Take it — from the SAME row, so item i stays available.
        dp[i][w] = Math.max(dp[i][w], dp[i][w - weights[i - 1]] + values[i - 1]);
      }
    }
  }
  return dp[n][capacity];
}

// Space-optimized 1D (w FORWARDS — reuse is exactly what we want)
function unboundedKnapsackOpt(weights, values, capacity) {
  const dp = new Array(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    for (let w = weights[i]; w <= capacity; w++) {
      dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);
    }
  }
  return dp[capacity];
}

const w = [1, 3, 4, 5], v = [1, 4, 5, 7];
unboundedKnapsack(w, v, 7);    // 9
unboundedKnapsackOpt(w, v, 7); // 9
`,
    csharp: `
// Unbounded knapsack: each item can be taken any number of times
public int UnboundedKnapsack(int[] weights, int[] values, int capacity) {
    int n = weights.Length;
    var dp = new int[n + 1, capacity + 1];
    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= capacity; w++) {
            dp[i, w] = dp[i - 1, w]; // skip item i
            if (weights[i - 1] <= w)
                // Take it — from the SAME row, so item i stays available.
                dp[i, w] = Math.Max(dp[i, w],
                    dp[i, w - weights[i - 1]] + values[i - 1]);
        }
    }
    return dp[n, capacity];
}

// Space-optimized 1D (w FORWARDS — reuse is exactly what we want)
public int UnboundedKnapsackOpt(int[] weights, int[] values, int capacity) {
    var dp = new int[capacity + 1];
    for (int i = 0; i < weights.Length; i++)
        for (int w = weights[i]; w <= capacity; w++)
            dp[w] = Math.Max(dp[w], dp[w - weights[i]] + values[i]);
    return dp[capacity];
}
`,
    go: `
// Unbounded knapsack: each item can be taken any number of times
func unboundedKnapsack(weights, values []int, capacity int) int {
    n := len(weights)
    dp := make([][]int, n+1)
    for i := range dp {
        dp[i] = make([]int, capacity+1)
    }
    for i := 1; i <= n; i++ {
        for w := 0; w <= capacity; w++ {
            dp[i][w] = dp[i-1][w] // skip item i
            if weights[i-1] <= w {
                // Take it — from the SAME row, so item i stays available.
                if v := dp[i][w-weights[i-1]] + values[i-1]; v > dp[i][w] {
                    dp[i][w] = v
                }
            }
        }
    }
    return dp[n][capacity]
}

// Space-optimized 1D (w FORWARDS — reuse is exactly what we want)
func unboundedKnapsackOpt(weights, values []int, capacity int) int {
    dp := make([]int, capacity+1)
    for i, wi := range weights {
        for w := wi; w <= capacity; w++ {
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
      num: 322,
      title: "Coin Change",
      diff: "medium",
      url: "https://leetcode.com/problems/coin-change/",
    },
    {
      num: 518,
      title: "Coin Change II",
      diff: "medium",
      url: "https://leetcode.com/problems/coin-change-ii/",
    },
    {
      num: 279,
      title: "Perfect Squares",
      diff: "medium",
      url: "https://leetcode.com/problems/perfect-squares/",
    },
    {
      num: 983,
      title: "Minimum Cost For Tickets",
      diff: "medium",
      url: "https://leetcode.com/problems/minimum-cost-for-tickets/",
    },
  ],
  generateSteps,
};
