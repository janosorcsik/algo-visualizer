import type { Aux, BucketStep, Topic } from "../../types";
import type { BucketItemState } from "../../components/visualizers/states";
import { get } from "../../lib/get";

interface Item {
  id: string;
  value: number;
}
const SAMPLE = [42, 32, 23, 52, 25, 47, 81, 26];
const WIDTH = 20; // each bucket covers a value range of 20
const RANGES = ["0–19", "20–39", "40–59", "60–79", "80–99"];

function generateSteps(): BucketStep[] {
  const items = SAMPLE.map((v, i) => ({ id: `e${i}`, value: v }));
  const input: (Item | null)[] = items.map((it) => ({ ...it }));
  const buckets = RANGES.map(
    (range, i): { id: string; range: string; items: Item[] } => ({
      id: `b${i}`,
      range,
      items: [],
    }),
  );
  const output: (Item | null)[] = Array<null>(items.length).fill(null);
  const steps: BucketStep[] = [];

  const snap = (
    message: string,
    states: Record<string, BucketItemState> = {},
    activeBucket: string | null = null,
    aux?: Aux[],
  ) =>
    steps.push({
      input: input.map((it) => (it ? { ...it } : null)),
      buckets: buckets.map((b) => ({
        ...b,
        items: b.items.map((it) => ({ ...it })),
      })),
      output: output.map((it) => (it ? { ...it } : null)),
      states: { ...states },
      activeBucket,
      message,
      ...(aux ? { aux } : {}),
    });

  snap(
    "Bucket Sort: scatter elements into range buckets, sort each bucket, then gather.",
  );

  // Phase 1, scatter: each element drops into the bucket for its range.
  for (const it of items) {
    const b = Math.floor(it.value / WIDTH);
    input[input.findIndex((x) => x && x.id === it.id)] = null;
    get(buckets, b).items.push({ ...it });
    snap(
      `${it.value} goes to bucket ${get(RANGES, b)}: its index is ⌊${it.value}/${WIDTH}⌋ = ${b}.`,
      { [it.id]: "active" },
      `b${b}`,
      [{ label: "bucket index", value: `⌊${it.value}/${WIDTH}⌋ = ${b}` }],
    );
  }

  // Phase 2: sort each non-trivial bucket with insertion sort.
  for (const b of buckets) {
    const arr = b.items;
    if (arr.length === 0) continue;
    if (arr.length === 1) {
      snap(
        `Bucket ${b.range} holds a single element, so it is already sorted.`,
        { [get(arr, 0).id]: "compare" },
        b.id,
      );
      continue;
    }
    const inBucket = () =>
      Object.fromEntries(
        arr.map((it): [string, BucketItemState] => [it.id, "compare"]),
      );
    snap(
      `Sorting bucket ${b.range} with insertion sort (${arr.length} elements).`,
      inBucket(),
      b.id,
    );
    for (let i = 1; i < arr.length; i++) {
      const key = get(arr, i);
      let j = i - 1;
      while (j >= 0 && get(arr, j).value > key.value) {
        arr[j + 1] = get(arr, j);
        j--;
      }
      arr[j + 1] = key;
      snap(
        j + 1 === i
          ? `${key.value} is already in place inside the bucket.`
          : `${key.value} shifts down before ${get(arr, j + 2).value}.`,
        { ...inBucket(), [key.id]: "active" },
        b.id,
      );
    }
  }

  // Phase 3, gather: concatenate buckets left to right.
  const doneStates: Record<string, BucketItemState> = {};
  let out = 0;
  for (const b of buckets) {
    if (b.items.length === 0) continue;
    for (const it of b.items) {
      output[out++] = { ...it };
      doneStates[it.id] = "done";
    }
    b.items = [];
    snap(
      `Bucket ${b.range} is emptied into the output. Buckets are read in order, so the result stays sorted.`,
      doneStates,
      b.id,
    );
  }

  snap(
    "Done! Scatter + per-bucket sort + gather sorted the array.",
    doneStates,
  );
  return steps;
}

