import type { MatrixState } from "../../components/visualizers/states";
import type { MatrixStep, Topic } from "../../types";
import { get } from "../../lib/get";
const NUMS = [10, 9, 2, 5, 3, 7, 101, 18];

// 3-row grid: index header, the input values, and the dp table aligned below.
const makeGrid = (dp: readonly (number | null)[]) => [
  ["i", ...NUMS.map((_, i) => i)],
  ["nums", ...NUMS],
  ["dp", ...dp.map((v) => v ?? "")],
];

// Column 0 holds the row labels, so value index i lives at column i + 1.
const numsCell = (i: number) => `1,${i + 1}`;
const dpCell = (i: number) => `2,${i + 1}`;

function generateSteps(): MatrixStep[] {
  const steps: MatrixStep[] = [];
  const n = NUMS.length;
  const dp = new Array<number>(n).fill(1);
  const prev = new Array<number>(n).fill(-1); // predecessor chosen for each index

  steps.push({
    grid: makeGrid(new Array<null>(n).fill(null)),
    cellState: {},
    message:
      "Find the length of the longest increasing subsequence (LIS) in this array.",
  });

  steps.push({
    grid: makeGrid(dp),
    cellState: Object.fromEntries(NUMS.map((_, i) => [dpCell(i), "visited"])),
    message:
      "Initially dp[i] = 1: every element is an increasing subsequence of length 1 by itself.",
  });

  for (let i = 1; i < n; i++) {
    const smaller: number[] = [];
    for (let j = 0; j < i; j++) {
      if (get(NUMS, j) < get(NUMS, i)) smaller.push(j);
    }

    if (smaller.length === 0) {
      steps.push({
        grid: makeGrid(dp),
        cellState: { [numsCell(i)]: "current", [dpCell(i)]: "done" },
        message: `i=${i} (${NUMS[i]}): no smaller element before it, so dp[${i}] stays 1.`,
      });
      continue;
    }

    // Step 1: scan predecessors smaller than nums[i] (j loop)
    const scan: Record<string, MatrixState> = { [numsCell(i)]: "current" };
    for (const j of smaller) {
      scan[numsCell(j)] = "frontier";
      scan[dpCell(j)] = "frontier";
    }
    steps.push({
      grid: makeGrid(dp),
      cellState: scan,
      aux: [{ label: "smaller predecessors (j)", value: smaller.join(", ") }],
      message: `i=${i} (${NUMS[i]}): any subsequence ending at j < i with nums[j] < ${NUMS[i]} can be extended.`,
    });

    // Step 2: dp[i] = max(dp[j]) + 1 among smaller predecessors
    let bestJ = get(smaller, 0);
    for (const j of smaller) {
      if (get(dp, j) > get(dp, bestJ)) bestJ = j;
    }
    dp[i] = get(dp, bestJ) + 1;
    prev[i] = bestJ;
    steps.push({
      grid: makeGrid(dp),
      cellState: {
        [numsCell(i)]: "current",
        [numsCell(bestJ)]: "path",
        [dpCell(bestJ)]: "path",
        [dpCell(i)]: "done",
      },
      aux: [
        { label: "formula", value: `dp[${i}] = dp[${bestJ}] + 1 = ${dp[i]}` },
      ],
      message: `dp[${i}] = ${dp[i]}: best extension after j=${bestJ} (${NUMS[bestJ]}).`,
    });
  }

  // The answer is the maximum of the dp array
  let maxI = 0;
  for (let i = 1; i < n; i++) {
    if (get(dp, i) > get(dp, maxI)) maxI = i;
  }
  steps.push({
    grid: makeGrid(dp),
    cellState: { [numsCell(maxI)]: "current", [dpCell(maxI)]: "path" },
    aux: [{ label: "max", value: `dp[${maxI}] = ${dp[maxI]}` }],
    message: `The answer is the maximum of dp: ${dp[maxI]}, at i=${maxI} (${NUMS[maxI]}).`,
  });

  // Trace back: follow the predecessors to find the actual LIS elements
  const lisIdx: number[] = [];
  for (let j = maxI; j !== -1; j = get(prev, j)) lisIdx.unshift(j);
  const found: Record<string, MatrixState> = {};
  for (const idx of lisIdx) {
    found[numsCell(idx)] = "path";
    found[dpCell(idx)] = "done";
  }
  steps.push({
    grid: makeGrid(dp),
    cellState: found,
    aux: [
      { label: "LIS", value: `[${lisIdx.map((idx) => NUMS[idx]).join(", ")}]` },
    ],
    message: `Done! Following the predecessors back from i=${maxI} gives the LIS of length ${dp[maxI]}: [${lisIdx.map((idx) => NUMS[idx]).join(", ")}].`,
  });

  return steps;
}

