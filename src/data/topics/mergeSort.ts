import type { SortState } from "../../components/visualizers/states";
import type { SortItem, SortStep, Topic } from "../../types";
import { get } from "../../lib/get";
const SAMPLE = [5, 2, 8, 1, 9, 3, 7, 4];

const makeItems = (): SortItem[] =>
  SAMPLE.map((v, i) => ({ id: `e${i}`, value: v }));

type SortStates = Record<number, SortState>;

const snap = (
  items: SortItem[],
  states: SortStates,
  message: string,
  extra: Pick<SortStep, "pointers" | "aux"> = {},
): SortStep => ({
  items: items.map((it) => ({ ...it })),
  states: { ...states },
  message,
  ...extra,
});

function generateSteps(): SortStep[] {
  const a = makeItems();
  const steps: SortStep[] = [];

  steps.push(
    snap(
      a,
      {},
      "Merge sort: split in half, sort each half recursively, then merge.",
    ),
  );

  // Sorts a[lo..hi) in the same order as the recursive code sample.
  const sort = (lo: number, hi: number) => {
    if (hi - lo <= 1) return;
    const mid = lo + Math.floor((hi - lo) / 2);
    const range: SortStates = {};
    for (let k = lo; k < hi; k++) range[k] = "active";
    const aux = [{ label: "size", value: hi - lo }];

    steps.push(
      snap(
        a,
        range,
        `Split [${lo}..${hi - 1}] into [${lo}..${mid - 1}] and [${mid}..${hi - 1}].`,
        { aux },
      ),
    );

    sort(lo, mid);
    sort(mid, hi);

    steps.push(
      snap(
        a,
        range,
        `Merging the sorted halves [${lo}..${mid - 1}] and [${mid}..${hi - 1}].`,
        { aux },
      ),
    );

    const merged: SortItem[] = [];
    let i = lo;
    let j = mid;
    while (i < mid && j < hi)
      merged.push(
        get(a, i).value <= get(a, j).value ? get(a, i++) : get(a, j++),
      );
    while (i < mid) merged.push(get(a, i++));
    while (j < hi) merged.push(get(a, j++));
    for (const [k, item] of merged.entries()) a[lo + k] = item;

    const after: SortStates = {};
    for (let k = lo; k < hi; k++) after[k] = "done";
    steps.push(
      snap(a, after, `[${lo}..${hi - 1}] is merged into sorted order.`, {
        aux,
      }),
    );
  };

  sort(0, a.length);

  const allDone: SortStates = Object.fromEntries(
    a.map((_, i) => [i, "done" as const]),
  );
  steps.push(snap(a, allDone, "Done! All halves merged. The array is sorted."));
  return steps;
}

export default {
  id: "merge-sort",
  category: "Sorting",
  title: "Merge Sort",
  subtitle:
    "Divide and conquer: split, sort recursively, then merge – guaranteed O(n log n)",
  complexity: [
    { operation: "All cases", time: "O(n log n)", space: "O(n)" },
    { operation: "Merge step", time: "O(n)", space: "O(n)" },
  ],
  viz: "sort",
  description: [
    "<b>Merge sort</b> recursively halves the array until every sub-array is a single element (trivially sorted), then merges adjacent sorted sub-arrays. The merge step weaves two sorted arrays together into one in <code>O(n)</code> time.",
    "Halving produces <code>log n</code> levels, and each level does <code>O(n)</code> work for the merge, giving <code>O(n log n)</code> total. No comparison-based sort can do better.",
    "<b>Stable and predictable</b>: always <code>O(n log n)</code>, regardless of input. The cost is an <code>O(n)</code> auxiliary array for the merge step. The visualization above shows each merged range back in the same row only to simplify the illustration; real merge sort writes it into the auxiliary array. In-place merge variants exist but are complex.",
    "On linked lists merge sort fits especially well: halving is <code>O(n)</code> with the slow/fast pointer trick, and merging two sorted lists is also <code>O(n)</code> without an auxiliary array. This makes it the standard sorting algorithm for linked lists.",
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

mergeSort([38, 27, 43, 3, 9, 82, 10]); // [3, 9, 10, 27, 38, 43, 82]
`,
    csharp: `
// Merge sort: divide and conquer, O(n log n) stable sort
public int[] MergeSort(int[] arr) {
    if (arr.Length <= 1) return arr;
    int mid = arr.Length / 2;
    var left  = MergeSort(arr[..mid]);
    var right = MergeSort(arr[mid..]);
    return Merge(left, right);
}

// Merge two sorted arrays into an auxiliary array
private int[] Merge(int[] left, int[] right) {
    var result = new int[left.Length + right.Length];
    int i = 0, j = 0, k = 0;
    while (i < left.Length && j < right.Length)
        result[k++] = left[i] <= right[j] ? left[i++] : right[j++];
    while (i < left.Length)  result[k++] = left[i++];
    while (j < right.Length) result[k++] = right[j++];
    return result;
}

// MergeSort(new[] { 38, 27, 43, 3, 9, 82, 10 }) → [3, 9, 10, 27, 38, 43, 82]
`,
    go: `
// Merge sort: divide and conquer, O(n log n) stable sort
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

// mergeSort([]int{38, 27, 43, 3, 9, 82, 10}) → [3, 9, 10, 27, 38, 43, 82]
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
} satisfies Topic;
