import type { ArrayState } from "../../components/visualizers/states";
import type { ArrayStep, Topic } from "../../types";
import { get } from "../../lib/get";
const NUMS = [3, 1, 4, 1, 5, 9, 2, 6];

function generateSteps(): ArrayStep[] {
  const steps: ArrayStep[] = [];
  const n = NUMS.length;
  const prefix = new Array<number | null>(n + 1).fill(null);

  steps.push({
    values: [...prefix],
    pointers: {},
    aux: [{ label: "nums", value: `[${NUMS.join(",")}]` }],
    message: `Goal: build a prefix array from [${NUMS.join(",")}] so that any range sum is O(1).`,
  });

  prefix[0] = 0;
  steps.push({
    values: [...prefix],
    pointers: { i: 0 },
    states: { 0: "current" },
    aux: [{ label: "nums", value: `[${NUMS.join(",")}]` }],
    message:
      "prefix[0] = 0: the empty prefix sums to zero. Everything builds from here.",
  });

  for (let i = 1; i <= n; i++) {
    prefix[i] = prefix[i - 1]! + get(NUMS, i - 1);
    const states: Record<number, ArrayState> = { [i]: "current" };
    for (let k = 0; k < i; k++) states[k] = "done";
    steps.push({
      values: [...prefix],
      pointers: { i },
      states,
      aux: [{ label: "nums", value: `[${NUMS.join(",")}]` }],
      message: `prefix[${i}] = prefix[${i - 1}] + nums[${i - 1}] = ${prefix[i - 1]} + ${NUMS[i - 1]} = ${prefix[i]}.`,
    });
  }

  // Query: sum(2..5) = prefix[6] - prefix[2]
  const lo = 2;
  const hi = 5;
  const answer = prefix[hi + 1]! - prefix[lo]!;

  steps.push({
    values: [...prefix],
    pointers: {},
    window: null,
    aux: [{ label: "query", value: `sum(${lo}..${hi})` }],
    message: `Prefix array complete. Query: what is the sum of nums[${lo}..${hi}]?`,
  });

  steps.push({
    values: [...prefix],
    pointers: { lo, "hi+1": hi + 1 },
    window: null,
    states: { [lo]: "current", [hi + 1]: "current" },
    aux: [
      { label: "query", value: `sum(${lo}..${hi})` },
      { label: "formula", value: `prefix[${hi + 1}] − prefix[${lo}]` },
    ],
    message: `sum(${lo}..${hi}) = prefix[${hi + 1}] − prefix[${lo}] = ${prefix[hi + 1]} − ${prefix[lo]}: only these two prefix cells are read.`,
  });

  steps.push({
    values: [...prefix],
    pointers: { lo, "hi+1": hi + 1 },
    window: null,
    states: { [lo]: "found", [hi + 1]: "found" },
    aux: [
      {
        label: `prefix[${hi + 1}] − prefix[${lo}]`,
        value: `${prefix[hi + 1]} − ${prefix[lo]}`,
      },
      { label: "result", value: answer },
    ],
    message: `Done! sum(${lo}..${hi}) = ${prefix[hi + 1]} − ${prefix[lo]} = ${answer}. No loop needed, just O(1) time.`,
  });

  return steps;
}

export default {
  id: "prefix-sum",
  category: "Array Patterns",
  title: "Prefix Sum",
  subtitle: "Range sum queries in O(1) time after one O(n) pass",
  complexity: [
    { operation: "Build prefix array", time: "O(n)", space: "O(n)" },
    { operation: "Range sum query", time: "O(1)", space: "O(1)" },
    { operation: "Subarray sum equals k count", time: "O(n)", space: "O(n)" },
  ],
  viz: "array",
  description: [
    "The <b>prefix sum</b> array element <code>prefix[i]</code> stores the sum of the first <code>i</code> numbers: <code>prefix[i] = prefix[i-1] + nums[i-1]</code>, where <code>prefix[0] = 0</code>. It can be built in a single O(n) pass.",
    "Any <code>[lo..hi]</code> range sum can then be retrieved in <b>O(1)</b> time: <code>sum(lo..hi) = prefix[hi+1] − prefix[lo]</code>. The difference of two prefix values leaves exactly the middle portion.",
    '<b>When to use?</b> When many range sum queries come against the same array, or when the problem is "how many subarrays sum to exactly K". In the latter case, counting prefix values in a hash map (problem 560) gives an O(n) solution.',
  ],
  code: {
    javascript: `
function buildPrefix(nums) {
  const prefix = new Array(nums.length + 1).fill(0);
  for (let i = 1; i <= nums.length; i++) {
    // Previous prefix + current element.
    prefix[i] = prefix[i - 1] + nums[i - 1];
  }
  return prefix;
}

// sum(lo..hi) in O(1) time:
function rangeSum(prefix, lo, hi) {
  return prefix[hi + 1] - prefix[lo];
}
`,
    csharp: `
public class NumArray {
    private readonly int[] prefix;

    public NumArray(int[] nums) {
        prefix = new int[nums.Length + 1];
        for (int i = 1; i <= nums.Length; i++) {
            // Previous prefix + current element.
            prefix[i] = prefix[i - 1] + nums[i - 1];
        }
    }

    // sum(lo..hi) in O(1) time:
    public int SumRange(int lo, int hi) {
        return prefix[hi + 1] - prefix[lo];
    }
}
`,
    go: `
func buildPrefix(nums []int) []int {
    prefix := make([]int, len(nums)+1)
    for i := 1; i <= len(nums); i++ {
        // Previous prefix + current element.
        prefix[i] = prefix[i-1] + nums[i-1]
    }
    return prefix
}

// sum(lo..hi) in O(1) time:
func rangeSum(prefix []int, lo, hi int) int {
    return prefix[hi+1] - prefix[lo]
}
`,
  },
  leetcode: [
    {
      num: 303,
      title: "Range Sum Query - Immutable",
      diff: "easy",
      url: "https://leetcode.com/problems/range-sum-query-immutable/",
    },
    {
      num: 560,
      title: "Subarray Sum Equals K",
      diff: "medium",
      url: "https://leetcode.com/problems/subarray-sum-equals-k/",
    },
    {
      num: 238,
      title: "Product of Array Except Self",
      diff: "medium",
      url: "https://leetcode.com/problems/product-of-array-except-self/",
    },
    {
      num: 525,
      title: "Contiguous Array",
      diff: "medium",
      url: "https://leetcode.com/problems/contiguous-array/",
    },
    {
      num: 724,
      title: "Find Pivot Index",
      diff: "easy",
      url: "https://leetcode.com/problems/find-pivot-index/",
    },
    {
      num: 1480,
      title: "Running Sum of 1d Array",
      diff: "easy",
      url: "https://leetcode.com/problems/running-sum-of-1d-array/",
    },
  ],
  generateSteps,
} satisfies Topic;
