import type { SortState } from "../../components/visualizers/states";
import type { SortItem, SortStep, Topic } from "../../types";
import { get } from "../../lib/get";
const SAMPLE = [5, 2, 8, 1, 9, 3, 7, 4];

const makeItems = () => SAMPLE.map((v, i) => ({ id: `e${i}`, value: v }));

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
  const sorted = new Set<number>();

  const mark = (extra: (r: SortStates) => void) => {
    const r: SortStates = {};
    sorted.forEach((s) => (r[s] = "done"));
    extra(r);
    return r;
  };

  steps.push(
    snap(a, {}, "Quick Sort: partition around a pivot, then recurse."),
  );

  const qs = (lo: number, hi: number) => {
    if (lo >= hi) {
      if (lo === hi) sorted.add(lo);
      return;
    }
    const pivot = get(a, hi).value;
    steps.push(
      snap(
        a,
        mark((r) => (r[hi] = "pivot")),
        `Partitioning: [${lo}..${hi}], pivot: ${pivot}.`,
        {
          pointers: { lo, hi },
          aux: [{ label: "pivot", value: pivot }],
        },
      ),
    );
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      const aux = [{ label: "pivot", value: pivot }];
      if (get(a, j).value <= pivot) {
        i++;
        const moved = i !== j;
        [a[i], a[j]] = [get(a, j), get(a, i)];
        steps.push(
          snap(
            a,
            mark((r) => {
              r[hi] = "pivot";
              r[j] = moved ? "swap" : "compare";
              r[i] = moved ? "swap" : "compare";
            }),
            moved
              ? `${get(a, i).value} ≤ ${pivot}: goes to the left side, swapped with ${get(a, j).value}.`
              : `${get(a, i).value} ≤ ${pivot}: already on the left side, no swap needed.`,
            {
              pointers: { i, j },
              aux,
            },
          ),
        );
      } else {
        steps.push(
          snap(
            a,
            mark((r) => {
              r[hi] = "pivot";
              r[j] = "compare";
            }),
            `${get(a, j).value} > ${pivot}: stays on the right side.`,
            {
              pointers: { i: i >= lo ? i : null, j },
              aux,
            },
          ),
        );
      }
    }
    const p = i + 1;
    [a[p], a[hi]] = [get(a, hi), get(a, p)];
    sorted.add(p);
    steps.push(
      snap(
        a,
        mark(() => {}),
        `The pivot (${pivot}) is placed at its final position ${p}.`,
        {
          pointers: { p },
        },
      ),
    );
    qs(lo, p - 1);
    qs(p + 1, hi);
  };

  qs(0, a.length - 1);

  const allDone: SortStates = Object.fromEntries(
    a.map((_, i) => [i, "done" as const]),
  );
  steps.push(
    snap(a, allDone, "Done! Every pivot is in place. The array is sorted."),
  );
  return steps;
}

