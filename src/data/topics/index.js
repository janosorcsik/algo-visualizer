// Topic metadata: synchronous, lightweight — used for the sidebar.
// Only id, category, and title are needed to render the navigation.
export const topicsMeta = [
  // Array Patterns
  {
    id: "sliding-window-fixed",
    category: "Array Patterns",
    title: "Sliding Window (Fixed)",
  },
  {
    id: "sliding-window",
    category: "Array Patterns",
    title: "Sliding Window (Variable)",
  },
  { id: "two-pointers", category: "Array Patterns", title: "Two Pointers" },
  { id: "prefix-sum", category: "Array Patterns", title: "Prefix Sum" },
  {
    id: "kadane",
    category: "Array Patterns",
    title: "Kadane's Algorithm",
  },
  {
    id: "greedy-jump",
    category: "Array Patterns",
    title: "Jump Game (Greedy)",
  },
  {
    id: "merge-intervals",
    category: "Array Patterns",
    title: "Merge Intervals",
  },
  // Sorting
  { id: "bubble-sort", category: "Sorting", title: "Bubble Sort" },
  { id: "selection-sort", category: "Sorting", title: "Selection Sort" },
  { id: "insertion-sort", category: "Sorting", title: "Insertion Sort" },
  { id: "merge-sort", category: "Sorting", title: "Merge Sort" },
  { id: "quick-sort", category: "Sorting", title: "Quick Sort" },
  { id: "heap-sort", category: "Sorting", title: "Heap Sort" },
  { id: "bucket-sort", category: "Sorting", title: "Bucket Sort" },
  // Searching
  { id: "linear-search", category: "Searching", title: "Linear Search" },
  { id: "binary-search", category: "Searching", title: "Binary Search" },
  // Stacks & Queues
  {
    id: "stack-parentheses",
    category: "Stacks & Queues",
    title: "Valid Parentheses (Stack)",
  },
  {
    id: "monotonic-stack",
    category: "Stacks & Queues",
    title: "Monotonic Stack",
  },
  { id: "queue", category: "Stacks & Queues", title: "Queue" },
  // Linked Lists
  {
    id: "linked-list-reverse",
    category: "Linked Lists",
    title: "Reverse Linked List",
  },
  {
    id: "fast-slow-pointers",
    category: "Linked Lists",
    title: "Fast & Slow Pointers",
  },
  // Hashing
  { id: "hash-map", category: "Hashing", title: "Hash Map" },
  {
    id: "valid-anagram",
    category: "Hashing",
    title: "Valid Anagram (Char Count)",
  },
  // Trees
  {
    id: "tree-traversal",
    category: "Trees",
    title: "Tree Traversals (Inorder DFS)",
  },
  {
    id: "level-order",
    category: "Trees",
    title: "Level Order Traversal (BFS)",
  },
  { id: "bst", category: "Trees", title: "Binary Search Tree (BST)" },
  { id: "heap", category: "Trees", title: "Heap (Min-Heap)" },
  { id: "two-heaps", category: "Trees", title: "Two Heaps (Median)" },
  { id: "trie", category: "Trees", title: "Trie (Prefix Tree)" },
  { id: "segment-tree", category: "Trees", title: "Segment Tree" },
  // Graphs
  { id: "bfs", category: "Graphs", title: "Breadth-First Search (BFS)" },
  { id: "dfs", category: "Graphs", title: "Depth-First Search (DFS)" },
  { id: "iterative-dfs", category: "Graphs", title: "Iterative DFS (Stack)" },
  { id: "flood-fill", category: "Graphs", title: "Flood Fill (Grid BFS)" },
  { id: "cycle-detection", category: "Graphs", title: "Cycle Detection (DFS)" },
  { id: "topo-sort", category: "Graphs", title: "Topological Sort (Kahn)" },
  { id: "dijkstra", category: "Graphs", title: "Dijkstra Shortest Path" },
  { id: "bellman-ford", category: "Graphs", title: "Bellman–Ford" },
  { id: "union-find", category: "Graphs", title: "Union-Find (DSU)" },
  {
    id: "kruskal-mst",
    category: "Graphs",
    title: "Minimum Spanning Tree (Kruskal)",
  },
  {
    id: "prim-mst",
    category: "Graphs",
    title: "Minimum Spanning Tree (Prim)",
  },
  // Dynamic Programming
  {
    id: "climbing-stairs",
    category: "Dynamic Programming",
    title: "Climbing Stairs (DP Basics)",
  },
  {
    id: "house-robber",
    category: "Dynamic Programming",
    title: "House Robber (1D DP)",
  },
  { id: "coin-change", category: "Dynamic Programming", title: "Coin Change" },
  {
    id: "longest-increasing-subsequence",
    category: "Dynamic Programming",
    title: "Longest Increasing Subsequence",
  },
  {
    id: "unique-paths",
    category: "Dynamic Programming",
    title: "Unique Paths (2D DP)",
  },
  {
    id: "knapsack",
    category: "Dynamic Programming",
    title: "0/1 Knapsack Problem",
  },
  {
    id: "unbounded-knapsack",
    category: "Dynamic Programming",
    title: "Unbounded Knapsack",
  },
  {
    id: "lcs",
    category: "Dynamic Programming",
    title: "Longest Common Subsequence",
  },
  {
    id: "edit-distance",
    category: "Dynamic Programming",
    title: "Edit Distance (Levenshtein)",
  },
  {
    id: "longest-palindrome",
    category: "Dynamic Programming",
    title: "Longest Palindromic Substring",
  },
  // Backtracking
  { id: "subsets", category: "Backtracking", title: "Subsets" },
  {
    id: "permutations",
    category: "Backtracking",
    title: "Permutations",
  },
  {
    id: "combinations",
    category: "Backtracking",
    title: "Combinations",
  },
  { id: "combination-sum", category: "Backtracking", title: "Combination Sum" },
  { id: "n-queens", category: "Backtracking", title: "N-Queens" },
  {
    id: "word-search",
    category: "Backtracking",
    title: "Word Search (Grid DFS)",
  },
  // Math & Bits
  {
    id: "gcd-euclid",
    category: "Math & Bits",
    title: "GCD (Euclid's Algorithm)",
  },
  { id: "sieve", category: "Math & Bits", title: "Sieve of Eratosthenes" },
  { id: "fast-pow", category: "Math & Bits", title: "Fast Exponentiation" },
  {
    id: "single-number",
    category: "Math & Bits",
    title: "Single Number (XOR)",
  },
];

