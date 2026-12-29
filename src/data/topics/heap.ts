import { get } from "../../lib/get";
import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import type { Graph, GraphStep, Topic } from "../../types";
// The heap's 7 positions (array indices) laid out as a complete binary tree (560×300).
const HEAP_GRAPH = {
  nodes: {
    0: { x: 280, y: 50 },
    1: { x: 160, y: 145 },
    2: { x: 400, y: 145 },
    3: { x: 95, y: 245 },
    4: { x: 225, y: 245 },
    5: { x: 335, y: 245 },
    6: { x: 465, y: 245 },
  },
  edges: [
    ["0", "1"],
    ["0", "2"],
    ["1", "3"],
    ["1", "4"],
    ["2", "5"],
    ["2", "6"],
  ],
  width: 560,
  height: 300,
} satisfies Graph;

const INSERTS = [5, 3, 8, 1, 9, 2];

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const heap: number[] = []; // array representation of the heap

  // Each step gets a fresh snapshot of the array.
  const snap = ({
    current = null,
    edge = null,
    badRoot = false,
    message,
  }: {
    current?: number | null;
    edge?: string | null;
    badRoot?: boolean;
    message: string;
  }) => {
    const nodeState: Record<string, GraphNodeState> = {};
    const nodeLabels: Record<string, string> = {};
    for (let i = 0; i < 7; i++) {
      const id = String(i);
      if (i < heap.length) {
        nodeState[id] = "visited";
        nodeLabels[id] = String(heap[i]);
      } else {
        nodeState[id] = "hidden";
      }
    }
    if (current !== null) nodeState[String(current)] = "current";
    if (badRoot) nodeState["0"] = "bad";
    const edgeState: Record<string, GraphEdgeState> = {};
    if (edge) edgeState[edge] = "active";
    steps.push({
      nodeState,
      nodeLabels,
      edgeState,
      aux: [{ label: "array", value: `[${heap.join(", ")}]` }],
      message,
    });
  };

  const parent = (i: number) => Math.floor((i - 1) / 2);
  const swap = (i: number, j: number) => {
    [heap[i], heap[j]] = [get(heap, j), get(heap, i)];
  };

  snap({
    message: `Empty min-heap. Insertions incoming: ${INSERTS.join(", ")}, each followed by sift-up.`,
  });

  for (const value of INSERTS) {
    heap.push(value);
    let i = heap.length - 1;
    snap({
      current: i,
      message: `Insert: ${value} at the first free slot (index ${i}).`,
    });

    // Sift-up: while smaller than parent, swap upward.
    let swapped = false;
    while (i > 0 && get(heap, parent(i)) > get(heap, i)) {
      const p = parent(i);
      swap(p, i);
      swapped = true;
      snap({
        current: p,
        edge: `${p}-${i}`,
        message: `${value} < parent (${heap[i]}): swap, ${value} moves up (index ${p}).`,
      });
      i = p;
    }
    if (!swapped && heap.length > 1) {
      snap({
        current: i,
        message: `${value} ≥ parent (${heap[parent(i)]}): no swap, already in place.`,
      });
    }
  }

  // Extract-min: the root holds the minimum.
  const min = heap[0];
  snap({
    badRoot: true,
    message: `Extract-min: the root (${min}) is the smallest element, removing it.`,
  });

  const last = heap.pop()!; // the heap holds all of INSERTS
  heap[0] = last;
  snap({
    current: 0,
    message: `The last element (${last}) moves to the root, size shrinks to ${heap.length}.`,
  });

  // Sift-down: while there is a smaller child, swap downward.
  let i = 0;
  while (true) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    let smallest = i;
    if (l < heap.length && get(heap, l) < get(heap, smallest)) smallest = l;
    if (r < heap.length && get(heap, r) < get(heap, smallest)) smallest = r;
    if (smallest === i) break;
    swap(i, smallest);
    snap({
      current: smallest,
      edge: `${i}-${smallest}`,
      message: `${last} > smaller child (${heap[i]}): swap downward (index ${smallest}).`,
    });
    i = smallest;
  }
  snap({
    current: i,
    message: `${last} stopped: no smaller child, heap property restored.`,
  });

  snap({
    message: `Done: min-heap [${heap.join(", ")}], new minimum at root: ${heap[0]}.`,
  });
  return steps;
}

