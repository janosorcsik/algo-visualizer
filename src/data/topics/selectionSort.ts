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

  steps.push(
    snap(
      a,
      {},
      "Selection Sort: we move the minimum of the unsorted portion to the front.",
    ),
  );

  for (let i = 0; i < a.length - 1; i++) {
    let min = i;
    const base = () => {
      const s: SortStates = {};
      for (let k = 0; k < i; k++) s[k] = "done";
      return s;
    };

    const st0 = base();
    st0[min] = "pivot";
    steps.push(
      snap(
        a,
        st0,
        `Position ${i}: searching for the minimum; first candidate: ${get(a, min).value}.`,
        {
          pointers: { i, min },
          aux: [{ label: "minimum", value: get(a, min).value }],
        },
      ),
    );

    for (let j = i + 1; j < a.length; j++) {
      if (get(a, j).value < get(a, min).value) {
        min = j;
        const st = base();
        st[i] = "active";
        st[min] = "compare";
        steps.push(
          snap(
            a,
            st,
            `${get(a, min).value} is smaller: new minimum candidate (index ${min}).`,
            {
              pointers: { i, min },
              aux: [{ label: "minimum", value: get(a, min).value }],
            },
          ),
        );
      }
    }

    if (min !== i) {
      [a[i], a[min]] = [get(a, min), get(a, i)];
      const st = base();
      st[i] = "swap";
      st[min] = "swap";
      steps.push(
        snap(a, st, `Swap: ${get(a, i).value} goes to position ${i}.`, {
          pointers: { i },
        }),
      );
    } else {
      const st = base();
      st[i] = "done";
      steps.push(
        snap(a, st, `${get(a, i).value} is already in place, no swap.`, {
          pointers: { i },
        }),
      );
    }
  }

  const allDone: SortStates = Object.fromEntries(
    a.map((_, i) => [i, "done" as const]),
  );
  steps.push(
    snap(
      a,
      allDone,
      "Done! Every minimum is in place, so the array is sorted.",
    ),
  );
  return steps;
}

export default {
  id: "selection-sort",
  category: "Sorting",
  title: "Selection Sort",
  subtitle:
    "At each step selects the minimum of the unsorted portion and swaps it into place",
  complexity: [
    { operation: "All cases (comparisons)", time: "O(n²)", space: "O(1)" },
    { operation: "Swaps (at most n−1)", time: "O(n)", space: "O(1)" },
  ],
  viz: "sort",
  description: [
    "<b>Selection sort</b> divides the array into a sorted prefix and an unsorted suffix. In iteration <i>i</i> it scans the suffix, finds the minimum, and swaps it into position <i>i</i>, growing the sorted portion by one.",
    "Unlike bubble sort, selection sort performs <b>at most n−1 swaps</b>, or O(n) writes in total. This can matter when writes are expensive (e.g., flash memory). The number of comparisons, however, is always <code>O(n²)</code>.",
    "In its basic form it is <b>not stable</b>: a single swap can change the relative order of equal elements. A stable variant exists but complicates the implementation without improving the complexity.",
    "It is simple to implement and performs acceptably on very small arrays, although for tiny inputs the standard choice is <b>insertion sort</b>, which is adaptive and does fewer comparisons on average (this is what library sorts use as their small-array base case).",
  ],
  code: {
    javascript: `
// Selection sort: swap the minimum of the unsorted portion to the front
function selectionSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
    }
  }
  return arr;
}

selectionSort([64, 25, 12, 22, 11]); // [11, 12, 22, 25, 64]
`,
    csharp: `
// Selection sort: swap the minimum of the unsorted portion to the front
public void SelectionSort(int[] arr) {
    int n = arr.Length;
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) minIdx = j;
        }
        if (minIdx != i)
            (arr[i], arr[minIdx]) = (arr[minIdx], arr[i]);
    }
}

// SelectionSort(new[] { 64, 25, 12, 22, 11 }) → [11, 12, 22, 25, 64]
`,
    go: `
// Selection sort: swap the minimum of the unsorted portion to the front
func selectionSort(arr []int) {
    n := len(arr)
    for i := 0; i < n-1; i++ {
        minIdx := i
        for j := i + 1; j < n; j++ {
            if arr[j] < arr[minIdx] {
                minIdx = j
            }
        }
        if minIdx != i {
            arr[i], arr[minIdx] = arr[minIdx], arr[i]
        }
    }
}

// selectionSort([]int{64, 25, 12, 22, 11}) → [11, 12, 22, 25, 64]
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
      num: 2974,
      title: "Minimum Number Game",
      diff: "easy",
      url: "https://leetcode.com/problems/minimum-number-game/",
    },
    {
      num: 414,
      title: "Third Maximum Number",
      diff: "easy",
      url: "https://leetcode.com/problems/third-maximum-number/",
    },
    {
      num: 973,
      title: "K Closest Points to Origin",
      diff: "medium",
      url: "https://leetcode.com/problems/k-closest-points-to-origin/",
    },
    {
      num: 1464,
      title: "Maximum Product of Two Elements in an Array",
      diff: "easy",
      url: "https://leetcode.com/problems/maximum-product-of-two-elements-in-an-array/",
    },
  ],
  generateSteps,
} satisfies Topic;
