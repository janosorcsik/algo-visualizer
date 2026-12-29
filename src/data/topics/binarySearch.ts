import type { ArrayState } from "../../components/visualizers/states";
import type { ArrayStep, Topic } from "../../types";
import { get } from "../../lib/get";
const INPUT = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 23, 27];
const TARGET = 23;

function generateSteps(): ArrayStep[] {
  const steps: ArrayStep[] = [];
  const a = INPUT;
  let lo = 0;
  let hi = a.length - 1;
  const discarded: Record<number, ArrayState> = {};

  steps.push({
    values: a,
    pointers: { lo, hi },
    window: [lo, hi],
    aux: [{ label: "target", value: TARGET }],
    message: `Searching for ${TARGET} in a sorted array. Search space: [${lo}, ${hi}].`,
  });

  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    const aMid = get(a, mid);
    steps.push({
      values: a,
      pointers: { lo, hi, mid },
      window: [lo, hi],
      states: { ...discarded, [mid]: "current" },
      aux: [
        { label: "mid", value: `${lo} + ⌊(${hi} − ${lo})/2⌋ = ${mid}` },
        { label: "a[mid]", value: aMid },
        { label: "target", value: TARGET },
      ],
      message: `mid = ${mid}, a[mid] = ${aMid}. Comparing with target ${TARGET}…`,
    });

    if (aMid === TARGET) {
      steps.push({
        values: a,
        pointers: { mid },
        states: { ...discarded, [mid]: "found" },
        aux: [{ label: "result", value: `index ${mid}` }],
        message: `Found! a[${mid}] = ${TARGET}. The search took ${steps.filter((s) => s.pointers?.["mid"] !== undefined).length} comparisons.`,
      });
      return steps;
    }

    let eliminated: string;
    if (aMid < TARGET) {
      for (let i = lo; i <= mid; i++) discarded[i] = "discarded";
      lo = mid + 1;
      eliminated = `a[mid] < ${TARGET} → left half eliminated.`;
    } else {
      for (let i = mid; i <= hi; i++) discarded[i] = "discarded";
      hi = mid - 1;
      eliminated = `a[mid] > ${TARGET} → right half eliminated.`;
    }

    const empty = lo > hi;
    steps.push({
      values: a,
      pointers: empty ? {} : { lo, hi },
      window: empty ? null : [lo, hi],
      states: { ...discarded },
      aux: [{ label: "target", value: TARGET }],
      message: empty
        ? `${eliminated} Now lo = ${lo} > hi = ${hi}: the search space is empty.`
        : `${eliminated} New space: [${lo}, ${hi}].`,
    });
  }

  steps.push({
    values: a,
    pointers: {},
    states: { ...discarded },
    aux: [{ label: "result", value: -1 }],
    message: `Search space is empty, so ${TARGET} is not in the array: return -1 after ${steps.filter((s) => s.pointers?.["mid"] !== undefined).length} comparisons.`,
  });
  return steps;
}

export default {
  id: "binary-search",
  category: "Searching",
  title: "Binary Search",
  subtitle: "Halves the search space of a sorted array with every comparison",
  complexity: [
    { operation: "Search", time: "O(log n)", space: "O(1)" },
    { operation: "Lower / upper bound", time: "O(log n)", space: "O(1)" },
    {
      operation: "Binary search on answer",
      time: "O(check · log range)",
      space: "O(1)",
    },
  ],
  viz: "array",
  description: [
    "At each step, <b>binary search</b> halves the search space: it compares the middle element (<code>mid</code>) with the target and discards half the array. So even 1,000,000 elements need only ~20 comparisons.",
    "Classic pitfalls: <code>lo &lt;= hi</code> vs. <code>lo &lt; hi</code> loop condition, <code>mid</code> overflow (<code>lo + (hi-lo)/2</code> is the safe form in C#/Go), and boundary updates (<code>mid ± 1</code>).",
    '<b>Beyond sorted arrays:</b> binary search works on any <i>monotonic</i> decision function. This is the "guess &amp; check" pattern (e.g. Koko Eating Bananas: what speed is enough?). If the upper bound is unknown, <i>exponential search</i> (repeated doubling) can find it.',
  ],
  code: {
    javascript: `
function binarySearch(nums, target) {
  let lo = 0, hi = nums.length - 1;

  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1; // left half eliminated
    else hi = mid - 1;                    // right half eliminated
  }
  return -1;
}
`,
    csharp: `
public int BinarySearch(int[] nums, int target) {
    int lo = 0, hi = nums.Length - 1;

    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2; // overflow-safe
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1; // left half eliminated
        else hi = mid - 1;                    // right half eliminated
    }
    return -1;
}
`,
    go: `
func binarySearch(nums []int, target int) int {
    lo, hi := 0, len(nums)-1

    for lo <= hi {
        mid := lo + (hi-lo)/2 // overflow-safe
        switch {
        case nums[mid] == target:
            return mid
        case nums[mid] < target:
            lo = mid + 1 // left half eliminated
        default:
            hi = mid - 1 // right half eliminated
        }
    }
    return -1
}
`,
  },
  leetcode: [
    {
      num: 704,
      title: "Binary Search",
      diff: "easy",
      url: "https://leetcode.com/problems/binary-search/",
    },
    {
      num: 35,
      title: "Search Insert Position",
      diff: "easy",
      url: "https://leetcode.com/problems/search-insert-position/",
    },
    {
      num: 153,
      title: "Find Minimum in Rotated Sorted Array",
      diff: "medium",
      url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
    },
    {
      num: 33,
      title: "Search in Rotated Sorted Array",
      diff: "medium",
      url: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
    },
    {
      num: 875,
      title: "Koko Eating Bananas",
      diff: "medium",
      url: "https://leetcode.com/problems/koko-eating-bananas/",
    },
    {
      num: 4,
      title: "Median of Two Sorted Arrays",
      diff: "hard",
      url: "https://leetcode.com/problems/median-of-two-sorted-arrays/",
    },
  ],
  generateSteps,
} satisfies Topic;