export default {
  id: "heap",
  category: "Trees",
  title: "Heap (Min-Heap)",
  subtitle: "Insert with sift-up, extract-min with sift-down",
  complexity: [
    { operation: "Push (sift-up)", time: "O(log n)", space: "O(1)" },
    { operation: "Pop / extract minimum", time: "O(log n)", space: "O(1)" },
    { operation: "Peek / minimum", time: "O(1)", space: "O(1)" },
    { operation: "Build from array", time: "O(n)", space: "O(1)" },
  ],
  viz: "graph",
  graph: HEAP_GRAPH,
  description: [
    "A <b>min-heap</b> is a complete binary tree satisfying the heap property: every node's value is less than or equal to its children's values. This means the minimum always sits at the root and can be read in <code>O(1)</code>.",
    "The heap is stored not with pointers but in an <b>array</b>: the parent of element at index <code>i</code> is at <code>(i-1)/2</code> (integer division), and its children are at <code>2i+1</code> and <code>2i+2</code>. Because the tree is complete, there are no gaps in the array. In the visualization, the circles are array indices and the labels below them show values.",
    "<b>Insert:</b> the new element goes to the first free slot, then sift-up swaps it with its parent until it is no longer smaller. Extract-min: the root is removed, the last element takes its place, and sift-down moves it toward the smaller child. Both are <code>O(log n)</code> since we traverse at most the height of the tree.",
    "Typical use cases: priority queue, top-K problems, merging k sorted lists, running median with two heaps. The same sift-down also sorts an array in place: see <b>Heap Sort</b>.",
  ],
  code: {
    javascript: `
class MinHeap {
  constructor() {
    this.a = []; // array representation
  }

  push(value) {
    this.a.push(value); // to the first free slot
    let i = this.a.length - 1;
    // Sift-up: while smaller than parent, swap upward.
    while (i > 0) {
      const p = (i - 1) >> 1; // parent index
      if (this.a[p] <= this.a[i]) break;
      [this.a[p], this.a[i]] = [this.a[i], this.a[p]];
      i = p;
    }
  }

  pop() {
    const min = this.a[0];
    const last = this.a.pop();
    if (this.a.length > 0) {
      this.a[0] = last; // last element to the root
      let i = 0;
      // Sift-down: always sink toward the SMALLER child.
      while (true) {
        const l = 2 * i + 1, r = 2 * i + 2;
        let m = i;
        if (l < this.a.length && this.a[l] < this.a[m]) m = l;
        if (r < this.a.length && this.a[r] < this.a[m]) m = r;
        if (m === i) break;
        [this.a[i], this.a[m]] = [this.a[m], this.a[i]];
        i = m;
      }
    }
    return min;
  }

  peek() { return this.a[0]; }
  get size() { return this.a.length; }
}
`,
    csharp: `
public class MinHeap {
    private readonly List<int> a = new(); // array representation

    public int Count => a.Count;
    public int Peek() => a[0];

    public void Push(int value) {
        a.Add(value); // to the first free slot
        int i = a.Count - 1;
        // Sift-up: while smaller than parent, swap upward.
        while (i > 0) {
            int p = (i - 1) / 2; // parent index
            if (a[p] <= a[i]) break;
            (a[p], a[i]) = (a[i], a[p]);
            i = p;
        }
    }

    public int Pop() {
        int min = a[0];
        int last = a[^1];
        a.RemoveAt(a.Count - 1);
        if (a.Count > 0) {
            a[0] = last; // last element to the root
            int i = 0;
            // Sift-down: always sink toward the smaller child.
            while (true) {
                int l = 2 * i + 1, r = 2 * i + 2, m = i;
                if (l < a.Count && a[l] < a[m]) m = l;
                if (r < a.Count && a[r] < a[m]) m = r;
                if (m == i) break;
                (a[i], a[m]) = (a[m], a[i]);
                i = m;
            }
        }
        return min;
    }
}
`,
    go: `
type MinHeap struct {
    a []int // array representation
}

func (h *MinHeap) Push(value int) {
    h.a = append(h.a, value) // to the first free slot
    i := len(h.a) - 1
    // Sift-up: while smaller than parent, swap upward.
    for i > 0 {
        p := (i - 1) / 2 // parent index
        if h.a[p] <= h.a[i] {
            break
        }
        h.a[p], h.a[i] = h.a[i], h.a[p]
        i = p
    }
}

func (h *MinHeap) Pop() int {
    min := h.a[0]
    last := h.a[len(h.a)-1]
    h.a = h.a[:len(h.a)-1]
    if len(h.a) > 0 {
        h.a[0] = last // last element to the root
        i := 0
        // Sift-down: always sink toward the smaller child.
        for {
            l, r, m := 2*i+1, 2*i+2, i
            if l < len(h.a) && h.a[l] < h.a[m] {
                m = l
            }
            if r < len(h.a) && h.a[r] < h.a[m] {
                m = r
            }
            if m == i {
                break
            }
            h.a[i], h.a[m] = h.a[m], h.a[i]
            i = m
        }
    }
    return min
}

func (h *MinHeap) Peek() int { return h.a[0] }
func (h *MinHeap) Len() int  { return len(h.a) }
`,
  },
  leetcode: [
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
      num: 23,
      title: "Merge k Sorted Lists",
      diff: "hard",
      url: "https://leetcode.com/problems/merge-k-sorted-lists/",
    },
    {
      num: 295,
      title: "Find Median from Data Stream",
      diff: "hard",
      url: "https://leetcode.com/problems/find-median-from-data-stream/",
    },
    {
      num: 703,
      title: "Kth Largest Element in a Stream",
      diff: "easy",
      url: "https://leetcode.com/problems/kth-largest-element-in-a-stream/",
    },
    {
      num: 973,
      title: "K Closest Points to Origin",
      diff: "medium",
      url: "https://leetcode.com/problems/k-closest-points-to-origin/",
    },
  ],
  generateSteps,
} satisfies Topic;