export default {
  id: "bucket-sort",
  category: "Sorting",
  title: "Bucket Sort",
  subtitle:
    "Distributes elements into value-range buckets, sorts each bucket individually, then concatenates them in order",
  complexity: [
    {
      operation: "Best case (uniform spread, k ≈ n)",
      time: "O(n + k)",
      space: "O(n + k)",
    },
    {
      operation: "Average case (uniform input)",
      time: "O(n + n²/k + k)",
      space: "O(n + k)",
    },
    { operation: "Worst case (one bucket)", time: "O(n²)", space: "O(n + k)" },
  ],
  viz: "bucket",
  description: [
    "<b>Bucket sort</b> is a <i>distribution sort</i>: instead of comparing elements against each other, it uses their values to decide where they belong. The value range is split into <code>k</code> equal-width buckets, and each element drops into the bucket covering its range. Here, <code>index = ⌊value / width⌋</code>. The sample fixes the bucket width rather than <code>k</code>, so it expects non-negative values and its bucket count grows with the largest value.",
    "Each bucket is then sorted on its own, typically with <b>insertion sort</b>, since buckets are small and insertion sort is fast on short, nearly-sorted lists. Finally, the buckets are concatenated left to right. Because every element in bucket <i>i</i> is smaller than every element in bucket <i>i+1</i>, the result is already sorted.",
    "When the input is <b>uniformly distributed</b>, each bucket receives about <code>n/k</code> elements and the total runtime is <code>O(n + n²/k + k)</code>. With about as many buckets as elements (<code>k ≈ n</code>) that is <code>O(n)</code>, beating the <code>O(n log n)</code> lower bound of comparison sorts. The catch: with too few buckets, or if all elements land in one bucket (skewed data), it degrades to the inner sort's worst case, <code>O(n²)</code>.",
    "Bucket sort works well on <b>floats in [0, 1)</b>, uniformly spread integers, and problems like <i>Maximum Gap</i> where bucketing by range gives a linear-time answer. Its cousins are counting sort (one bucket per value) and radix sort (bucketing digit by digit).",
  ],
  code: {
    javascript: `
// Bucket sort: scatter into range buckets, sort each, gather in order
// (expects non-negative values: the first bucket starts at 0)
function bucketSort(arr, width = 20) {
  const max = arr.reduce((m, v) => Math.max(m, v), 0);
  const k = Math.floor(max / width) + 1;
  const buckets = Array.from({ length: k }, () => []);

  for (const v of arr) {
    buckets[Math.floor(v / width)].push(v); // scatter
  }

  for (const bucket of buckets) {
    insertionSort(bucket); // sort each bucket (small → cheap)
  }

  return buckets.flat(); // gather: concatenation is already sorted
}

function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > key) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = key;
  }
}

bucketSort([42, 32, 23, 52, 25, 47, 81, 26]); // [23, 25, 26, 32, 42, 47, 52, 81]
`,
    csharp: `
// Bucket sort: scatter into range buckets, sort each, gather in order
// (expects non-negative values: the first bucket starts at 0)
public List<int> BucketSort(int[] arr, int width = 20) {
    int k = arr.DefaultIfEmpty(0).Max() / width + 1;
    var buckets = new List<int>[k];
    for (int i = 0; i < k; i++) buckets[i] = new List<int>();

    foreach (int v in arr) {
        buckets[v / width].Add(v); // scatter
    }

    var result = new List<int>();
    foreach (var bucket in buckets) {
        InsertionSort(bucket); // sort each bucket (small → cheap)
        result.AddRange(bucket); // gather: concatenation is already sorted
    }
    return result;
}

private void InsertionSort(List<int> a) {
    for (int i = 1; i < a.Count; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
    }
}

// BucketSort(new[] { 42, 32, 23, 52, 25, 47, 81, 26 }) → [23, 25, 26, 32, 42, 47, 52, 81]
`,
    go: `
// Bucket sort: scatter into range buckets, sort each, gather in order
// (expects non-negative values: the first bucket starts at 0)
func bucketSort(arr []int, width int) []int {
    maxV := 0
    for _, v := range arr {
        if v > maxV {
            maxV = v
        }
    }
    buckets := make([][]int, maxV/width+1)

    for _, v := range arr {
        i := v / width
        buckets[i] = append(buckets[i], v) // scatter
    }

    result := make([]int, 0, len(arr))
    for _, bucket := range buckets {
        insertionSort(bucket)              // sort each bucket (small → cheap)
        result = append(result, bucket...) // gather: already sorted
    }
    return result
}

func insertionSort(a []int) {
    for i := 1; i < len(a); i++ {
        key, j := a[i], i-1
        for j >= 0 && a[j] > key {
            a[j+1] = a[j]
            j--
        }
        a[j+1] = key
    }
}

// bucketSort([]int{42, 32, 23, 52, 25, 47, 81, 26}, 20) → [23, 25, 26, 32, 42, 47, 52, 81]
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
      num: 164,
      title: "Maximum Gap",
      diff: "medium",
      url: "https://leetcode.com/problems/maximum-gap/",
    },
    {
      num: 451,
      title: "Sort Characters By Frequency",
      diff: "medium",
      url: "https://leetcode.com/problems/sort-characters-by-frequency/",
    },
    {
      num: 347,
      title: "Top K Frequent Elements",
      diff: "medium",
      url: "https://leetcode.com/problems/top-k-frequent-elements/",
    },
    {
      num: 75,
      title: "Sort Colors",
      diff: "medium",
      url: "https://leetcode.com/problems/sort-colors/",
    },
  ],
  generateSteps,
} satisfies Topic;
