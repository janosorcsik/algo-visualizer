const SAMPLE = [5, 2, 8, 1, 9, 3, 7, 4];

const makeItems = () => SAMPLE.map((v, i) => ({ id: `e${i}`, value: v }));

const snap = (items, states, message, extra = {}) => ({
  items: items.map((it) => ({ ...it })),
  states: { ...states },
  message,
  ...extra,
});

function generateSteps() {
  // Bottom-up merge for in-place visualization.
  const a = makeItems();
  const steps = [];
  const n = a.length;

  steps.push(snap(a, {}, "Merge sort: split, then merge the sorted runs."));

  for (let width = 1; width < n; width *= 2) {
    for (let lo = 0; lo < n; lo += 2 * width) {
      const mid = Math.min(lo + width, n);
      const hi = Math.min(lo + 2 * width, n);
      if (mid >= hi) continue;

      const before = {};
      for (let k = lo; k < hi; k++) before[k] = "active";
      steps.push(
        snap(
          a,
          before,
          `Merging: [${lo}..${mid - 1}] and [${mid}..${hi - 1}].`,
          {
            aux: [{ label: "run length", value: width }],
          },
        ),
      );

      const merged = [];
      let i = lo;
      let j = mid;
      while (i < mid && j < hi)
        merged.push(a[i].value <= a[j].value ? a[i++] : a[j++]);
      while (i < mid) merged.push(a[i++]);
      while (j < hi) merged.push(a[j++]);
      for (let k = 0; k < merged.length; k++) a[lo + k] = merged[k];

      const after = {};
      for (let k = lo; k < hi; k++) after[k] = "done";
      steps.push(
        snap(a, after, "Merged into sorted order.", {
          aux: [{ label: "run length", value: width * 2 }],
        }),
      );
    }
  }

  const allDone = Object.fromEntries(a.map((_, i) => [i, "done"]));
  steps.push(snap(a, allDone, "Done! All runs merged — the array is sorted."));
  return steps;
}

export default {
  id: "merge-sort",
  category: "Sorting",
  title: "Merge Sort",
  subtitle:
    "Divide and conquer: split, sort recursively, then merge – guaranteed O(n log n)",
  badges: ["Sorting", "Stable", "Divide and Conquer"],
  time: "O(n log n)",
  space: "O(n)",
  complexity: [
    { operation: "All cases", time: "O(n log n)", space: "O(n)" },
    { operation: "Merge step", time: "O(n)", space: "O(n)" },
  ],
  patterns: ["Divide and Conquer", "Merge / Count Inversions"],
  viz: "sort",
  description: [
    "<b>Merge sort</b> recursively halves the array until every sub-array is a single element (trivially sorted), then <b>merges</b> adjacent sorted sub-arrays. The key is the merge step: two sorted arrays are woven together into one in <code>O(n)</code> time.",
    "Halving produces <code>log n</code> levels, and each level does <code>O(n)</code> work for the merge — giving <code>O(n log n)</code> total. No comparison-based sort can do better.",
    "<b>Stable and predictable</b>: always <code>O(n log n)</code>, regardless of input. The cost is an <code>O(n)</code> auxiliary array for the merge step. The visualization above shows runs being merged <b>in-place, bottom-up</b> — real merge sort <b>uses an auxiliary array</b> for the merge step; the in-place stepping is only to simplify the illustration. In-place merge variants exist but are complex.",
    "On linked lists merge sort is particularly elegant: halving is <code>O(n)</code> with the slow/fast pointer trick, and merging two sorted lists is also <code>O(n)</code> without an auxiliary array. This makes it the standard sorting algorithm for linked lists.",
  ],
  code: {
    javascript: `
// Merge sort: divide and conquer, O(n log n) stable sort
function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left  = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  return merge(left, right);
}

// Merge two sorted arrays into an auxiliary array
function merge(left, right) {
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    result.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return result.concat(left.slice(i)).concat(right.slice(j));
}

mergeSort([38, 27, 43, 3, 9, 82, 10]); // [3,9,10,27,38,43,82]
`,
    csharp: `
// Merge sort: divide and conquer, O(n log n) stable sort
int[] MergeSort(int[] arr) {
    if (arr.Length <= 1) return arr;
    int mid = arr.Length / 2;
    var left  = MergeSort(arr[..mid]);
    var right = MergeSort(arr[mid..]);
    return Merge(left, right);
}

// Merge two sorted arrays into an auxiliary array
int[] Merge(int[] left, int[] right) {
    var result = new int[left.Length + right.Length];
    int i = 0, j = 0, k = 0;
    while (i < left.Length && j < right.Length)
        result[k++] = left[i] <= right[j] ? left[i++] : right[j++];
    while (i < left.Length)  result[k++] = left[i++];
    while (j < right.Length) result[k++] = right[j++];
    return result;
}

int[] sorted = MergeSort([38, 27, 43, 3, 9, 82, 10]);
`,
    go: `
// Merge sort: divide and conquer, O(n log n) stable sort
package main

func mergeSort(arr []int) []int {
	if len(arr) <= 1 {
		return arr
	}
	mid := len(arr) / 2
	left := mergeSort(arr[:mid])
	right := mergeSort(arr[mid:])
	return merge(left, right)
}

// Merge two sorted slices into an auxiliary array
func merge(left, right []int) []int {
	result := make([]int, 0, len(left)+len(right))
	i, j := 0, 0
	for i < len(left) && j < len(right) {
		if left[i] <= right[j] {
			result = append(result, left[i])
			i++
		} else {
			result = append(result, right[j])
			j++
		}
	}
	result = append(result, left[i:]...)
	result = append(result, right[j:]...)
	return result
}

func main() {
	sorted := mergeSort([]int{38, 27, 43, 3, 9, 82, 10})
	_ = sorted
}
`,
  },
  leetcode: [
    {
      num: 912,
      title: "Sort an Array",
      diff: "medium",
      url: "https://leetcode.com/problems/sort-an-array/",
    },
    {
      num: 148,
      title: "Sort List",
      diff: "medium",
      url: "https://leetcode.com/problems/sort-list/",
    },
    {
      num: 315,
      title: "Count of Smaller Numbers After Self",
      diff: "hard",
      url: "https://leetcode.com/problems/count-of-smaller-numbers-after-self/",
    },
    {
      num: 23,
      title: "Merge k Sorted Lists",
      diff: "hard",
      url: "https://leetcode.com/problems/merge-k-sorted-lists/",
    },
    {
      num: 88,
      title: "Merge Sorted Array",
      diff: "easy",
      url: "https://leetcode.com/problems/merge-sorted-array/",
    },
    {
      num: 21,
      title: "Merge Two Sorted Lists",
      diff: "easy",
      url: "https://leetcode.com/problems/merge-two-sorted-lists/",
    },
  ],
  generateSteps,
};
