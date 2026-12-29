import { lookup } from "../../lib/get";
import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import type { Graph, GraphStep, Topic } from "../../types";
// Binary search tree (BST) with fixed layout for SVG (560×320 viewBox).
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

// Child relationships: id -> { l: left, r: right }
const CHILDREN: Record<string, { l: string | null; r: string | null }> = {
  8: { l: "3", r: "10" },
  3: { l: "1", r: "6" },
  10: { l: null, r: "14" },
  1: { l: null, r: null },
  6: { l: "4", r: "7" },
  14: { l: "13", r: null },
  4: { l: null, r: null },
  7: { l: null, r: null },
  13: { l: null, r: null },
};

const ROOT = "8";

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const nodeState: Record<string, GraphNodeState> = {};
  const edgeState: Record<string, GraphEdgeState> = {};
  const order: string[] = [];
  let depth = 0;

  const snap = (message: string) => {
    steps.push({
      nodeState: { ...nodeState },
      edgeState: { ...edgeState },
      aux: [
        { label: "order", value: order.length > 0 ? order.join(", ") : "—" },
        { label: "recursion", value: `depth: ${depth}` },
      ],
      message,
    });
  };

  snap(
    `Inorder DFS starts from the root (${ROOT}): left subtree → node → right subtree.`,
  );

  const visit = (id: string, parent: string | null) => {
    depth++;
    nodeState[id] = "current";
    if (parent) edgeState[`${parent}-${id}`] = "active";
    const { l, r } = lookup(CHILDREN, id);
    if (!l && !r) {
      snap(`Entering leaf node ${id} (depth ${depth}): no children.`);
    } else if (!l) {
      snap(
        `Entering: ${id} (depth ${depth}). No left subtree, so the node itself is next.`,
      );
    } else {
      snap(
        `Entering: ${id} (depth ${depth}). Recursing into the left subtree first.`,
      );
    }

    if (l) {
      nodeState[id] = "frontier";
      visit(l, id);
      nodeState[id] = "current";
      snap(`${id}: left subtree done, now the node itself.`);
    }

    order.push(id);
    nodeState[id] = "done";
    snap(`${id} recorded as element #${order.length} in order.`);

    if (r) visit(r, id);

    if (parent) edgeState[`${parent}-${id}`] = "done";
    depth--;
  };

  visit(ROOT, null);

  snap(
    `Done! Inorder traversal of a BST yields SORTED order: ${order.join(", ")}.`,
  );
  return steps;
}

export default {
  id: "tree-traversal",
  category: "Trees",
  title: "Tree Traversals (Inorder DFS)",
  subtitle: "Preorder, inorder and postorder: recursive depth-first traversals",
  complexity: [
    {
      operation: "In-order / pre-order / post-order",
      time: "O(n)",
      space: "O(h)",
    },
    { operation: "Level-order (BFS)", time: "O(n)", space: "O(w) max width" },
    { operation: "Morris traversal (in-order)", time: "O(n)", space: "O(1)" },
  ],
  viz: "graph",
  graph: TREE,
  description: [
    "Binary tree <b>depth-first traversal (DFS)</b> has three classic orderings, depending on WHEN the node is processed relative to the two recursive calls: preorder (node → left → right), inorder (left → node → right) and postorder (left → right → node).",
    "Inorder traversal's key property: on a <b>binary search tree (BST) it returns values in sorted order</b>. That's why it's used for BST validation or finding the k-th smallest element.",
    "When to use which? <b>Preorder:</b> copying or serializing a tree (root comes first). Postorder: deleting a tree, aggregating subtree results (children finish first). Inorder: anything requiring sorted order from a BST.",
    "Recursion depth equals the tree height, so space complexity is <code>O(h)</code>: <code>O(log n)</code> for a balanced tree, <code>O(n)</code> for a degenerate (chain) tree. The traversal can also be implemented iteratively with an explicit stack.",
  ],
  code: {
    javascript: `
function inorder(node, out = []) {
  if (node === null) return out;

  // For PREORDER, this is where: out.push(node.val)
  inorder(node.left, out);    // 1. left subtree recursively
  out.push(node.val);         // 2. INORDER: node goes BETWEEN the two calls
  inorder(node.right, out);   // 3. right subtree recursively
  // For POSTORDER, this is where: out.push(node.val)

  return out;
}
`,
    csharp: `
public IList<int> InorderTraversal(TreeNode root) {
    var result = new List<int>();
    Walk(root, result);
    return result;
}

private void Walk(TreeNode node, List<int> result) {
    if (node == null) return;

    // For PREORDER, this is where: result.Add(node.val)
    Walk(node.left, result);   // 1. left subtree
    result.Add(node.val);      // 2. INORDER: node between the calls
    Walk(node.right, result);  // 3. right subtree
    // For POSTORDER, this is where: result.Add(node.val)
}
`,
    go: `
type TreeNode struct {
    Val   int
    Left  *TreeNode
    Right *TreeNode
}

func inorderTraversal(root *TreeNode) []int {
    var result []int
    var walk func(node *TreeNode)
    walk = func(node *TreeNode) {
        if node == nil {
            return
        }
        // For PREORDER, this is where: result = append(result, node.Val)
        walk(node.Left)                   // 1. left subtree
        result = append(result, node.Val) // 2. INORDER: node in the middle
        walk(node.Right)                  // 3. right subtree
        // For POSTORDER, this is where: result = append(result, node.Val)
    }
    walk(root)
    return result
}
`,
  },
  leetcode: [
    {
      num: 94,
      title: "Binary Tree Inorder Traversal",
      diff: "easy",
      url: "https://leetcode.com/problems/binary-tree-inorder-traversal/",
    },
    {
      num: 144,
      title: "Binary Tree Preorder Traversal",
      diff: "easy",
      url: "https://leetcode.com/problems/binary-tree-preorder-traversal/",
    },
    {
      num: 145,
      title: "Binary Tree Postorder Traversal",
      diff: "easy",
      url: "https://leetcode.com/problems/binary-tree-postorder-traversal/",
    },
    {
      num: 104,
      title: "Maximum Depth of Binary Tree",
      diff: "easy",
      url: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
    },
    {
      num: 226,
      title: "Invert Binary Tree",
      diff: "easy",
      url: "https://leetcode.com/problems/invert-binary-tree/",
    },
    {
      num: 543,
      title: "Diameter of Binary Tree",
      diff: "easy",
      url: "https://leetcode.com/problems/diameter-of-binary-tree/",
    },
  ],
  generateSteps,
} satisfies Topic;