export default {
  id: "quick-sort",
  category: "Sorting",
  title: "Quick Sort",
  subtitle:
    "Divide and conquer: partition around a pivot and recurse – O(n log n) on average",
  complexity: [
    { operation: "Average case", time: "O(n log n)", space: "O(log n)" },
    {
      operation: "Worst case (sorted or all-equal input)",
      time: "O(n²)",
      space: "O(n)",
    },
    { operation: "Best case", time: "O(n log n)", space: "O(log n)" },
  ],
  viz: "sort",
  description: [
    "<b>Quick sort</b> selects a pivot element and partitions the array so that every element less than or equal to the pivot comes before it and every larger element comes after. The pivot is then in its final position, and the algorithm recurses on the two sub-arrays.",
    "<b>Lomuto partitioning</b> (pivot = last element) is easy to implement; the Hoare scheme (two pointers from both ends) is faster in practice because it performs fewer swaps. Both give <code>O(n)</code> partitioning time.",
    "With a good pivot choice (median of three or random) the average runtime is <code>O(n log n)</code>. The worst case is <code>O(n²)</code> when the pivot is always the minimum or maximum, which happens on sorted input with a naive pivot strategy. Many equal elements cause it too, whatever the pivot: this partition puts every duplicate of the pivot on the same side (a three-way partition avoids that).",
    "Quick sort is <b>cache-friendly</b>: it scans the array sequentially within a partition and needs no auxiliary array. This is why it is faster in practice than merge sort on random data, even though both are O(n log n).",
  ],
  code: {
    javascript: `
// Quick sort: partition around a pivot, then sort recursively
function quickSort(arr, lo = 0, hi = arr.length - 1) {
  if (lo >= hi) return arr;
  const p = partition(arr, lo, hi);
  quickSort(arr, lo, p - 1);
  quickSort(arr, p + 1, hi);
  return arr;
}

// Lomuto partitioning: pivot is the last element
function partition(arr, lo, hi) {
  const pivot = arr[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
  return i + 1; // final position of the pivot
}

quickSort([10, 7, 8, 9, 1, 5]); // [1, 5, 7, 8, 9, 10]
`,
    csharp: `
// Quick sort: partition around a pivot, then sort recursively
public void QuickSort(int[] arr, int lo, int hi) {
    if (lo >= hi) return;
    int p = Partition(arr, lo, hi);
    QuickSort(arr, lo, p - 1);
    QuickSort(arr, p + 1, hi);
}

// Lomuto partitioning: pivot is the last element
private int Partition(int[] arr, int lo, int hi) {
    int pivot = arr[hi];
    int i = lo - 1;
    for (int j = lo; j < hi; j++) {
        if (arr[j] <= pivot) {
            i++;
            (arr[i], arr[j]) = (arr[j], arr[i]);
        }
    }
    (arr[i + 1], arr[hi]) = (arr[hi], arr[i + 1]);
    return i + 1; // final position of the pivot
}

// int[] data = { 10, 7, 8, 9, 1, 5 };
// QuickSort(data, 0, data.Length - 1) → [1, 5, 7, 8, 9, 10]
`,
    go: `
// Quick sort: partition around a pivot, then sort recursively
func quickSort(arr []int, lo, hi int) {
    if lo >= hi {
        return
    }
    p := partition(arr, lo, hi)
    quickSort(arr, lo, p-1)
    quickSort(arr, p+1, hi)
}

// Lomuto partitioning: pivot is the last element
func partition(arr []int, lo, hi int) int {
    pivot := arr[hi]
    i := lo - 1
    for j := lo; j < hi; j++ {
        if arr[j] <= pivot {
            i++
            arr[i], arr[j] = arr[j], arr[i]
        }
    }
    arr[i+1], arr[hi] = arr[hi], arr[i+1]
    return i + 1 // final position of the pivot
}

// data := []int{10, 7, 8, 9, 1, 5}
// quickSort(data, 0, len(data)-1) → [1, 5, 7, 8, 9, 10]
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
      num: 215,
      title: "Kth Largest Element in an Array",
      diff: "medium",
      url: "https://leetcode.com/problems/kth-largest-element-in-an-array/",
    },
    {
      num: 75,
      title: "Sort Colors",
      diff: "medium",
      url: "https://leetcode.com/problems/sort-colors/",
    },
    {
      num: 2161,
      title: "Partition Array According to Given Pivot",
      diff: "medium",
      url: "https://leetcode.com/problems/partition-array-according-to-given-pivot/",
    },
    {
      num: 973,
      title: "K Closest Points to Origin",
      diff: "medium",
      url: "https://leetcode.com/problems/k-closest-points-to-origin/",
    },
    {
      num: 324,
      title: "Wiggle Sort II",
      diff: "medium",
      url: "https://leetcode.com/problems/wiggle-sort-ii/",
    },
  ],
  generateSteps,
} satisfies Topic;
