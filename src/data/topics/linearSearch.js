const NUMS = [4, 11, 8, 2, 15, 6, 9];
const TARGET = 15;

function generateSteps() {
  const steps = [];
  let comparisons = 0;

  const aux = () => [
    { label: "target", value: TARGET },
    { label: "comparisons", value: comparisons },
  ];

  steps.push({
    values: NUMS,
    pointers: {},
    states: {},
    aux: aux(),
    message: `Searching for: ${TARGET}. Unsorted array — we can only go element by element.`,
  });

  const discardedUpTo = (i) =>
    Object.fromEntries(Array.from({ length: i }, (_, k) => [k, "discarded"]));

  let foundAt = -1;
  for (let i = 0; i < NUMS.length; i++) {
    comparisons++;
    if (NUMS[i] === TARGET) {
      steps.push({
        values: NUMS,
        pointers: { i },
        states: { ...discardedUpTo(i), [i]: "current" },
        aux: aux(),
        message: `i = ${i}: ${NUMS[i]} = ${TARGET} — match!`,
      });
      foundAt = i;
      break;
    }
    steps.push({
      values: NUMS,
      pointers: { i },
      states: { ...discardedUpTo(i), [i]: "current" },
      aux: aux(),
      message: `i = ${i}: ${NUMS[i]} ≠ ${TARGET} — moving on to the next element.`,
    });
  }

  steps.push({
    values: NUMS,
    pointers: { i: foundAt },
    states: { ...discardedUpTo(foundAt), [foundAt]: "found" },
    aux: aux(),
    message: `${TARGET} found at index ${foundAt} after ${comparisons} comparisons.`,
  });

  steps.push({
    values: NUMS,
    pointers: {},
    states: { [foundAt]: "found" },
    aux: aux(),
    message:
      "Worst case: n comparisons. With sorted data, binary search gets it done in O(log n).",
  });

  return steps;
}

export default {
  id: "linear-search",
  category: "Array Patterns",
  title: "Linear Search",
  subtitle: "Element by element until the target is found – no preconditions",
  badges: ["O(n)", "no preconditions"],
  time: "O(n)",
  space: "O(1)",
  viz: "array",
  complexity: [
    { operation: "Best case (first element)", time: "O(1)", space: "O(1)" },
    { operation: "Average case", time: "O(n)", space: "O(1)" },
    { operation: "Worst case", time: "O(n)", space: "O(1)" },
  ],
  patterns: ["Sequential Scan", "Predicate Search"],
  description: [
    "A <b>linear search</b> examines elements one by one from left to right. As soon as it finds the target, it <b>stops immediately</b>; if there is no match, it signals failure after checking all <i>n</i> elements. <b>Works on any collection</b>, sorted or unsorted.",
    "The average cost is <i>n</i>/2 comparisons, the worst case is <i>n</i>. By comparison, <b>binary search</b> is O(log n), but <b>only works on sorted data</b> — on an unsorted array <b>there is nothing better than O(n)</b>, because any skipped element could be the one we are looking for.",
    'Linear search can be generalized to any <b>predicate</b>: "the first element for which P holds". This includes the first even number, the first value above a threshold, the first non-null element — <b>none of these require a sorted array</b>.',
    "<b>When to use?</b> For small arrays, one-time searches, or when the cost of sorting (O(n log n)) would not pay off. If you search the same data repeatedly, sort once and search with binary search.",
  ],
  code: {
    javascript: `
// Linear search: examine every element until the target is found
function linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}

// Find the first element satisfying a predicate
function findFirst(arr, predicate) {
  for (let i = 0; i < arr.length; i++) {
    if (predicate(arr[i])) return i;
  }
  return -1;
}

const data = [5, 3, 8, 1, 9, 2, 7];
const idx  = linearSearch(data, 9);             // 4
const even = findFirst(data, x => x % 2 === 0); // 2 (value: 8)
`,
    csharp: `
// Linear search: examine every element until the target is found
int LinearSearch(int[] arr, int target) {
    for (int i = 0; i < arr.Length; i++) {
        if (arr[i] == target) return i;
    }
    return -1;
}

// Find the first element satisfying a predicate
int FindFirst(int[] arr, Func<int, bool> predicate) {
    for (int i = 0; i < arr.Length; i++) {
        if (predicate(arr[i])) return i;
    }
    return -1;
}

int[] data = { 5, 3, 8, 1, 9, 2, 7 };
int idx = LinearSearch(data, 9);             // 4
int even = FindFirst(data, x => x % 2 == 0); // 2 (value: 8)
`,
    go: `
// Linear search: examine every element until the target is found
func linearSearch(arr []int, target int) int {
    for i, v := range arr {
        if v == target {
            return i
        }
    }
    return -1
}

// Find the first element satisfying a predicate
func findFirst(arr []int, predicate func(int) bool) int {
    for i, v := range arr {
        if predicate(v) {
            return i
        }
    }
    return -1
}

func main() {
    data := []int{5, 3, 8, 1, 9, 2, 7}
    idx := linearSearch(data, 9)                                  // 4
    even := findFirst(data, func(x int) bool { return x%2 == 0 }) // 2
    _, _ = idx, even
}
`,
  },
  leetcode: [
    {
      num: 485,
      title: "Max Consecutive Ones",
      diff: "easy",
      url: "https://leetcode.com/problems/max-consecutive-ones/",
    },
    {
      num: 724,
      title: "Find Pivot Index",
      diff: "easy",
      url: "https://leetcode.com/problems/find-pivot-index/",
    },
    {
      num: 268,
      title: "Missing Number",
      diff: "easy",
      url: "https://leetcode.com/problems/missing-number/",
    },
    {
      num: 27,
      title: "Remove Element",
      diff: "easy",
      url: "https://leetcode.com/problems/remove-element/",
    },
    {
      num: 58,
      title: "Length of Last Word",
      diff: "easy",
      url: "https://leetcode.com/problems/length-of-last-word/",
    },
    {
      num: 217,
      title: "Contains Duplicate",
      diff: "easy",
      url: "https://leetcode.com/problems/contains-duplicate/",
    },
  ],
  generateSteps,
};
