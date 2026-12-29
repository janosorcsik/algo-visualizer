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
  const done = new Set<number>();
  const base = () => {
    const s: SortStates = {};
    done.forEach((d) => (s[d] = "done"));
    return s;
  };

  steps.push(
    snap(a, {}, "Bubble Sort: we repeatedly swap adjacent out-of-order pairs."),
  );

  for (let i = 0; i < a.length - 1; i++) {
    let swapped = false;
    for (let j = 0; j < a.length - 1 - i; j++) {
      const st = base();
      const aux = [{ label: "pass", value: i + 1 }];
      if (get(a, j).value > get(a, j + 1).value) {
        [a[j], a[j + 1]] = [get(a, j + 1), get(a, j)];
        swapped = true;
        st[j] = "swap";
        st[j + 1] = "swap";
        steps.push(
          snap(a, st, `${get(a, j + 1).value} > ${get(a, j).value}: swap!`, {
            pointers: { j },
            aux,
          }),
        );
      } else {
        st[j] = "compare";
        st[j + 1] = "compare";
        steps.push(
          snap(
            a,
            st,
            `${get(a, j).value} ≤ ${get(a, j + 1).value}: order is correct, no swap.`,
            {
              pointers: { j },
              aux,
            },
          ),
        );
      }
    }
    done.add(a.length - 1 - i);
    if (!swapped) break;
  }

  const allDone: SortStates = Object.fromEntries(
    a.map((_, i) => [i, "done" as const]),
  );
  steps.push(
    snap(
      a,
      allDone,
      "Done! A full pass with no swaps means the array is sorted.",
    ),
  );
  return steps;
}

export default {
  id: "bubble-sort",
  category: "Sorting",
  title: "Bubble Sort",
  subtitle:
    "Simple comparison sort: swaps adjacent out-of-order pairs until the array is sorted",
  complexity: [
    { operation: "Best case (sorted)", time: "O(n)", space: "O(1)" },
    { operation: "Average case", time: "O(n²)", space: "O(1)" },
    { operation: "Worst case (reversed)", time: "O(n²)", space: "O(1)" },
  ],
  viz: "sort",
  description: [
    '<b>Bubble sort</b> makes up to n−1 passes over the array. In each pass it compares every adjacent pair and swaps them if they are out of order. After <i>k</i> passes the <i>k</i> largest elements are already in their final positions at the end of the array, as if they "bubbled up".',
    "The <b>early exit</b> optimization detects a pass with no swaps. At that point the array is already sorted. This makes bubble sort <code>O(n)</code> on already-sorted input. It does not help much beyond that: a single small element near the end still needs almost n passes to travel to the front.",
    "In the worst case (reverse-sorted input) it performs <code>n(n−1)/2</code> comparisons and swaps, which is <code>O(n²)</code>. It sorts <b>in-place</b> and is stable: equal elements preserve their original relative order.",
    "Bubble sort is taught mainly for its simplicity, as a first step toward understanding comparison sorts. In production code, prefer merge sort or the language's built-in sort (e.g., Timsort in Python, in Java's object sort and in V8's JavaScript engine).",
  ],
  code: {
    javascript: `
// Bubble sort: repeatedly swap adjacent out-of-order elements
function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break; // already sorted
  }
  return arr;
}

bubbleSort([64, 34, 25, 12, 22, 11, 90]); // [11, 12, 22, 25, 34, 64, 90]
`,
    csharp: `
// Bubble sort: repeatedly swap adjacent out-of-order elements
public void BubbleSort(int[] arr) {
    int n = arr.Length;
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                (arr[j], arr[j + 1]) = (arr[j + 1], arr[j]);
                swapped = true;
            }
        }
        if (!swapped) break; // already sorted
    }
}

// BubbleSort(new[] { 64, 34, 25, 12, 22, 11, 90 }) → [11, 12, 22, 25, 34, 64, 90]
`,
    go: `
// Bubble sort: repeatedly swap adjacent out-of-order elements
func bubbleSort(arr []int) {
    n := len(arr)
    for i := 0; i < n-1; i++ {
        swapped := false
        for j := 0; j < n-i-1; j++ {
            if arr[j] > arr[j+1] {
                arr[j], arr[j+1] = arr[j+1], arr[j]
                swapped = true
            }
        }
        if !swapped {
            break // already sorted
        }
    }
}

// bubbleSort([]int{64, 34, 25, 12, 22, 11, 90}) → [11, 12, 22, 25, 34, 64, 90]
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
      num: 75,
      title: "Sort Colors",
      diff: "medium",
      url: "https://leetcode.com/problems/sort-colors/",
    },
    {
      num: 3011,
      title: "Find if Array Can Be Sorted",
      diff: "medium",
      url: "https://leetcode.com/problems/find-if-array-can-be-sorted/",
    },
    {
      num: 1051,
      title: "Height Checker",
      diff: "easy",
      url: "https://leetcode.com/problems/height-checker/",
    },
    {
      num: 283,
      title: "Move Zeroes",
      diff: "easy",
      url: "https://leetcode.com/problems/move-zeroes/",
    },
    {
      num: 905,
      title: "Sort Array By Parity",
      diff: "easy",
      url: "https://leetcode.com/problems/sort-array-by-parity/",
    },
  ],
  generateSteps,
} satisfies Topic;
