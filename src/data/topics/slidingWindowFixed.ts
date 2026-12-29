import type { ArrayStep, Topic } from "../../types";
import { get } from "../../lib/get";
const INPUT = [2, 1, 5, 1, 3, 2, 7, 1];
const K = 3;

function generateSteps(): ArrayStep[] {
  const steps: ArrayStep[] = [];
  const a = INPUT;

  steps.push({
    values: a,
    pointers: { L: 0, R: 0 },
    window: [0, 0],
    aux: [
      { label: "k", value: K },
      { label: "max sum", value: "–" },
    ],
    message: `Goal: find the maximum sum of a subarray of fixed length k = ${K}. First we build the initial window.`,
  });

  // Build the first window element by element.
  let sum = 0;
  for (let i = 0; i < K; i++) {
    sum += get(a, i);
    steps.push({
      values: a,
      pointers: { L: 0, R: i },
      window: [0, i],
      states: { [i]: "current" },
      aux: [
        { label: "window sum", value: sum },
        { label: "max sum", value: "–" },
      ],
      message: `Add a[${i}] = ${a[i]} to the window. Sum so far: ${sum}.`,
    });
  }

  let best = sum;
  let bestRange: [number, number] = [0, K - 1];
  steps.push({
    values: a,
    pointers: { L: 0, R: K - 1 },
    window: [0, K - 1],
    states: Object.fromEntries(
      Array.from({ length: K }, (_, i) => [i, "found"]),
    ),
    aux: [
      { label: "window sum", value: sum },
      { label: "max sum", value: best },
    ],
    message: `The first window [0, ${K - 1}] is complete with sum ${sum}. This is our starting maximum.`,
  });

  // Slide: subtract the element leaving, add the element entering.
  for (let right = K; right < a.length; right++) {
    const left = right - K + 1;
    const out = get(a, left - 1);
    const inn = get(a, right);
    sum += inn - out;

    steps.push({
      values: a,
      pointers: { L: left, R: right },
      window: [left, right],
      states: { [left - 1]: "bad", [right]: "current" },
      aux: [
        {
          label: "window sum",
          value: `${sum + out - inn} − ${out} + ${inn} = ${sum}`,
        },
        { label: "max sum", value: best },
      ],
      message: `Slide: a[${left - 1}] = ${out} leaves, a[${right}] = ${inn} enters. New sum: ${sum}, with no recomputation of the whole window!`,
    });

    if (sum > best) {
      best = sum;
      bestRange = [left, right];
      steps.push({
        values: a,
        pointers: { L: left, R: right },
        window: [left, right],
        states: Object.fromEntries(
          Array.from({ length: K }, (_, i) => [left + i, "found"]),
        ),
        aux: [
          { label: "window sum", value: sum },
          { label: "max sum", value: best },
        ],
        message: `New maximum! Window [${left}, ${right}] has sum ${best}.`,
      });
    }
  }

  steps.push({
    values: a,
    pointers: {},
    window: bestRange,
    states: Object.fromEntries(
      Array.from({ length: K }, (_, i) => [bestRange[0] + i, "found"]),
    ),
    aux: [{ label: "max sum", value: best }],
    message: `Done! The maximum sum of a window of length ${K} is ${best} (indices [${bestRange[0]}, ${bestRange[1]}]).`,
  });

  return steps;
}

export default {
  id: "sliding-window-fixed",
  category: "Array Patterns",
  title: "Sliding Window (Fixed)",
  subtitle: "Fixed-size sliding window: maximum sum subarray of length k",
  complexity: [
    { operation: "Whole array", time: "O(n)", space: "O(1)" },
    {
      operation: "Naive (recompute each window)",
      time: "O(n·k)",
      space: "O(1)",
    },
  ],
  viz: "array",
  description: [
    "The <b>fixed-size sliding window</b> keeps a window of constant length <code>k</code> and moves it one step at a time. When the window slides, only <i>two</i> elements change: one leaves on the left, one enters on the right.",
    "Instead of recomputing the whole window sum (<code>O(k)</code> per position), we update it in <b>O(1)</b>: <code>sum = sum − a[left−1] + a[right]</code>. The total runtime drops from O(n·k) to O(n).",
    "<b>When to use?</b> Whenever the problem fixes the window length: maximum/minimum sum or average of a length-k subarray, counting length-k substrings with a property, etc. If the window length is <i>not</i> fixed, use the variable-size variant instead.",
  ],
  code: {
    javascript: `
// Assumes k <= a.length.
function maxSumFixedWindow(a, k) {
  // Build the first window.
  let sum = 0;
  for (let i = 0; i < k; i++) sum += a[i];

  let best = sum;
  // Slide: remove the leaving element, add the entering one.
  for (let right = k; right < a.length; right++) {
    sum += a[right] - a[right - k];
    best = Math.max(best, sum);
  }
  return best;
}

maxSumFixedWindow([2, 1, 5, 1, 3, 2, 7, 1], 3); // 12
`,
    csharp: `
// Assumes k <= a.Length.
public int MaxSumFixedWindow(int[] a, int k) {
    // Build the first window.
    int sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];

    int best = sum;
    // Slide: remove the leaving element, add the entering one.
    for (int right = k; right < a.Length; right++) {
        sum += a[right] - a[right - k];
        best = Math.Max(best, sum);
    }
    return best;
}

// MaxSumFixedWindow(new[] { 2, 1, 5, 1, 3, 2, 7, 1 }, 3) → 12
`,
    go: `
// Assumes k <= len(a).
func maxSumFixedWindow(a []int, k int) int {
    // Build the first window.
    sum := 0
    for i := 0; i < k; i++ {
        sum += a[i]
    }

    best := sum
    // Slide: remove the leaving element, add the entering one.
    for right := k; right < len(a); right++ {
        sum += a[right] - a[right-k]
        if sum > best {
            best = sum
        }
    }
    return best
}

// maxSumFixedWindow([]int{2, 1, 5, 1, 3, 2, 7, 1}, 3) → 12
`,
  },
  leetcode: [
    {
      num: 643,
      title: "Maximum Average Subarray I",
      diff: "easy",
      url: "https://leetcode.com/problems/maximum-average-subarray-i/",
    },
    {
      num: 567,
      title: "Permutation in String",
      diff: "medium",
      url: "https://leetcode.com/problems/permutation-in-string/",
    },
    {
      num: 438,
      title: "Find All Anagrams in a String",
      diff: "medium",
      url: "https://leetcode.com/problems/find-all-anagrams-in-a-string/",
    },
    {
      num: 239,
      title: "Sliding Window Maximum",
      diff: "hard",
      url: "https://leetcode.com/problems/sliding-window-maximum/",
    },
  ],
  generateSteps,
} satisfies Topic;
