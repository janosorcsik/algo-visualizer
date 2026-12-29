import { get } from "../../lib/get";
import type { GraphNodeState } from "../../components/visualizers/states";
import type { Graph, GraphStep, Topic } from "../../types";
const INSERTS = [5, 15, 1, 3, 8, 12];

// Two 5-node heap clusters side by side: max-heap (left) holds the SMALLER
// half, min-heap (right) holds the LARGER half of the stream.
const GRAPH = {
  width: 560,
  height: 320,
  nodes: {
    L0: { x: 130, y: 60, sub: "max-heap" },
    L1: { x: 75, y: 155 },
    L2: { x: 185, y: 155 },
    L3: { x: 45, y: 250 },
    L4: { x: 105, y: 250 },
    R0: { x: 430, y: 60, sub: "min-heap" },
    R1: { x: 375, y: 155 },
    R2: { x: 485, y: 155 },
    R3: { x: 345, y: 250 },
    R4: { x: 405, y: 250 },
  },
  edges: [
    ["L0", "L1"],
    ["L0", "L2"],
    ["L1", "L3"],
    ["L1", "L4"],
    ["R0", "R1"],
    ["R0", "R2"],
    ["R1", "R3"],
    ["R1", "R4"],
  ],
} satisfies Graph;

type Compare = (a: number, b: number) => number;

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  // small: max-heap, large: min-heap. Real array heaps, same as the code,
  // so the trees and the array chips match what the samples produce.
  const small: number[] = [];
  const large: number[] = [];
  const desc: Compare = (a, b) => b - a;
  const asc: Compare = (a, b) => a - b;

  const push = (heap: number[], compare: Compare, val: number) => {
    heap.push(val);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (compare(get(heap, i), get(heap, p)) >= 0) break;
      [heap[i], heap[p]] = [get(heap, p), get(heap, i)];
      i = p;
    }
  };

  const pop = (heap: number[], compare: Compare) => {
    const top = get(heap, 0);
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last!;
      let i = 0;
      while (true) {
        const l = 2 * i + 1;
        const r = l + 1;
        let best = i;
        if (l < heap.length && compare(get(heap, l), get(heap, best)) < 0)
          best = l;
        if (r < heap.length && compare(get(heap, r), get(heap, best)) < 0)
          best = r;
        if (best === i) break;
        [heap[i], heap[best]] = [get(heap, best), get(heap, i)];
        i = best;
      }
    }
    return top;
  };

  const median = () => {
    if (!small.length && !large.length) return "–";
    if (Math.abs(small.length - large.length) > 1) return "rebalancing…";
    if (small.length === large.length)
      return (get(small, 0) + get(large, 0)) / 2;
    return small.length > large.length ? get(small, 0) : get(large, 0);
  };

  const snap = ({
    current = null,
    message,
  }: {
    current?: string | null;
    message: string;
  }) => {
    const nodeState: Record<string, GraphNodeState> = {};
    const nodeValues: Record<string, number | string> = {};
    const slots: [string, number | undefined][] = [
      ["L0", small[0]],
      ["L1", small[1]],
      ["L2", small[2]],
      ["L3", small[3]],
      ["L4", small[4]],
      ["R0", large[0]],
      ["R1", large[1]],
      ["R2", large[2]],
      ["R3", large[3]],
      ["R4", large[4]],
    ];
    for (const [id, v] of slots) {
      if (v === undefined) {
        nodeState[id] = "hidden";
        nodeValues[id] = "";
      } else {
        nodeState[id] = "visited";
        nodeValues[id] = v;
      }
    }
    if (current) nodeState[current] = "current";
    steps.push({
      nodeState,
      nodeValues,
      edgeState: {},
      aux: [
        { label: "small (max-heap)", value: `[${small.join(", ")}]` },
        { label: "large (min-heap)", value: `[${large.join(", ")}]` },
        { label: "median", value: median() },
      ],
      message,
    });
  };

  snap({
    message:
      "Median of a stream with TWO heaps: the max-heap keeps the smaller half, the min-heap the larger half. The median is always at the roots.",
  });

  for (const v of INSERTS) {
    // Decide which heap the new value belongs to.
    const toSmall = !small.length || v <= get(small, 0);
    if (toSmall) {
      push(small, desc, v);
      snap({
        current: `L${small.indexOf(v)}`,
        message:
          small.length === 1
            ? `Insert ${v}: the small (max-heap) is empty, so it goes there as the first element.`
            : `Insert ${v}: it is ≤ the max-heap root (${small[0]}), so it goes to the SMALL half.`,
      });
    } else {
      push(large, asc, v);
      snap({
        current: `R${large.indexOf(v)}`,
        message: `Insert ${v}: it is greater than the max-heap root (${small[0]}), so it goes to the LARGE half.`,
      });
    }

    // Rebalance: sizes may differ by at most 1.
    if (small.length > large.length + 1) {
      const moved = pop(small, desc);
      push(large, asc, moved);
      snap({
        current: `R${large.indexOf(moved)}`,
        message: `Rebalance: the small half has 2 more elements, so move its max (${moved}) over to the large half. Median: ${median()}.`,
      });
    } else if (large.length > small.length + 1) {
      const moved = pop(large, asc);
      push(small, desc, moved);
      snap({
        current: `L${small.indexOf(moved)}`,
        message: `Rebalance: the large half has 2 more elements, so move its min (${moved}) over to the small half. Median: ${median()}.`,
      });
    } else {
      snap({
        message: `Sizes are balanced (${small.length} vs ${large.length}). The median is ${median()}, read straight from the root${small.length === large.length ? "s" : ""}.`,
      });
    }
  }

  snap({
    message: `Done! After inserting [${INSERTS.join(", ")}] the median is ${median()}. Every insert cost only O(log n), every median read O(1).`,
  });

  return steps;
}

