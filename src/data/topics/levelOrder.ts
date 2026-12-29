import { lookup } from "../../lib/get";
import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import type { Graph, GraphStep, Topic } from "../../types";
// Same BST layout as in tree traversals (560×320 viewBox).
const TREE = {
  nodes: {
    8: { x: 280, y: 50 },
    3: { x: 150, y: 130 },
    10: { x: 410, y: 130 },
    1: { x: 85, y: 210 },
    6: { x: 215, y: 210 },
    14: { x: 475, y: 210 },
    4: { x: 160, y: 280 },
    7: { x: 270, y: 280 },
    13: { x: 420, y: 280 },
  },
  edges: [
    ["8", "3"],
    ["8", "10"],
    ["3", "1"],
    ["3", "6"],
    ["6", "4"],
    ["6", "7"],
    ["10", "14"],
    ["14", "13"],
  ],
  width: 560,
  height: 320,
} satisfies Graph;

// Child relationships: id -> [left, right] (null if absent)
const CHILDREN: Record<string, [string | null, string | null]> = {
  8: ["3", "10"],
  3: ["1", "6"],
  10: [null, "14"],
  1: [null, null],
  6: ["4", "7"],
  14: ["13", null],
  4: [null, null],
  7: [null, null],
  13: [null, null],
};

const ROOT = "8";

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const nodeState: Record<string, GraphNodeState> = {};
  const edgeState: Record<string, GraphEdgeState> = {};
  const levels: string[][] = [];
  let queue = [ROOT];
  nodeState[ROOT] = "frontier";

  const fmtLevels = () =>
    levels.length > 0
      ? `[${levels.map((lv) => `[${lv.join(",")}]`).join(", ")}]`
      : "[]";

  const snap = (message: string) => {
    steps.push({
      nodeState: { ...nodeState },
      edgeState: { ...edgeState },
      aux: [
        { label: "queue", value: `[${queue.join(", ")}]` },
        { label: "levels", value: fmtLevels() },
      ],
      message,
    });
  };

  snap(
    `BFS starts: the root (${ROOT}) is added to the queue. We proceed level by level.`,
  );

  while (queue.length > 0) {
    const size = queue.length;
    const level: string[] = [];
    levels.push(level);

    for (let i = 0; i < size; i++) {
      const node = queue.shift()!;
      nodeState[node] = "current";
      level.push(node);
      snap(`Dequeued: ${node}, an element of level ${levels.length}.`);

      const kids = lookup(CHILDREN, node).filter(
        (c): c is string => c !== null,
      );
      for (const child of kids) {
        queue.push(child);
        nodeState[child] = "frontier";
        edgeState[`${node}-${child}`] = "used";
      }
      nodeState[node] = "done";
      if (kids.length > 0) {
        snap(`${node} done. Children enqueued: ${kids.join(", ")}.`);
      } else {
        snap(`${node} is a leaf with no children. Done.`);
      }
    }
  }

  snap(`Done! Every level processed left to right: ${fmtLevels()}.`);
  return steps;
}

export default {
  id: "level-order",
  category: "Trees",
  title: "Level Order Traversal (BFS)",
  subtitle: "Level order traversal with a queue, level by level",
  complexity: [
    { operation: "Traversal", time: "O(n)", space: "O(w) max width" },
  ],
  viz: "graph",
  graph: TREE,
  description: [
    "<b>Level order traversal</b> visits the tree in horizontal layers: first the root, then the second level, and so on. Unlike DFS, it uses a queue (FIFO) instead of recursion.",
    "The core step is handling <b>level boundaries</b>. At the start of each round we save the current queue size (<code>size</code>); exactly that many nodes belong to the current level. We dequeue them and push their children to the back of the queue, forming the next level.",
    "Many interview problems follow this pattern: average/maximum per level, right side view (last element of each level), zigzag order (reversed on even levels), or the minimum depth of the tree (the level of the first leaf).",
    "Space complexity is <code>O(w)</code>, where w is the width of the widest level, because that many elements are in the queue at once. The widest level can hold up to half the nodes, so the worst case is <code>O(n)</code>.",
  ],
  code: {
    javascript: `
function levelOrder(root) {
  if (root === null) return [];
  const levels = [];
  const queue = [root];

  while (queue.length > 0) {
    const size = queue.length; // this many nodes are on the CURRENT level
    const level = [];
    for (let i = 0; i < size; i++) {
      const node = queue.shift();
      level.push(node.val);
      if (node.left) queue.push(node.left);   // children go to the next level
      if (node.right) queue.push(node.right);
    }
    levels.push(level);
  }
  return levels;
}
`,
    csharp: `
public IList<IList<int>> LevelOrder(TreeNode root) {
    var levels = new List<IList<int>>();
    if (root == null) return levels;

    var queue = new Queue<TreeNode>();
    queue.Enqueue(root);

    while (queue.Count > 0) {
        int size = queue.Count; // size of the current level
        var level = new List<int>();
        for (int i = 0; i < size; i++) {
            TreeNode node = queue.Dequeue();
            level.Add(node.val);
            if (node.left != null) queue.Enqueue(node.left);
            if (node.right != null) queue.Enqueue(node.right);
        }
        levels.Add(level);
    }
    return levels;
}
`,
    go: `
type TreeNode struct {
    Val   int
    Left  *TreeNode
    Right *TreeNode
}

func levelOrder(root *TreeNode) [][]int {
    if root == nil {
        return nil
    }
    var levels [][]int
    queue := []*TreeNode{root}

    for len(queue) > 0 {
        size := len(queue) // size of the current level
        level := make([]int, 0, size)
        for i := 0; i < size; i++ {
            node := queue[0]
            queue = queue[1:]
            level = append(level, node.Val)
            if node.Left != nil {
                queue = append(queue, node.Left)
            }
            if node.Right != nil {
                queue = append(queue, node.Right)
            }
        }
        levels = append(levels, level)
    }
    return levels
}
`,
  },
  leetcode: [
    {
      num: 102,
      title: "Binary Tree Level Order Traversal",
      diff: "medium",
      url: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
    },
    {
      num: 107,
      title: "Binary Tree Level Order Traversal II",
      diff: "medium",
      url: "https://leetcode.com/problems/binary-tree-level-order-traversal-ii/",
    },
    {
      num: 199,
      title: "Binary Tree Right Side View",
      diff: "medium",
      url: "https://leetcode.com/problems/binary-tree-right-side-view/",
    },
    {
      num: 103,
      title: "Binary Tree Zigzag Level Order Traversal",
      diff: "medium",
      url: "https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/",
    },
    {
      num: 637,
      title: "Average of Levels in Binary Tree",
      diff: "easy",
      url: "https://leetcode.com/problems/average-of-levels-in-binary-tree/",
    },
    {
      num: 116,
      title: "Populating Next Right Pointers in Each Node",
      diff: "medium",
      url: "https://leetcode.com/problems/populating-next-right-pointers-in-each-node/",
    },
  ],
  generateSteps,
} satisfies Topic;
