import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import { get } from "../../lib/get";
import type { Edge, Graph, GraphStep, Topic } from "../../types";

interface TreeNode {
  left: number | null;
  right: number | null;
}

// Layout of the FINAL BST (560×320 viewBox) — node id is the value itself.
const BST_GRAPH = {
  nodes: {
    8: { x: 280, y: 50 },
    3: { x: 160, y: 130 },
    10: { x: 400, y: 130 },
    1: { x: 90, y: 210 },
    6: { x: 230, y: 210 },
    14: { x: 470, y: 210 },
    4: { x: 190, y: 280 },
  },
  edges: [
    ["8", "3"],
    ["8", "10"],
    ["3", "1"],
    ["3", "6"],
    ["6", "4"],
    ["10", "14"],
  ],
  directed: true,
  width: 560,
  height: 320,
} satisfies Graph;

const VALUES = [8, 3, 10, 1, 6, 14, 4];
const SEARCH_TARGET = 6;
// Must be a node with two children: that is the case the demo walks through.
const DELETE_TARGET = 3;

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const nodeState: Record<string, GraphNodeState> = {};
  const edgeState: Record<string, GraphEdgeState> = {};
  const nodeValues: Record<string, string> = {}; // overrides a node's displayed value (delete phase)
  const inserted: number[] = [];
  const tree: Record<number, TreeNode> = {}; // value -> { left, right }
  let root: number | null = null;
  let edges: readonly Edge[] = BST_GRAPH.edges; // current visible edges (delete unlinks one)

  for (const id of Object.keys(BST_GRAPH.nodes)) nodeState[id] = "hidden";

  const snap = (op: string, message: string) => {
    steps.push({
      nodeState: { ...nodeState },
      edgeState: { ...edgeState },
      nodeValues: { ...nodeValues },
      edges,
      aux: [
        { label: "operation", value: op },
        {
          label: "inserted",
          value: inserted.length > 0 ? inserted.join(", ") : "—",
        },
      ],
      message,
    });
  };

  snap(
    "—",
    `Empty BST. Inserting in order: ${VALUES.join(", ")}. Smaller goes left, larger goes right.`,
  );

  // Insertions: walk down until an empty slot is found.
  for (const v of VALUES) {
    const id = String(v);
    if (root === null) {
      root = v;
      tree[v] = { left: null, right: null };
      nodeState[id] = "done";
      inserted.push(v);
      snap(`insert(${v})`, `Tree is empty: ${v} becomes the root.`);
      nodeState[id] = "visited";
      continue;
    }
    let cur = root;
    for (;;) {
      const goLeft = v < cur;
      nodeState[String(cur)] = "current";
      snap(
        `insert(${v})`,
        `${v} ${goLeft ? "<" : ">"} ${cur} → going ${goLeft ? "left" : "right"}.`,
      );
      nodeState[String(cur)] = "visited";
      const node = get(tree, cur);
      const next = goLeft ? node.left : node.right;
      if (next === null) {
        if (goLeft) node.left = v;
        else node.right = v;
        tree[v] = { left: null, right: null };
        nodeState[id] = "done";
        edgeState[`${cur}-${v}`] = "used";
        inserted.push(v);
        snap(
          `insert(${v})`,
          `Empty slot: ${v} becomes the ${goLeft ? "left" : "right"} child of ${cur}.`,
        );
        nodeState[id] = "visited";
        break;
      }
      cur = next;
    }
  }

  // The searches below only walk toward values that are in the tree.
  const childOf = (node: number, goLeft: boolean): number => {
    const next = goLeft ? get(tree, node).left : get(tree, node).right;
    if (next === null) {
      throw new RangeError(`${node} has no ${goLeft ? "left" : "right"} child`);
    }
    return next;
  };
  if (root === null) throw new RangeError("The tree is empty");
  const rootValue = root;

  // Search: halving at each level.
  let cur = rootValue;
  const searchPath: number[] = [];
  for (;;) {
    const id = String(cur);
    searchPath.push(cur);
    if (cur === SEARCH_TARGET) {
      nodeState[id] = "done";
      snap(
        `search(${SEARCH_TARGET})`,
        `${SEARCH_TARGET} = ${cur}: found! Path: ${searchPath.join(" → ")}.`,
      );
      break;
    }
    const goLeft = SEARCH_TARGET < cur;
    const next = childOf(cur, goLeft);
    nodeState[id] = "current";
    edgeState[`${cur}-${next}`] = "active";
    snap(
      `search(${SEARCH_TARGET})`,
      `${SEARCH_TARGET} ${goLeft ? "<" : ">"} ${cur} → stepping ${goLeft ? "left" : "right"}.`,
    );
    nodeState[id] = "visited";
    cur = next;
  }

  // Reset the search highlights before the delete phase.
  for (const k of Object.keys(edgeState)) edgeState[k] = "used";
  for (const id of Object.keys(BST_GRAPH.nodes)) {
    if (nodeState[id] !== "hidden") nodeState[id] = "visited";
  }

  // Delete — the trickiest case: the node has two children.
  const del = DELETE_TARGET;
  const delOp = `delete(${del})`;
  let parent: number | null = null;
  cur = rootValue;
  while (cur !== del) {
    const goLeft = del < cur;
    nodeState[String(cur)] = "current";
    if (parent !== null) edgeState[`${parent}-${cur}`] = "active";
    snap(
      delOp,
      `${parent === null ? `${delOp}: find the node first. ` : ""}${del} ${goLeft ? "<" : ">"} ${cur} → going ${goLeft ? "left" : "right"}.`,
    );
    nodeState[String(cur)] = "visited";
    parent = cur;
    cur = childOf(cur, goLeft);
  }

  const { left } = get(tree, del);
  // DELETE_TARGET has two children, so the right one exists.
  const right = childOf(del, false);
  nodeState[String(del)] = "current";
  if (parent !== null) edgeState[`${parent}-${del}`] = "active";
  snap(
    delOp,
    `Found ${del}, but it has two children (${left} and ${right}), so it cannot simply be unlinked.`,
  );

  nodeState[String(del)] = "bad";
  nodeState[String(right)] = "current";
  edgeState[`${del}-${right}`] = "active";
  snap(
    delOp,
    `Inorder successor = the minimum of the right subtree: step right to ${right}…`,
  );

  let succ = right;
  let succParent = del;
  const passed: number[] = []; // right subtree nodes walked through on the way
  for (let next = get(tree, succ).left; next !== null;) {
    nodeState[String(succ)] = "frontier";
    edgeState[`${succ}-${next}`] = "active";
    passed.push(succ);
    succParent = succ;
    succ = next;
    next = get(tree, succ).left;
  }
  nodeState[String(succ)] = "current";
  snap(
    delOp,
    `…then left as far as possible: ${succ} has no left child → the successor is ${succ}.`,
  );

  // The successor has no left child, but it may still have a right one.
  const succRight = get(tree, succ).right;
  const succKind = succRight === null ? "leaf" : "node";
  nodeValues[String(del)] = String(succ);
  nodeState[String(del)] = "done";
  for (const n of passed) nodeState[String(n)] = "visited";
  nodeState[String(succ)] = "bad";
  snap(
    delOp,
    `Copy the successor's value into the node (${del} → ${succ}). Now the ${succKind} ${succ} is a duplicate.`,
  );

  nodeState[String(succ)] = "hidden";
  edges = edges.filter(
    ([a, b]) => !(a === String(succParent) && b === String(succ)),
  );
  delete edgeState[`${succParent}-${succ}`];
  if (succRight !== null) {
    edges = edges.map(([a, b]) =>
      a === String(succ) ? [String(succParent), b] : [a, b],
    );
    delete edgeState[`${succ}-${succRight}`];
    edgeState[`${succParent}-${succRight}`] = "used";
  }
  for (const k of Object.keys(edgeState)) edgeState[k] = "used";
  const kept = [left, succ, succ === right ? succRight : right].filter(
    (v) => v !== null,
  );
  snap(
    delOp,
    `Unlink the old ${succKind} ${succ}${succRight === null ? "" : ` (its right child ${succRight} takes its place)`}. The BST property still holds: ${kept.join(" < ")}.`,
  );

  snap(
    "—",
    "Done: insert & search are O(log n) on average, and delete reduces the two-child case to removing the successor, which has at most one child.",
  );

  return steps;
}