export default {
  id: "longest-increasing-subsequence",
  category: "Dynamic Programming",
  title: "Longest Increasing Subsequence",
  subtitle: "The length of the longest strictly increasing subsequence",
  complexity: [
    { operation: "O(n²) DP", time: "O(n²)", space: "O(n)" },
    {
      operation: "Patience sorting (binary search)",
      time: "O(n log n)",
      space: "O(n)",
    },
  ],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "The <b>O(n²) DP</b> definition: <code>dp[i]</code> is the length of the longest increasing subsequence that ends at index <code>i</code>. For every <code>i</code> we scan all <code>j &lt; i</code> where <code>nums[j] &lt; nums[i]</code>, and <code>dp[i] = max(dp[i], dp[j] + 1)</code>. The answer is the maximum of <code>dp</code>.",
    "The <b>O(n log n) patience sorting</b> approach maintains a <code>tails</code> array: <code>tails[k]</code> is the smallest tail element among all increasing subsequences of length <code>k+1</code> seen so far. For each number we binary-search its position and either replace or extend. The length of <code>tails</code> is the LIS length.",
    "The <code>tails</code> array is always sorted (which is why binary search works), but it does <b>not store the actual LIS</b>. It is only used to compute the length. To reconstruct the concrete subsequence, a predecessor array must be maintained alongside the DP table.",
    "LIS is a <b>building block</b> for many other problems: longest bitonic subsequence, number of LISs, Russian Doll Envelopes (sort by one dimension, LIS on the other), and the patience sorting card game itself.",
  ],
  code: {
    javascript: `
// LIS: O(n^2) DP — dp[i] = longest increasing subsequence ending at i
function lisDP(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  const dp = new Array(n).fill(1); // every element is length 1 on its own
  let best = 1;
  for (let i = 1; i < n; i++) {
    for (let j = 0; j < i; j++) {
      // If nums[j] is smaller, the i-th element can extend the subsequence ending at j.
      if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
    }
    best = Math.max(best, dp[i]);
  }
  return best;
}

// O(n log n): patience sorting with binary search
function lisFast(nums) {
  const tails = []; // tails[k] = smallest tail for a subsequence of length k+1
  for (const x of nums) {
    let lo = 0, hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1; else hi = mid;
    }
    tails[lo] = x; // extend or replace
  }
  return tails.length;
}

const nums = [10, 9, 2, 5, 3, 7, 101, 18];
lisDP(nums);   // 4
lisFast(nums); // 4
`,
    csharp: `
// LIS: O(n^2) DP — dp[i] = longest increasing subsequence ending at i
public int LengthOfLIS(int[] nums) {
    int n = nums.Length;
    if (n == 0) return 0;
    var dp = new int[n];
    Array.Fill(dp, 1); // every element is length 1 on its own
    int best = 1;
    for (int i = 1; i < n; i++) {
        for (int j = 0; j < i; j++)
            // If nums[j] is smaller, it can extend the subsequence ending at j.
            if (nums[j] < nums[i])
                dp[i] = Math.Max(dp[i], dp[j] + 1);
        best = Math.Max(best, dp[i]);
    }
    return best;
}

// O(n log n): patience sorting with binary search
public int LengthOfLISFast(int[] nums) {
    var tails = new List<int>(); // tails[k] = smallest tail for length k+1
    foreach (int x in nums) {
        int lo = 0, hi = tails.Count;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (tails[mid] < x) lo = mid + 1; else hi = mid;
        }
        if (lo == tails.Count) tails.Add(x); // extend
        else tails[lo] = x;                  // replace
    }
    return tails.Count;
}

// var nums = new[] { 10, 9, 2, 5, 3, 7, 101, 18 };
// LengthOfLIS(nums)     → 4
// LengthOfLISFast(nums) → 4
`,
    go: `
import "sort"

// LIS: O(n^2) DP — dp[i] = longest increasing subsequence ending at i
func lisDP(nums []int) int {
    n := len(nums)
    if n == 0 {
        return 0
    }
    dp := make([]int, n)
    for i := range dp {
        dp[i] = 1 // every element is length 1 on its own
    }
    best := 1
    for i := 1; i < n; i++ {
        for j := 0; j < i; j++ {
            // If nums[j] is smaller, it can extend the subsequence ending at j.
            if nums[j] < nums[i] && dp[j]+1 > dp[i] {
                dp[i] = dp[j] + 1
            }
        }
        if dp[i] > best {
            best = dp[i]
        }
    }
    return best
}

// O(n log n): patience sorting with binary search
func lisFast(nums []int) int {
    tails := []int{} // tails[k] = smallest tail for length k+1
    for _, x := range nums {
        pos := sort.SearchInts(tails, x)
        if pos == len(tails) {
            tails = append(tails, x) // extend
        } else {
            tails[pos] = x // replace
        }
    }
    return len(tails)
}

// nums := []int{10, 9, 2, 5, 3, 7, 101, 18}
// lisDP(nums)   → 4
// lisFast(nums) → 4
`,
  },
  leetcode: [
    {
      num: 300,
      title: "Longest Increasing Subsequence",
      diff: "medium",
      url: "https://leetcode.com/problems/longest-increasing-subsequence/",
    },
    {
      num: 673,
      title: "Number of Longest Increasing Subsequence",
      diff: "medium",
      url: "https://leetcode.com/problems/number-of-longest-increasing-subsequence/",
    },
    {
      num: 646,
      title: "Maximum Length of Pair Chain",
      diff: "medium",
      url: "https://leetcode.com/problems/maximum-length-of-pair-chain/",
    },
    {
      num: 368,
      title: "Largest Divisible Subset",
      diff: "medium",
      url: "https://leetcode.com/problems/largest-divisible-subset/",
    },
    {
      num: 354,
      title: "Russian Doll Envelopes",
      diff: "hard",
      url: "https://leetcode.com/problems/russian-doll-envelopes/",
    },
    {
      num: 1964,
      title: "Find the Longest Valid Obstacle Course at Each Position",
      diff: "hard",
      url: "https://leetcode.com/problems/find-the-longest-valid-obstacle-course-at-each-position/",
    },
  ],
  generateSteps,
} satisfies Topic;
