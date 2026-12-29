import type { ArrayStep, Topic } from "../../types";
import type { ArrayState } from "../../components/visualizers/states";
const CAP = 6;

function generateSteps(): ArrayStep[] {
  const steps: ArrayStep[] = [];
  const buffer = Array<string | null>(CAP).fill(null);
  let front = 0;
  let rear = 0;
  let size = 0;

  const snap = (
    op: string,
    states: Record<number, ArrayState>,
    message: string,
  ) => {
    steps.push({
      values: [...buffer],
      pointers: { front, rear },
      states,
      aux: [
        { label: "size", value: `${size}/${CAP}` },
        { label: "operation", value: op },
      ],
      message,
    });
  };

  snap(
    "—",
    {},
    `Circular buffer (capacity ${CAP}): the front and rear pointers wrap around.`,
  );

  const enqueue = (v: string) => {
    const at = rear;
    buffer[at] = v;
    rear = (rear + 1) % CAP;
    size++;
    snap(
      `enqueue('${v}')`,
      { [at]: "current" },
      rear === 0
        ? `enqueue('${v}'): writing to cell ${at}, the last one, so rear wraps around → 0!`
        : at < front
          ? `enqueue('${v}'): writing to cell ${at}, freed by an earlier dequeue; rear → ${rear}.`
          : `enqueue('${v}'): writing to cell ${at}, rear → ${rear}.`,
    );
  };

  const dequeue = () => {
    const at = front;
    const v = buffer[at];
    snap(
      "dequeue()",
      { [at]: "current" },
      `dequeue(): front is at cell ${at}. Removing '${v}'.`,
    );
    buffer[at] = null;
    front = (front + 1) % CAP;
    size--;
    snap(
      "dequeue()",
      { [at]: "done" },
      `'${v}' removed, cell freed, front → ${front}.`,
    );
  };

  enqueue("A");
  enqueue("B");
  enqueue("C");
  enqueue("D");
  dequeue();
  dequeue();
  enqueue("E");
  enqueue("F");
  enqueue("G");
  dequeue();

  snap(
    "—",
    {},
    "FIFO done: the pointers wrap around, so no element shifting is needed. Every operation is O(1).",
  );

  return steps;
}

