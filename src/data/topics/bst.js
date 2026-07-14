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
};

const VALUES = [8, 3, 10, 1, 6, 14, 4];
const SEARCH_TARGET = 6;

function generateSteps() {
  const steps = [];
  const nodeState = {};
  const edgeState = {};
  const nodeValues = {}; // overrides a node's displayed value (delete phase)
  const inserted = [];
  const tree = {}; // value -> { left, right }
  let root = null;
  let edges = BST_GRAPH.edges; // current visible edges (delete unlinks one)

  for (const id of Object.keys(BST_GRAPH.nodes)) nodeState[id] = "hidden";

  const snap = (op, message) => {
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
    "Empty BST. Inserting in order: 8, 3, 10, 1, 6, 14, 4 — smaller goes left, larger goes right.",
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
      const next = goLeft ? tree[cur].left : tree[cur].right;
      if (next === null) {
        if (goLeft) tree[cur].left = v;
        else tree[cur].right = v;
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

  // Search: search(6) — halving at each level.
  let cur = root;
  for (;;) {
    const id = String(cur);
    if (cur === SEARCH_TARGET) {
      nodeState[id] = "done";
      snap(
        `search(${SEARCH_TARGET})`,
        `${SEARCH_TARGET} = ${cur} — found! Path: 8 → 3 → 6.`,
      );
      break;
    }
    const goLeft = SEARCH_TARGET < cur;
    const next = goLeft ? tree[cur].left : tree[cur].right;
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

  // Delete: delete(3) — the trickiest case: the node has two children.
  nodeState["8"] = "current";
  snap("delete(3)", "delete(3): find the node first — 3 < 8 → going left.");
  nodeState["8"] = "visited";

  nodeState["3"] = "current";
  edgeState["8-3"] = "active";
  snap(
    "delete(3)",
    "Found 3 — but it has two children (1 and 6), so it cannot simply be unlinked.",
  );

  nodeState["3"] = "bad";
  nodeState["6"] = "current";
  edgeState["3-6"] = "active";
  snap(
    "delete(3)",
    "Inorder successor = the minimum of the right subtree: step right to 6…",
  );

  nodeState["6"] = "frontier";
  nodeState["4"] = "current";
  edgeState["6-4"] = "active";
  snap(
    "delete(3)",
    "…then left as far as possible: 4 has no left child → the successor is 4.",
  );

  nodeValues["3"] = "4";
  nodeState["3"] = "done";
  nodeState["6"] = "visited";
  nodeState["4"] = "bad";
  snap(
    "delete(3)",
    "Copy the successor's value into the node (3 → 4) — now the leaf 4 is a duplicate.",
  );

  nodeState["4"] = "hidden";
  edges = edges.filter(([a, b]) => !(a === "6" && b === "4"));
  edgeState["8-3"] = "used";
  edgeState["3-6"] = "used";
  snap(
    "delete(3)",
    "Unlink the old leaf 4 — the BST property still holds: 1 < 4 < 6.",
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
    "Insert, search & remove – smaller goes left, larger goes right, O(log n) average",
  badges: ["O(log n) average", "sorted"],
  time: "O(log n) average",
  space: "O(h)",
  viz: "graph",
  graph: BST_GRAPH,
  complexity: [
    { operation: "Search", time: "O(log n) avg, O(n) worst", space: "O(h)" },
    { operation: "Insert", time: "O(log n) avg, O(n) worst", space: "O(h)" },
    { operation: "Delete", time: "O(log n) avg, O(n) worst", space: "O(h)" },
    { operation: "Inorder traversal", time: "O(n)", space: "O(h)" },
  ],
  patterns: [
    "BST Property / Inorder",
    "Recursive Structure",
    "Successor / Predecessor",
  ],
  description: [
    "The <b>BST invariant</b>: for every node, <b>all values in the left subtree are smaller</b> and <b>all values in the right subtree are larger</b> than the node’s value. This enables binary search: at each node <b>roughly half of the remaining tree is eliminated</b> (in a balanced tree).",
    "In a balanced tree, search, insert and delete are all <b>O(log n)</b>. However, inserting sorted data produces a <b>degenerate (chain-shaped) tree</b> with O(n) height — this is why self-balancing variants exist (<b>AVL, red-black tree</b>), which automatically maintain O(log n) height.",
    "A BST’s <b>inorder traversal returns values in sorted order</b>. Several interview problems build on this: k-th smallest element (230), BST validation (98), and recovering a BST with two swapped nodes (99).",
    "<b>Deletion</b> is the trickiest operation: for a node with two children, we replace its value with the <b>inorder successor</b> (the minimum of the right subtree), then recursively delete the successor — which has at most one child.",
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

BSTNode? Insert(BSTNode? node, int val) {
    if (node == null) return new BSTNode(val);
    if (val < node.Val) node.Left  = Insert(node.Left,  val);
    else if (val > node.Val) node.Right = Insert(node.Right, val);
    return node;
}

bool Search(BSTNode? node, int val) {
    if (node == null) return false;
    if (val == node.Val) return true;
    return val < node.Val ? Search(node.Left, val) : Search(node.Right, val);
}

BSTNode? Delete(BSTNode? node, int val) {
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
        if node.Left == nil  { return node.Right }
        if node.Right == nil { return node.Left }
        // Replace with the inorder successor (minimum of the right subtree)
        succ := node.Right
        for succ.Left != nil { succ = succ.Left }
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
};
