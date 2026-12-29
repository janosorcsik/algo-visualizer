import type { ArrayState } from "../../components/visualizers/states";
import type { ArrayStep, Topic } from "../../types";
import { get } from "../../lib/get";
const NUMS = [-2, 1, -3, 4, -1, 2, 1, -5, 4];

function generateSteps(): ArrayStep[] {
  const steps: ArrayStep[] = [];
  const nums = NUMS;
  let cur: number | null = null;
  let best: number | null = null;
  let start = 0;
  let bestRange: [number, number] = [0, 0];

  const aux = () => [
    { label: "current sum", value: cur ?? "–" },
    { label: "best", value: best ?? "–" },
  ];

  steps.push({
    values: nums,
    pointers: {},
    aux: aux(),
    message:
      "Goal: find the subarray with the largest sum. Kadane: discard a negative prefix.",
  });

  cur = get(nums, 0);
  best = get(nums, 0);
  steps.push({
    values: nums,
    pointers: { i: 0 },
    window: [0, 0],
    states: { 0: "found" },
    aux: aux(),
    message: `Start with the first element: current sum = best = ${nums[0]}.`,
  });

  for (let i = 1; i < nums.length; i++) {
    if (cur < 0) {
      const discarded: Record<number, ArrayState> = Object.fromEntries(
        Array.from({ length: i - start }, (_, k) => [start + k, "discarded"]),
      );
      steps.push({
        values: nums,
        pointers: { i },
        window: [start, i - 1],
        states: discarded,
        aux: aux(),
        message: `Current sum ${cur} < 0, so it can only hurt us. Discard it; a new subarray starts at ${i}.`,
      });
      cur = 0;
      start = i;
    }

    cur += get(nums, i);

    if (cur > best) {
      best = cur;
      bestRange = [start, i];
      steps.push({
        values: nums,
        pointers: { i },
        window: [start, i],
        states: Object.fromEntries(
          Array.from({ length: i - start + 1 }, (_, k) => [start + k, "found"]),
        ),
        aux: aux(),
        message: `i = ${i}: adding ${nums[i]}, sum = ${cur}. New maximum!`,
      });
    } else {
      steps.push({
        values: nums,
        pointers: { i },
        window: [start, i],
        states: { [i]: "current" },
        aux: aux(),
        message: `i = ${i}: adding ${nums[i]}, sum = ${cur} (best remains ${best}).`,
      });
    }
  }

  steps.push({
    values: nums,
    pointers: {},
    window: bestRange,
    states: Object.fromEntries(
      Array.from({ length: bestRange[1] - bestRange[0] + 1 }, (_, k) => [
        bestRange[0] + k,
        "found",
      ]),
    ),
    aux: [{ label: "best", value: best }],
    message: `Done! The maximum subarray is [${nums.slice(bestRange[0], bestRange[1] + 1).join(",")}], sum ${best}.`,
  });

  return steps;
}

export default {
  id: "kadane",
  category: "Array Patterns",
  title: "Kadane's Algorithm",
  subtitle: "Maximum Subarray: the largest-sum subarray in one pass",
  complexity: [
    { operation: "One pass", time: "O(n)", space: "O(1)" },
    { operation: "Naive (every subarray)", time: "O(n²)", space: "O(1)" },
  ],
  viz: "array",
  description: [
    "<b>Kadane's algorithm</b> finds the contiguous subarray with the largest sum. If the accumulated sum so far is negative, it can only drag down any continuation, so it is better to discard it and restart at the current element.",
    "At each step two values are updated: <code>cur = max(nums[i], cur + nums[i])</code> (the best subarray ending at <i>i</i>) and <code>best = max(best, cur)</code>. This is effectively <b>dynamic programming</b> with O(1) space.",
    '<b>When to use?</b> For "maximum/minimum sum (or product) subarray" problems. Variations: for products you need both min and max (152); for circular arrays the minimum subarray trick helps (918).',
  ],
  code: {
    javascript: `
// Assumes a non-empty array.
function maxSubArray(nums) {
  let cur = nums[0];
  let best = nums[0];

  for (let i = 1; i < nums.length; i++) {
    // Discard negative prefix: restart at nums[i].
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}
`,
    csharp: `
// Assumes a non-empty array.
public int MaxSubArray(int[] nums) {
    int cur = nums[0];
    int best = nums[0];

    for (int i = 1; i < nums.Length; i++) {
        // Discard negative prefix: restart at nums[i].
        cur = Math.Max(nums[i], cur + nums[i]);
        best = Math.Max(best, cur);
    }
    return best;
}
`,
    go: `
// Assumes a non-empty slice.
func maxSubArray(nums []int) int {
    cur, best := nums[0], nums[0]

    for i := 1; i < len(nums); i++ {
        // Discard negative prefix: restart at nums[i].
        if cur < 0 {
            cur = 0
        }
        cur += nums[i]
        if cur > best {
            best = cur
        }
    }
    return best
}
`,
  },
  leetcode: [
    {
      num: 53,
      title: "Maximum Subarray",
      diff: "medium",
      url: "https://leetcode.com/problems/maximum-subarray/",
    },
    {
      num: 152,
      title: "Maximum Product Subarray",
      diff: "medium",
      url: "https://leetcode.com/problems/maximum-product-subarray/",
    },
    {
      num: 918,
      title: "Maximum Sum Circular Subarray",
      diff: "medium",
      url: "https://leetcode.com/problems/maximum-sum-circular-subarray/",
    },
    {
      num: 121,
      title: "Best Time to Buy and Sell Stock",
      diff: "easy",
      url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
    },
    {
      num: 1191,
      title: "K-Concatenation Maximum Sum",
      diff: "medium",
      url: "https://leetcode.com/problems/k-concatenation-maximum-sum/",
    },
    {
      num: 1749,
      title: "Maximum Absolute Sum of Any Subarray",
      diff: "medium",
      url: "https://leetcode.com/problems/maximum-absolute-sum-of-any-subarray/",
    },
  ],
  generateSteps,
} satisfies Topic;