// Lazy loaders: each returns a dynamic import so the topic's full data (code
// strings, generateSteps, description, leetcode) stays out of the initial bundle.
export const topicLoaders = {
  "sliding-window-fixed": () => import("./slidingWindowFixed.js"),
  "sliding-window": () => import("./slidingWindow.js"),
  "two-pointers": () => import("./twoPointers.js"),
  "prefix-sum": () => import("./prefixSum.js"),
  kadane: () => import("./kadane.js"),
  "greedy-jump": () => import("./greedyJump.js"),
  "merge-intervals": () => import("./mergeIntervals.js"),
  "bubble-sort": () => import("./bubbleSort.js"),
  "selection-sort": () => import("./selectionSort.js"),
  "insertion-sort": () => import("./insertionSort.js"),
  "merge-sort": () => import("./mergeSort.js"),
  "quick-sort": () => import("./quickSort.js"),
  "heap-sort": () => import("./heapSort.js"),
  "bucket-sort": () => import("./bucketSort.js"),
  "linear-search": () => import("./linearSearch.js"),
  "binary-search": () => import("./binarySearch.js"),
  "stack-parentheses": () => import("./stack.js"),
  "monotonic-stack": () => import("./monotonicStack.js"),
  queue: () => import("./queue.js"),
  "linked-list-reverse": () => import("./linkedList.js"),
  "fast-slow-pointers": () => import("./fastSlowPointers.js"),
  "hash-map": () => import("./hashMap.js"),
  "valid-anagram": () => import("./anagram.js"),
  "tree-traversal": () => import("./treeTraversal.js"),
  "level-order": () => import("./levelOrder.js"),
  bst: () => import("./bst.js"),
  heap: () => import("./heap.js"),
  "two-heaps": () => import("./twoHeaps.js"),
  trie: () => import("./trie.js"),
  "segment-tree": () => import("./segmentTree.js"),
  bfs: () => import("./bfs.js"),
  dfs: () => import("./dfs.js"),
  "iterative-dfs": () => import("./iterativeDfs.js"),
  "flood-fill": () => import("./floodFill.js"),
  "cycle-detection": () => import("./cycleDetection.js"),
  "topo-sort": () => import("./topoSort.js"),
  dijkstra: () => import("./dijkstra.js"),
  "bellman-ford": () => import("./bellmanFord.js"),
  "union-find": () => import("./unionFind.js"),
  "kruskal-mst": () => import("./kruskal.js"),
  "prim-mst": () => import("./prim.js"),
  "climbing-stairs": () => import("./climbingStairs.js"),
  "house-robber": () => import("./houseRobber.js"),
  "coin-change": () => import("./coinChange.js"),
  "longest-increasing-subsequence": () => import("./lis.js"),
  "unique-paths": () => import("./uniquePaths.js"),
  knapsack: () => import("./knapsack.js"),
  "unbounded-knapsack": () => import("./unboundedKnapsack.js"),
  lcs: () => import("./lcs.js"),
  "edit-distance": () => import("./editDistance.js"),
  "longest-palindrome": () => import("./palindrome.js"),
  subsets: () => import("./subsets.js"),
  permutations: () => import("./permutations.js"),
  combinations: () => import("./combinations.js"),
  "combination-sum": () => import("./combinationSum.js"),
  "n-queens": () => import("./nQueens.js"),
  "word-search": () => import("./wordSearch.js"),
  "gcd-euclid": () => import("./gcd.js"),
  sieve: () => import("./sieve.js"),
  "fast-pow": () => import("./fastPow.js"),
  "single-number": () => import("./singleNumber.js"),
};

// Sidebar organization: categories are rolled up into a few large sections so
// related topics live together and the nav stays scannable.
const CATEGORY_GROUPS = {
  "Array Patterns": "Array Patterns",
  Sorting: "Sorting & Searching",
  Searching: "Sorting & Searching",
  "Stacks & Queues": "Data Structures",
  "Linked Lists": "Data Structures",
  Hashing: "Data Structures",
  Trees: "Trees & Graphs",
  Graphs: "Trees & Graphs",
  "Dynamic Programming": "Dynamic Programming",
  Backtracking: "Backtracking",
  "Math & Bits": "Math & Bits",
};

// Ordered list of { group, categories: [{ category, topics }] } for the nav.
export const groups = (() => {
  const out = [];
  for (const t of topicsMeta) {
    const name = CATEGORY_GROUPS[t.category];
    let g = out.find((x) => x.group === name);
    if (!g) out.push((g = { group: name, categories: [] }));
    let c = g.categories.find((x) => x.category === t.category);
    if (!c) g.categories.push((c = { category: t.category, topics: [] }));
    c.topics.push(t);
  }
  return out;
})();
