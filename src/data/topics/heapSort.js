const SAMPLE = [5, 2, 8, 1, 9, 3, 7, 4];

const makeItems = () => SAMPLE.map((v, i) => ({ id: `e${i}`, value: v }));

const snap = (items, states, message, extra = {}) => ({
  items: items.map((it) => ({ ...it })),
  states: { ...states },
  message,
  ...extra,
});

function generateSteps() {
  const a = makeItems();
  const steps = [];
  const n = a.length;
  const done = new Set();

  const mark = (extra) => {
    const r = {};
    done.forEach((d) => (r[d] = "done"));
    extra?.(r);
    return r;
  };

  steps.push(
    snap(
      a,
      {},
      "Heap Sort: build a max-heap, then repeatedly extract the maximum.",
    ),
  );

  const heapify = (size, i) => {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < size && a[l].value > a[largest].value) largest = l;
    if (r < size && a[r].value > a[largest].value) largest = r;
    if (largest !== i) {
      [a[i], a[largest]] = [a[largest], a[i]];
      steps.push(
        snap(
          a,
          mark((rr) => {
            rr[i] = "swap";
            rr[largest] = "swap";
          }),
          `Sift down: ${a[i].value} up, ${a[largest].value} down.`,
          {
            aux: [{ label: "heap size", value: size }],
          },
        ),
      );
      heapify(size, largest);
    }
  };

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
  steps.push(
    snap(a, {}, "Max-heap built: the largest element is at the root."),
  );

  for (let i = n - 1; i > 0; i--) {
    [a[0], a[i]] = [a[i], a[0]];
    done.add(i);
    steps.push(
      snap(
        a,
        mark((r) => (r[0] = "active")),
        `The maximum (${a[i].value}) is moved to the end of the array.`,
        {
          aux: [{ label: "heap size", value: i }],
        },
      ),
    );
    heapify(i, 0);
  }

  const allDone = Object.fromEntries(a.map((_, i) => [i, "done"]));
  steps.push(
    snap(a, allDone, "Done! Every maximum extracted — the array is sorted."),
  );
  return steps;
}

export default {
  id: "heap-sort",
  category: "Sorting",
  title: "Heap Sort",
  subtitle:
    "Builds a max-heap from the array, then repeatedly extracts the maximum to sort in-place, guaranteed O(n log n)",
  badges: ["Sorting", "In-place", "Guaranteed O(n log n)"],
  time: "O(n log n)",
  space: "O(log n)",
  complexity: [
    { operation: "All cases", time: "O(n log n)", space: "O(log n)" },
    { operation: "Heap build", time: "O(n)", space: "O(log n)" },
    { operation: "Single extract", time: "O(log n)", space: "O(log n)" },
  ],
  patterns: ["Heap / Priority Queue", "Partial Sort"],
  viz: "sort",
  description: [
    "<b>Heap sort</b> runs in two phases. First it builds a <b>max-heap</b> in <code>O(n)</code> by calling sift-down (heapify) from the last internal node up to the root. It then repeatedly swaps the root (the maximum) with the last element, shrinks the heap by one, and restores the heap property.",
    "Each extraction is <code>O(log n)</code> and there are n extractions, giving <code>O(n log n)</code> total. Combined with the <code>O(n)</code> build, heap sort is <b>O(n log n) in every case</b> — unlike quick sort, it never degrades in the worst case.",
    "<b>In-place</b> (<code>O(1)</code> extra space), and theoretically superior to quick sort. In practice it is slower: sift-down jumps between distant array indices, making poor use of the cache. Quick sort is typically 2−3× faster.",
    "The <b>partial sort</b> variant is useful when only the k smallest (or largest) elements are needed: build the heap, then do k extractions — this is <code>O(n + k log n)</code>, compared to <code>O(n log n)</code> for a full sort.",
  ],
  code: {
    javascript: `
// Heap sort: build a max-heap, then extract elements one by one
function heapSort(arr) {
  const n = arr.length;
  // Build max-heap
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(arr, n, i);
  // Extract elements one by one
  for (let i = n - 1; i > 0; i--) {
    [arr[0], arr[i]] = [arr[i], arr[0]];
    heapify(arr, i, 0);
  }
  return arr;
}

// Sift down: restore the heap property at node i
function heapify(arr, n, i) {
  let largest = i, l = 2*i+1, r = 2*i+2;
  if (l < n && arr[l] > arr[largest]) largest = l;
  if (r < n && arr[r] > arr[largest]) largest = r;
  if (largest !== i) {
    [arr[i], arr[largest]] = [arr[largest], arr[i]];
    heapify(arr, n, largest);
  }
}

heapSort([12, 11, 13, 5, 6, 7]); // [5,6,7,11,12,13]
`,
    csharp: `
// Heap sort: build a max-heap, then extract elements one by one
void HeapSort(int[] arr) {
    int n = arr.Length;
    // Build max-heap
    for (int i = n / 2 - 1; i >= 0; i--)
        Heapify(arr, n, i);
    // Extract elements one by one
    for (int i = n - 1; i > 0; i--) {
        (arr[0], arr[i]) = (arr[i], arr[0]);
        Heapify(arr, i, 0);
    }
}

// Sift down: restore the heap property at node i
void Heapify(int[] arr, int n, int i) {
    int largest = i, l = 2*i+1, r = 2*i+2;
    if (l < n && arr[l] > arr[largest]) largest = l;
    if (r < n && arr[r] > arr[largest]) largest = r;
    if (largest != i) {
        (arr[i], arr[largest]) = (arr[largest], arr[i]);
        Heapify(arr, n, largest);
    }
}

int[] data = { 12, 11, 13, 5, 6, 7 };
HeapSort(data); // [5, 6, 7, 11, 12, 13]
`,
    go: `
// Heap sort: build a max-heap, then extract elements one by one
package main

func heapSort(arr []int) {
	n := len(arr)
	// Build max-heap
	for i := n/2 - 1; i >= 0; i-- {
		heapify(arr, n, i)
	}
	// Extract elements one by one
	for i := n - 1; i > 0; i-- {
		arr[0], arr[i] = arr[i], arr[0]
		heapify(arr, i, 0)
	}
}

// Sift down: restore the heap property at node i
func heapify(arr []int, n, i int) {
	largest, l, r := i, 2*i+1, 2*i+2
	if l < n && arr[l] > arr[largest] {
		largest = l
	}
	if r < n && arr[r] > arr[largest] {
		largest = r
	}
	if largest != i {
		arr[i], arr[largest] = arr[largest], arr[i]
		heapify(arr, n, largest)
	}
}

func main() {
	data := []int{12, 11, 13, 5, 6, 7}
	heapSort(data) // [5, 6, 7, 11, 12, 13]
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
      num: 215,
      title: "Kth Largest Element in an Array",
      diff: "medium",
      url: "https://leetcode.com/problems/kth-largest-element-in-an-array/",
    },
    {
      num: 347,
      title: "Top K Frequent Elements",
      diff: "medium",
      url: "https://leetcode.com/problems/top-k-frequent-elements/",
    },
    {
      num: 703,
      title: "Kth Largest Element in a Stream",
      diff: "easy",
      url: "https://leetcode.com/problems/kth-largest-element-in-a-stream/",
    },
    {
      num: 295,
      title: "Find Median from Data Stream",
      diff: "hard",
      url: "https://leetcode.com/problems/find-median-from-data-stream/",
    },
    {
      num: 973,
      title: "K Closest Points to Origin",
      diff: "medium",
      url: "https://leetcode.com/problems/k-closest-points-to-origin/",
    },
  ],
  generateSteps,
};