export default {
  id: "two-heaps",
  category: "Trees",
  title: "Two Heaps (Median)",
  subtitle:
    "Median of a data stream using a max-heap and a min-heap balanced in tandem",
  complexity: [
    { operation: "Insert (addNum)", time: "O(log n)", space: "O(1)" },
    { operation: "Find median", time: "O(1)", space: "O(1)" },
    { operation: "Naive (sort per query)", time: "O(n log n)", space: "O(n)" },
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    "The <b>two heaps</b> pattern splits a stream into two halves: a max-heap stores the smaller half (its root is the largest of the small values) and a min-heap stores the larger half (its root is the smallest of the large values).",
    "The invariants: every element of the small half ≤ every element of the large half, and the sizes differ by <b>at most 1</b>. If an insert breaks the size balance, the root of the bigger heap migrates to the other in a single O(log n) move.",
    "With these invariants the <b>median</b> is always available in O(1): the root of the bigger heap (odd count) or the average of the two roots (even count). The same pattern solves sliding-window medians and IPO-style scheduling problems.",
  ],
  code: {
    javascript: `
class Heap {
  constructor(compare) {
    this.compare = compare; // compare(a, b) < 0 → a sits closer to the root
    this.data = [];
  }

  get size() {
    return this.data.length;
  }

  peek() {
    return this.data[0];
  }

  push(val) {
    const d = this.data;
    d.push(val);
    let i = d.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.compare(d[i], d[p]) >= 0) break;
      [d[i], d[p]] = [d[p], d[i]];
      i = p;
    }
  }

  pop() {
    const d = this.data;
    const top = d[0];
    const last = d.pop();
    if (d.length) {
      d[0] = last;
      let i = 0;
      while (true) {
        const l = 2 * i + 1, r = l + 1;
        let best = i;
        if (l < d.length && this.compare(d[l], d[best]) < 0) best = l;
        if (r < d.length && this.compare(d[r], d[best]) < 0) best = r;
        if (best === i) break;
        [d[i], d[best]] = [d[best], d[i]];
        i = best;
      }
    }
    return top;
  }
}

class MedianFinder {
  constructor() {
    this.small = new Heap((a, b) => b - a); // max-heap: smaller half
    this.large = new Heap((a, b) => a - b); // min-heap: larger half
  }

  addNum(num) {
    // Decide the half, then rebalance so sizes differ by at most 1.
    if (this.small.size === 0 || num <= this.small.peek()) this.small.push(num);
    else this.large.push(num);

    if (this.small.size > this.large.size + 1) this.large.push(this.small.pop());
    else if (this.large.size > this.small.size + 1) this.small.push(this.large.pop());
  }

  findMedian() {
    if (this.small.size === this.large.size)
      return (this.small.peek() + this.large.peek()) / 2;
    return this.small.size > this.large.size ? this.small.peek() : this.large.peek();
  }
}
`,
    csharp: `
public class MedianFinder {
    // .NET PriorityQueue is a min-heap; negate priorities for the max-heap.
    private readonly PriorityQueue<int, int> small = new(); // smaller half (max-heap)
    private readonly PriorityQueue<int, int> large = new(); // larger half (min-heap)

    public void AddNum(int num) {
        if (small.Count == 0 || num <= small.Peek()) small.Enqueue(num, -num);
        else large.Enqueue(num, num);

        // Rebalance so sizes differ by at most 1.
        if (small.Count > large.Count + 1) {
            int moved = small.Dequeue();
            large.Enqueue(moved, moved);
        } else if (large.Count > small.Count + 1) {
            int moved = large.Dequeue();
            small.Enqueue(moved, -moved);
        }
    }

    public double FindMedian() {
        if (small.Count == large.Count) return (small.Peek() + large.Peek()) / 2.0;
        return small.Count > large.Count ? small.Peek() : large.Peek();
    }
}
`,
    go: `
import "container/heap"

type MinHeap []int

func (h MinHeap) Len() int           { return len(h) }
func (h MinHeap) Less(i, j int) bool { return h[i] < h[j] }
func (h MinHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *MinHeap) Push(x any)        { *h = append(*h, x.(int)) }
func (h *MinHeap) Pop() any {
    old := *h
    v := old[len(old)-1]
    *h = old[:len(old)-1]
    return v
}

type MaxHeap struct{ MinHeap }

func (h MaxHeap) Less(i, j int) bool { return h.MinHeap[i] > h.MinHeap[j] }

type MedianFinder struct {
    small *MaxHeap // smaller half
    large *MinHeap // larger half
}

func NewMedianFinder() *MedianFinder {
    return &MedianFinder{small: &MaxHeap{}, large: &MinHeap{}}
}

func (m *MedianFinder) AddNum(num int) {
    if m.small.Len() == 0 || num <= m.small.MinHeap[0] {
        heap.Push(m.small, num)
    } else {
        heap.Push(m.large, num)
    }
    // Rebalance so sizes differ by at most 1.
    if m.small.Len() > m.large.Len()+1 {
        heap.Push(m.large, heap.Pop(m.small))
    } else if m.large.Len() > m.small.Len()+1 {
        heap.Push(m.small, heap.Pop(m.large))
    }
}

func (m *MedianFinder) FindMedian() float64 {
    if m.small.Len() == m.large.Len() {
        return float64(m.small.MinHeap[0]+(*m.large)[0]) / 2
    }
    if m.small.Len() > m.large.Len() {
        return float64(m.small.MinHeap[0])
    }
    return float64((*m.large)[0])
}
`,
  },
  leetcode: [
    {
      num: 295,
      title: "Find Median from Data Stream",
      diff: "hard",
      url: "https://leetcode.com/problems/find-median-from-data-stream/",
    },
    {
      num: 480,
      title: "Sliding Window Median",
      diff: "hard",
      url: "https://leetcode.com/problems/sliding-window-median/",
    },
    {
      num: 502,
      title: "IPO",
      diff: "hard",
      url: "https://leetcode.com/problems/ipo/",
    },
    {
      num: 2102,
      title: "Sequentially Ordinal Rank Tracker",
      diff: "hard",
      url: "https://leetcode.com/problems/sequentially-ordinal-rank-tracker/",
    },
  ],
  generateSteps,
} satisfies Topic;
