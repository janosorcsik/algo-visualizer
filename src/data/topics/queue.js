const CAP = 6;

function generateSteps() {
  const steps = [];
  const buffer = Array(CAP).fill(null);
  let front = 0;
  let rear = 0;
  let size = 0;

  const snap = (op, states, message) => {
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
    "Circular buffer (capacity 6): the front and rear pointers wrap around.",
  );

  const enqueue = (v) => {
    const at = rear;
    const wrapped = size > 0 && at < front;
    buffer[at] = v;
    rear = (rear + 1) % CAP;
    size++;
    snap(
      `enqueue('${v}')`,
      { [at]: "current" },
      wrapped
        ? `enqueue('${v}'): rear wrapped around — writing to cell ${at}!`
        : `enqueue('${v}'): writing to cell ${at}, rear → ${rear}.`,
    );
  };

  const dequeue = () => {
    const at = front;
    const v = buffer[at];
    snap(
      "dequeue()",
      { [at]: "current" },
      `dequeue(): front is at cell ${at} — removing: '${v}'.`,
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
    "FIFO done: the pointers wrap around, no element shifting needed — O(1) operations.",
  );

  return steps;
}

export default {
  id: "queue",
  category: "Data Structures",
  title: "Queue",
  subtitle: "FIFO queue with circular buffer – O(1) enqueue and dequeue",
  badges: ["FIFO", "O(1) operations"],
  time: "O(1) per operation",
  space: "O(n)",
  viz: "array",
  complexity: [
    { operation: "Enqueue (insert)", time: "O(1)", space: "O(1)" },
    { operation: "Dequeue (remove)", time: "O(1)", space: "O(1)" },
    { operation: "Peek / Front", time: "O(1)", space: "O(1)" },
    { operation: "Search", time: "O(n)", space: "O(1)" },
  ],
  patterns: ["BFS / Level-order", "Sliding Window Maximum", "Task Scheduling"],
  description: [
    "A <b>queue</b> maintains FIFO order: elements <b>enter at the back</b> and <b>leave from the front</b>. This makes it the natural choice for BFS, task scheduling, and any level-by-level processing.",
    'The visualization shows a <b>circular buffer</b>: the <code>front</code> and <code>rear</code> pointers wrap around the fixed-size array, so after a dequeue <b>no elements need to be shifted</b> — every operation is O(1). Notice how when inserting G, the rear "wraps around" to cell 0!',
    "In BFS, the queue guarantees that all vertices at distance <i>d</i> from the source are visited before any vertex at distance <i>d</i>+1. This <b>shortest path guarantee</b> follows solely from the FIFO property — with a stack we would get DFS instead.",
    "A <b>deque</b> (double-ended queue) allows O(1) insertion and deletion at both ends — this is needed for the Sliding Window Maximum problem. A common interview variant is the <b>two-stack queue</b>, which gives amortized O(1) dequeue without a linked list.",
  ],
  code: {
    javascript: `
// Queue: enqueue, dequeue — BFS level-order traversal
function levelOrder(root) {
  if (!root) return [];
  const result = [];
  const queue = [root];

  while (queue.length > 0) {
    const size = queue.length;
    const level = [];
    for (let i = 0; i < size; i++) {
      const node = queue.shift(); // remove from front (FIFO)
      level.push(node.val);
      if (node.left)  queue.push(node.left);  // insert at back
      if (node.right) queue.push(node.right);
    }
    result.push(level);
  }
  return result;
}
`,
    csharp: `
// Queue: enqueue, dequeue — BFS level-order traversal
public class TreeNode {
    public int Val;
    public TreeNode? Left, Right;
    public TreeNode(int val) { Val = val; }
}

IList<IList<int>> LevelOrder(TreeNode? root) {
    var result = new List<IList<int>>();
    if (root == null) return result;

    var queue = new Queue<TreeNode>();
    queue.Enqueue(root);

    while (queue.Count > 0) {
        int size = queue.Count;
        var level = new List<int>();
        for (int i = 0; i < size; i++) {
            var node = queue.Dequeue(); // remove from front (FIFO)
            level.Add(node.Val);
            if (node.Left != null)  queue.Enqueue(node.Left);  // insert at back
            if (node.Right != null) queue.Enqueue(node.Right);
        }
        result.Add(level);
    }
    return result;
}
`,
    go: `
// Queue: enqueue, dequeue — BFS level-order traversal
type TreeNode struct {
    Val   int
    Left  *TreeNode
    Right *TreeNode
}

func levelOrder(root *TreeNode) [][]int {
    if root == nil {
        return nil
    }
    var result [][]int
    queue := []*TreeNode{root}

    for len(queue) > 0 {
        size := len(queue)
        level := make([]int, 0, size)
        for i := 0; i < size; i++ {
            node := queue[0]   // remove from front (FIFO)
            queue = queue[1:]
            level = append(level, node.Val)
            if node.Left != nil  { queue = append(queue, node.Left) }  // insert at back
            if node.Right != nil { queue = append(queue, node.Right) }
        }
        result = append(result, level)
    }
    return result
}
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
};