export default {
  id: "queue",
  category: "Stacks & Queues",
  title: "Queue",
  subtitle: "FIFO queue with a circular buffer for O(1) enqueue and dequeue",
  viz: "array",
  complexity: [
    { operation: "Enqueue (insert)", time: "O(1)", space: "O(1)" },
    { operation: "Dequeue (remove)", time: "O(1)", space: "O(1)" },
    { operation: "Peek / Front", time: "O(1)", space: "O(1)" },
    { operation: "Search", time: "O(n)", space: "O(1)" },
  ],
  description: [
    "A <b>queue</b> maintains FIFO order: elements enter at the back and leave from the front. This makes it the natural choice for BFS, task scheduling, and any level-by-level processing.",
    'The visualization shows a <b>circular buffer</b>: the <code>front</code> and <code>rear</code> pointers wrap around the fixed-size array, so after a dequeue no elements need to be shifted. Every operation is O(1). Notice how after inserting F the rear "wraps around" to cell 0, so G lands in a cell that an earlier dequeue freed!',
    "In BFS, the queue guarantees that all vertices at distance <i>d</i> from the source are visited before any vertex at distance <i>d</i>+1. This <b>shortest path guarantee</b> follows solely from the FIFO property. With a stack we would get DFS instead.",
    "A <b>deque</b> (double-ended queue) allows O(1) insertion and deletion at both ends, which is needed for the Sliding Window Maximum problem. A common interview variant is the two-stack queue, which gives amortized O(1) dequeue without a linked list.",
  ],
  code: {
    javascript: `
// Circular buffer queue — O(1) enqueue and dequeue
class CircularQueue {
  constructor(k) {
    this.buf = new Array(k).fill(null);
    this.front = 0;
    this.rear = 0;
    this.size = 0;
    this.k = k;
  }

  enqueue(val) {
    if (this.isFull()) return false;
    this.buf[this.rear] = val;
    this.rear = (this.rear + 1) % this.k;
    this.size++;
    return true;
  }

  dequeue() {
    if (this.isEmpty()) return false;
    this.buf[this.front] = null;
    this.front = (this.front + 1) % this.k;
    this.size--;
    return true;
  }

  peek()    { return this.isEmpty() ? null : this.buf[this.front]; }
  isEmpty() { return this.size === 0; }
  isFull()  { return this.size === this.k; }
}

const q = new CircularQueue(6);
q.enqueue('A'); q.enqueue('B'); q.enqueue('C'); q.enqueue('D');
q.dequeue();    q.dequeue();
q.enqueue('E'); q.enqueue('F'); q.enqueue('G');
// rear wrapped around after 'F': 'G' lands at index 0 — no element shifting needed
`,
    csharp: `
// Circular buffer queue — O(1) enqueue and dequeue
public class CircularQueue {
    private readonly string?[] buf;
    private int front, rear, size, k;

    public CircularQueue(int k) {
        buf = new string?[k];
        this.k = k;
    }

    public bool Enqueue(string val) {
        if (IsFull()) return false;
        buf[rear] = val;
        rear = (rear + 1) % k;
        size++;
        return true;
    }

    public bool Dequeue() {
        if (IsEmpty()) return false;
        buf[front] = null;
        front = (front + 1) % k;
        size--;
        return true;
    }

    public string? Peek()   => IsEmpty() ? null : buf[front];
    public bool IsEmpty()   => size == 0;
    public bool IsFull()    => size == k;
}

// var q = new CircularQueue(6);
// q.Enqueue("A"); q.Enqueue("B"); q.Enqueue("C"); q.Enqueue("D");
// q.Dequeue();    q.Dequeue();
// q.Enqueue("E"); q.Enqueue("F"); q.Enqueue("G");
// rear wrapped around after "F": "G" lands at index 0 — no element shifting needed
`,
    go: `
// Circular buffer queue — O(1) enqueue and dequeue
type CircularQueue struct {
    buf         []string
    front, rear int
    size, k     int
}

func NewCircularQueue(k int) *CircularQueue {
    return &CircularQueue{buf: make([]string, k), k: k}
}

func (q *CircularQueue) Enqueue(val string) bool {
    if q.IsFull() {
        return false
    }
    q.buf[q.rear] = val
    q.rear = (q.rear + 1) % q.k
    q.size++
    return true
}

func (q *CircularQueue) Dequeue() bool {
    if q.IsEmpty() {
        return false
    }
    q.buf[q.front] = ""
    q.front = (q.front + 1) % q.k
    q.size--
    return true
}

func (q *CircularQueue) Peek() string {
    if q.IsEmpty() {
        return ""
    }
    return q.buf[q.front]
}
func (q *CircularQueue) IsEmpty() bool { return q.size == 0 }
func (q *CircularQueue) IsFull() bool  { return q.size == q.k }

// q := NewCircularQueue(6)
// q.Enqueue("A"); q.Enqueue("B"); q.Enqueue("C"); q.Enqueue("D")
// q.Dequeue();    q.Dequeue()
// q.Enqueue("E"); q.Enqueue("F"); q.Enqueue("G")
// rear wrapped around after "F": "G" lands at index 0 — no element shifting needed
`,
  },
  leetcode: [
    {
      num: 622,
      title: "Design Circular Queue",
      diff: "medium",
      url: "https://leetcode.com/problems/design-circular-queue/",
    },
    {
      num: 102,
      title: "Binary Tree Level Order Traversal",
      diff: "medium",
      url: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
    },
    {
      num: 200,
      title: "Number of Islands",
      diff: "medium",
      url: "https://leetcode.com/problems/number-of-islands/",
    },
    {
      num: 994,
      title: "Rotting Oranges",
      diff: "medium",
      url: "https://leetcode.com/problems/rotting-oranges/",
    },
    {
      num: 239,
      title: "Sliding Window Maximum",
      diff: "hard",
      url: "https://leetcode.com/problems/sliding-window-maximum/",
    },
    {
      num: 933,
      title: "Number of Recent Calls",
      diff: "easy",
      url: "https://leetcode.com/problems/number-of-recent-calls/",
    },
  ],
  generateSteps,
} satisfies Topic;
