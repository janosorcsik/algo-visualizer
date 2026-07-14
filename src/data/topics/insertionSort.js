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

  steps.push(
    snap(
      a,
      {},
      "Insertion Sort: we grow the sorted prefix one element at a time.",
    ),
  );

  for (let i = 1; i < a.length; i++) {
    const keyVal = a[i].value;
    const pick = {};
    for (let k = 0; k < i; k++) pick[k] = "done";
    pick[i] = "active";
    steps.push(
      snap(a, pick, `Key: ${keyVal} — inserting it into the sorted prefix.`, {
        pointers: { i },
        aux: [{ label: "key", value: keyVal }],
      }),
    );

    let j = i;
    while (j > 0 && a[j - 1].value > keyVal) {
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
      j--;
      const st = {};
      for (let k = 0; k <= i; k++) st[k] = "done";
      st[j] = "swap";
      st[j + 1] = "compare";
      steps.push(
        snap(a, st, `${a[j + 1].value} > ${keyVal} — the key shifts left.`, {
          pointers: { j },
          aux: [{ label: "key", value: keyVal }],
        }),
      );
    }
  }

  const allDone = Object.fromEntries(a.map((_, i) => [i, "done"]));
  steps.push(
    snap(a, allDone, "Done! Every element inserted — the array is sorted."),
  );
  return steps;
}

export default {
  id: "insertion-sort",
  category: "Sorting",
  title: "Insertion Sort",
  subtitle:
    "Builds the sorted array element by element: inserts each new element into its correct position in the sorted prefix",
  badges: ["Sorting", "Stable", "Fast on Nearly Sorted"],
  time: "O(n²)",
  space: "O(1)",
  complexity: [
    { operation: "Best case (sorted)", time: "O(n)", space: "O(1)" },
    { operation: "Average case", time: "O(n²)", space: "O(1)" },
    { operation: "Worst case (reversed)", time: "O(n²)", space: "O(1)" },
  ],
  patterns: ["Comparison Sort", "Online Sorting"],
  viz: "sort",
  description: [
    "<b>Insertion sort</b> processes elements from left to right. For the element at position <i>i</i> it shifts every larger element in the sorted prefix one step to the right, then <b>inserts</b> the key into the gap — just like sorting playing cards in your hand.",
    "On nearly-sorted arrays very few shifts are needed, so the runtime is <code>O(n)</code>. This makes insertion sort the go-to choice for small arrays and as the base case of hybrid sorts (e.g. <b>Timsort</b>).",
    "<b>Stable</b> and <b>in-place</b>. Its inner loop steps over adjacent elements, which is very cache-friendly — so for small arrays (typically <code>n &lt; 32</code>) it is faster than theoretically superior O(n log n) algorithms.",
    "<b>Timsort</b> — the built-in sort of Python, Java’s object sort, and many other runtimes — uses insertion sort for runs shorter than ~64 elements, then merges them: combining the best properties of both approaches.",
  ],
  code: {
    javascript: `
// Insertion sort: build sorted prefix by inserting one element at a time
function insertionSort(arr) {
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j]; // shift larger element right
      j--;
    }
    arr[j + 1] = key; // insert key into the gap
  }
  return arr;
}

insertionSort([12, 11, 13, 5, 6]); // [5, 6, 11, 12, 13]
`,
    csharp: `
// Insertion sort: build sorted prefix by inserting one element at a time
void InsertionSort(int[] arr) {
    for (int i = 1; i < arr.Length; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j]; // shift larger element right
            j--;
        }
        arr[j + 1] = key; // insert key into the gap
    }
}

int[] data = { 12, 11, 13, 5, 6 };
InsertionSort(data); // [5, 6, 11, 12, 13]
`,
    go: `
// Insertion sort: build sorted prefix by inserting one element at a time
package main

func insertionSort(arr []int) {
	for i := 1; i < len(arr); i++ {
		key := arr[i]
		j := i - 1
		for j >= 0 && arr[j] > key {
			arr[j+1] = arr[j] // shift larger element right
			j--
		}
		arr[j+1] = key // insert key into the gap
	}
}

func main() {
	data := []int{12, 11, 13, 5, 6}
	insertionSort(data) // [5, 6, 11, 12, 13]
}
`,
  },
  leetcode: [
    {
      num: 147,
      title: "Insertion Sort List",
      diff: "medium",
      url: "https://leetcode.com/problems/insertion-sort-list/",
    },
    {
      num: 912,
      title: "Sort an Array",
      diff: "medium",
      url: "https://leetcode.com/problems/sort-an-array/",
    },
    {
      num: 315,
      title: "Count of Smaller Numbers After Self",
      diff: "hard",
      url: "https://leetcode.com/problems/count-of-smaller-numbers-after-self/",
    },
    {
      num: 35,
      title: "Search Insert Position",
      diff: "easy",
      url: "https://leetcode.com/problems/search-insert-position/",
    },
    {
      num: 57,
      title: "Insert Interval",
      diff: "medium",
      url: "https://leetcode.com/problems/insert-interval/",
    },
    {
      num: 1051,
      title: "Height Checker",
      diff: "easy",
      url: "https://leetcode.com/problems/height-checker/",
    },
  ],
  generateSteps,
};
