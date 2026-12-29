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
    message: `Unbounded knapsack: same items as the 0/1 version, but each item can be taken ANY number of times. Rows are the items (weight/value), columns the capacities 0–${CAP}.`,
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

    // Item fits: skip vs. take — but "take" reads from the SAME row (item stays available).
    for (let c = wi; c <= CAP; c++) {
      const skip = cell(i - 1, c)!;
      const take = cell(i, c - wi)! + vi;
      get(dp, i)[c] = Math.max(skip, take);
      steps.push({
        grid: buildGrid(),
        cellState: {
          [key(i, c)]: "current",
          [key(i - 1, c)]: "frontier",
          // KEY DIFFERENCE vs 0/1: the take-source is in the SAME row —
          // after taking item i it is still available.
          [key(i, c - wi)]: "frontier",
          [itemHeader(i)]: "done",
          [capHeader(c)]: "done",
        },
        aux: [
          ...inputs,
          { label: "item", value: `#${i} (weight ${wi}, value ${vi})` },
          {
            label: "formula",
            value: `dp[${i}][${c}] = max(${skip}, ${cell(i, c - wi)} + ${vi}) = ${cell(i, c)}`,
          },
        ],
        message: `Capacity ${c}: skip ${skip}, take ${take} (source in the SAME row: item ${i} can be reused) → dp[${i}][${c}] = ${cell(i, c)}.`,
      });
    }
  }

  // Walk back from the corner: a value that differs from the row above
  // means that row's item was taken — stay in the row, it may be taken again.
  const taken: number[] = [];
  for (let i = n, c = CAP; i > 0;) {
    if (cell(i, c) === cell(i - 1, c)) {
      i--;
    } else {
      taken.unshift(i);
      c -= get(WEIGHTS, i - 1);
    }
  }

  // 0/1 answer for the same input, to show what reuse buys.
  const zeroOne = new Array<number>(CAP + 1).fill(0);
  WEIGHTS.forEach((w, i) => {
    for (let c = CAP; c >= w; c--) {
      zeroOne[c] = Math.max(
        get(zeroOne, c),
        get(zeroOne, c - w) + get(VALUES, i),
      );
    }
  });

  steps.push({
    grid: buildGrid(),
    cellState: {
      ...Object.fromEntries(taken.map((i) => [itemHeader(i), "path"])),
      [key(n, CAP)]: "done",
    },
    aux: [...inputs, { label: "result", value: cell(n, CAP)! }],
    message: `Done! Max value: ${cell(n, CAP)}, from the highlighted items: weights ${taken.map((i) => WEIGHTS[i - 1]).join(" + ")} (values ${taken.map((i) => VALUES[i - 1]).join(" + ")}). ${
      cell(n, CAP)! > get(zeroOne, CAP)
        ? `Without reuse, the 0/1 version only reaches ${zeroOne[CAP]}.`
        : "Here the 0/1 version reaches the same value."
    }`,
  });

  return steps;
}

export default {
  id: "unbounded-knapsack",
  category: "Dynamic Programming",
  title: "Unbounded Knapsack",
  subtitle: "Maximum value under a weight limit, where items can repeat",
  complexity: [
    { operation: "2D tabulation", time: "O(n·W)", space: "O(n·W)" },
    { operation: "1D space-optimized", time: "O(n·W)", space: "O(W)" },
  ],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "The <b>unbounded knapsack</b> is the 0/1 knapsack's sibling: same weights, values and capacity, but every item may be taken any number of times.",
    "Only <i>one index</i> changes in the recurrence. 0/1: <code>dp[i][w] = max(dp[i-1][w], dp[i-1][w-weight] + value)</code>. Unbounded: <code>dp[i][w] = max(dp[i-1][w], <b>dp[i][w-weight]</b> + value)</code>. The take-branch reads from the same row, because after taking item <code>i</code> it is still available.",
    "In the 1D version this flips the loop direction: 0/1 iterates capacity <b>backwards</b> (to avoid reuse), unbounded iterates forwards (to allow reuse). One arrow in the table corresponds to one loop direction in the code.",
    "This is exactly the structure of <b>Coin Change</b> (fewest coins, unlimited supply), Coin Change II (count the ways) and rod cutting. The sibling topic <b>Coin Change</b> covers those two questions on a 1D table; this topic maximizes value with unlimited reuse.",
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

const w = [1, 2, 3, 5], v = [1, 3, 6, 8];
unboundedKnapsack(w, v, 7);    // 13
unboundedKnapsackOpt(w, v, 7); // 13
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

// int[] w = { 1, 2, 3, 5 }, v = { 1, 3, 6, 8 };
// UnboundedKnapsack(w, v, 7)    → 13
// UnboundedKnapsackOpt(w, v, 7) → 13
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

// w, v := []int{1, 2, 3, 5}, []int{1, 3, 6, 8}
// unboundedKnapsack(w, v, 7)    → 13
// unboundedKnapsackOpt(w, v, 7) → 13
`,
  },
  leetcode: [
    {
      num: 343,
      title: "Integer Break",
      diff: "medium",
      url: "https://leetcode.com/problems/integer-break/",
    },
    {
      num: 1449,
      title: "Form Largest Integer With Digits That Add up to Target",
      diff: "hard",
      url: "https://leetcode.com/problems/form-largest-integer-with-digits-that-add-up-to-target/",
    },
    {
      num: 2312,
      title: "Selling Pieces of Wood",
      diff: "hard",
      url: "https://leetcode.com/problems/selling-pieces-of-wood/",
    },
  ],
  generateSteps,
} satisfies Topic;