export default {
  id: "bst",
  category: "Trees",
  title: "Binary Search Tree (BST)",
  subtitle:
    "Insert, search & remove: smaller goes left, larger goes right, O(log n) average",
  viz: "graph",
  graph: BST_GRAPH,
  complexity: [
    { operation: "Search", time: "O(log n) avg, O(n) worst", space: "O(h)" },
    { operation: "Insert", time: "O(log n) avg, O(n) worst", space: "O(h)" },
    { operation: "Delete", time: "O(log n) avg, O(n) worst", space: "O(h)" },
    { operation: "Inorder traversal", time: "O(n)", space: "O(h)" },
  ],
  description: [
    "The <b>BST invariant</b>: for every node, all values in the left subtree are smaller and all values in the right subtree are larger than the node's value. This enables binary search: at each node roughly half of the remaining tree is eliminated (in a balanced tree).",
    "In a balanced tree, search, insert and delete are all O(log n). However, inserting sorted data produces a <b>degenerate (chain-shaped) tree</b> with O(n) height. This is why self-balancing variants exist (AVL, red-black tree), which automatically maintain O(log n) height.",
    "A BST's <b>inorder traversal returns values in sorted order</b>. Several interview problems build on this: k-th smallest element (230), BST validation (98), and recovering a BST with two swapped nodes (99).",
    "Deletion is the trickiest operation: for a node with two children, we replace its value with the <b>inorder successor</b> (the minimum of the right subtree), then recursively delete the successor, which has at most one child.",
  ],
  code: {
    javascript: `
// BST: insert, search, delete (by value)
function insert(node, val) {
  if (!node) return { val, left: null, right: null };
  if (val < node.val)      node.left  = insert(node.left, val);
  else if (val > node.val) node.right = insert(node.right, val);
  return node;
}

function search(node, val) {
  if (!node) return false;
  if (val === node.val) return true;
  return val < node.val ? search(node.left, val) : search(node.right, val);
}

function deleteNode(node, val) {
  if (!node) return null;
  if (val < node.val) { node.left  = deleteNode(node.left,  val); return node; }
  if (val > node.val) { node.right = deleteNode(node.right, val); return node; }
  if (!node.left)  return node.right;
  if (!node.right) return node.left;
  // Replace with the inorder successor (minimum of the right subtree)
  let succ = node.right;
  while (succ.left) succ = succ.left;
  node.val   = succ.val;
  node.right = deleteNode(node.right, succ.val);
  return node;
}
`,
    csharp: `
// BST: insert, search, delete (by value)
public class BSTNode {
    public int Val;
    public BSTNode? Left, Right;
    public BSTNode(int val) { Val = val; }
}

public BSTNode? Insert(BSTNode? node, int val) {
    if (node == null) return new BSTNode(val);
    if (val < node.Val) node.Left  = Insert(node.Left,  val);
    else if (val > node.Val) node.Right = Insert(node.Right, val);
    return node;
}

public bool Search(BSTNode? node, int val) {
    if (node == null) return false;
    if (val == node.Val) return true;
    return val < node.Val ? Search(node.Left, val) : Search(node.Right, val);
}

public BSTNode? Delete(BSTNode? node, int val) {
    if (node == null) return null;
    if (val < node.Val) { node.Left  = Delete(node.Left,  val); return node; }
    if (val > node.Val) { node.Right = Delete(node.Right, val); return node; }
    if (node.Left == null)  return node.Right;
    if (node.Right == null) return node.Left;
    // Replace with the inorder successor (minimum of the right subtree)
    var successor = node.Right;
    while (successor.Left != null) successor = successor.Left;
    node.Val   = successor.Val;
    node.Right = Delete(node.Right, successor.Val);
    return node;
}
`,
    go: `
// BST: insert, search, delete (by value)
type BSTNode struct {
    Val   int
    Left  *BSTNode
    Right *BSTNode
}

func insert(node *BSTNode, val int) *BSTNode {
    if node == nil {
        return &BSTNode{Val: val}
    }
    if val < node.Val {
        node.Left = insert(node.Left, val)
    } else if val > node.Val {
        node.Right = insert(node.Right, val)
    }
    return node
}

func search(node *BSTNode, val int) bool {
    if node == nil {
        return false
    }
    if val == node.Val {
        return true
    }
    if val < node.Val {
        return search(node.Left, val)
    }
    return search(node.Right, val)
}

func deleteNode(node *BSTNode, val int) *BSTNode {
    if node == nil {
        return nil
    }
    if val < node.Val {
        node.Left = deleteNode(node.Left, val)
    } else if val > node.Val {
        node.Right = deleteNode(node.Right, val)
    } else {
        if node.Left == nil {
            return node.Right
        }
        if node.Right == nil {
            return node.Left
        }
        // Replace with the inorder successor (minimum of the right subtree)
        succ := node.Right
        for succ.Left != nil {
            succ = succ.Left
        }
        node.Val = succ.Val
        node.Right = deleteNode(node.Right, succ.Val)
    }
    return node
}
`,
  },
  leetcode: [
    {
      num: 700,
      title: "Search in a Binary Search Tree",
      diff: "easy",
      url: "https://leetcode.com/problems/search-in-a-binary-search-tree/",
    },
    {
      num: 701,
      title: "Insert into a Binary Search Tree",
      diff: "medium",
      url: "https://leetcode.com/problems/insert-into-a-binary-search-tree/",
    },
    {
      num: 98,
      title: "Validate Binary Search Tree",
      diff: "medium",
      url: "https://leetcode.com/problems/validate-binary-search-tree/",
    },
    {
      num: 230,
      title: "Kth Smallest Element in a BST",
      diff: "medium",
      url: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/",
    },
    {
      num: 450,
      title: "Delete Node in a BST",
      diff: "medium",
      url: "https://leetcode.com/problems/delete-node-in-a-bst/",
    },
    {
      num: 99,
      title: "Recover Binary Search Tree",
      diff: "medium",
      url: "https://leetcode.com/problems/recover-binary-search-tree/",
    },
  ],
  generateSteps,
} satisfies Topic;
