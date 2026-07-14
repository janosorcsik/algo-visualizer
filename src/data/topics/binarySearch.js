const INPUT = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 23, 27];
const TARGET = 23;

function generateSteps() {
  const steps = [];
  const a = INPUT;
  let lo = 0;
  let hi = a.length - 1;

  steps.push({
    values: a,
    pointers: { lo, hi },
    window: [lo, hi],
    aux: [{ label: "target", value: TARGET }],
    message: `Searching for ${TARGET} in a sorted array. Search space: [${lo}, ${hi}].`,
  });

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    steps.push({
      values: a,
      pointers: { lo, hi, mid },
      window: [lo, hi],
      states: { [mid]: "current" },
      aux: [
        { label: "mid", value: `(${lo}+${hi})/2 = ${mid}` },
        { label: "a[mid]", value: a[mid] },
        { label: "target", value: TARGET },
      ],
      message: `mid = ${mid}, a[mid] = ${a[mid]}. Comparing with target ${TARGET}…`,
    });

    if (a[mid] === TARGET) {
      steps.push({
        values: a,
        pointers: { mid },
        states: { [mid]: "found" },
        aux: [{ label: "result", value: `index ${mid}` }],
        message: `Found! a[${mid}] = ${TARGET}. The search required ${steps.filter((s) => s.pointers?.mid !== undefined).length} comparisons.`,
      });
      return steps;
    }

    if (a[mid] < TARGET) {
      const discarded = {};
      for (let i = lo; i <= mid; i++) discarded[i] = "discarded";
      lo = mid + 1;
      steps.push({
        values: a,
        pointers: { lo, hi },
        window: [lo, hi],
        states: discarded,
        aux: [{ label: "target", value: TARGET }],
        message: `a[mid] < ${TARGET} → left half eliminated. New space: [${lo}, ${hi}].`,
      });
    } else {
      const discarded = {};
      for (let i = mid; i <= hi; i++) discarded[i] = "discarded";
      hi = mid - 1;
      steps.push({
        values: a,
        pointers: { lo, hi },
        window: [lo, hi],
        states: discarded,
        aux: [{ label: "target", value: TARGET }],
        message: `a[mid] > ${TARGET} → right half eliminated. New space: [${lo}, ${hi}].`,
      });
    }
  }

  steps.push({
    values: a,
    pointers: {},
    message: "Search space exhausted — the value is not in the array.",
  });
  return steps;
}

export default {
  id: "binary-search",
  category: "Array Patterns",
  title: "Binary Search",
  subtitle: "Binary Search – halving search in a sorted array",
  badges: ["Halving", "O(log n)"],
  time: "O(log n)",
  space: "O(1)",
  complexity: [
    { operation: "Search", time: "O(log n)", space: "O(1)" },
    { operation: "Lower / upper bound", time: "O(log n)", space: "O(1)" },
    {
      operation: "Binary search on answer",
      time: "O(check · log range)",
      space: "O(1)",
    },
  ],
  patterns: [
    "Classic Binary Search",
    "Lower/Upper Bound",
    "Binary Search on Answer",
  ],
  viz: "array",
  description: [
    "At each step, <b>binary search</b> halves the search space: it compares the middle element (<code>mid</code>) with the target and discards half the array. This means even 1,000,000 elements require only ~20 comparisons.",
    "Classic pitfalls: <code>lo &lt;= hi</code> vs. <code>lo &lt; hi</code> loop condition, <code>mid</code> overflow (<code>lo + (hi-lo)/2</code> is the safe form in C#/Go), and boundary updates (<code>mid ± 1</code>).",
    '<b>Beyond sorted arrays:</b> binary search works on any <i>monotonic</i> decision function — this is the "guess &amp; check" pattern (e.g. Koko Eating Bananas: what speed is sufficient?). If the upper bound is unknown, <i>exponential search</i> (repeated doubling) can find it.',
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
};
