import type { Topic, TopicMeta } from "../../types";
import { lookup } from "../../lib/get";

// Topic metadata: synchronous, lightweight — used for the sidebar.
// Only id, category, and title are needed to render the navigation.
export const topicsMeta: TopicMeta[] = [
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
export const topicLoaders: Record<string, () => Promise<{ default: Topic }>> = {
  "sliding-window-fixed": () => import("./slidingWindowFixed"),
  "sliding-window": () => import("./slidingWindow"),
  "two-pointers": () => import("./twoPointers"),
  "prefix-sum": () => import("./prefixSum"),
  kadane: () => import("./kadane"),
  "greedy-jump": () => import("./greedyJump"),
  "merge-intervals": () => import("./mergeIntervals"),
  "bubble-sort": () => import("./bubbleSort"),
  "selection-sort": () => import("./selectionSort"),
  "insertion-sort": () => import("./insertionSort"),
  "merge-sort": () => import("./mergeSort"),
  "quick-sort": () => import("./quickSort"),
  "heap-sort": () => import("./heapSort"),
  "bucket-sort": () => import("./bucketSort"),
  "linear-search": () => import("./linearSearch"),
  "binary-search": () => import("./binarySearch"),
  "stack-parentheses": () => import("./stack"),
  "monotonic-stack": () => import("./monotonicStack"),
  queue: () => import("./queue"),
  "linked-list-reverse": () => import("./linkedList"),
  "fast-slow-pointers": () => import("./fastSlowPointers"),
  "hash-map": () => import("./hashMap"),
  "valid-anagram": () => import("./anagram"),
  "tree-traversal": () => import("./treeTraversal"),
  "level-order": () => import("./levelOrder"),
  bst: () => import("./bst"),
  heap: () => import("./heap"),
  "two-heaps": () => import("./twoHeaps"),
  trie: () => import("./trie"),
  "segment-tree": () => import("./segmentTree"),
  bfs: () => import("./bfs"),
  dfs: () => import("./dfs"),
  "iterative-dfs": () => import("./iterativeDfs"),
  "flood-fill": () => import("./floodFill"),
  "cycle-detection": () => import("./cycleDetection"),
  "topo-sort": () => import("./topoSort"),
  dijkstra: () => import("./dijkstra"),
  "bellman-ford": () => import("./bellmanFord"),
  "union-find": () => import("./unionFind"),
  "kruskal-mst": () => import("./kruskal"),
  "prim-mst": () => import("./prim"),
  "climbing-stairs": () => import("./climbingStairs"),
  "house-robber": () => import("./houseRobber"),
  "coin-change": () => import("./coinChange"),
  "longest-increasing-subsequence": () => import("./lis"),
  "unique-paths": () => import("./uniquePaths"),
  knapsack: () => import("./knapsack"),
  "unbounded-knapsack": () => import("./unboundedKnapsack"),
  lcs: () => import("./lcs"),
  "edit-distance": () => import("./editDistance"),
  "longest-palindrome": () => import("./palindrome"),
  subsets: () => import("./subsets"),
  permutations: () => import("./permutations"),
  combinations: () => import("./combinations"),
  "combination-sum": () => import("./combinationSum"),
  "n-queens": () => import("./nQueens"),
  "word-search": () => import("./wordSearch"),
  "gcd-euclid": () => import("./gcd"),
  sieve: () => import("./sieve"),
  "fast-pow": () => import("./fastPow"),
  "single-number": () => import("./singleNumber"),
};

// Sidebar organization: categories are rolled up into a few large sections so
// related topics live together and the nav stays scannable.
const CATEGORY_GROUPS: Record<string, string> = {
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

export interface NavGroup {
  group: string;
  categories: { category: string; topics: TopicMeta[] }[];
}

// Ordered sections for the nav.
export const groups = (() => {
  const out: NavGroup[] = [];
  for (const t of topicsMeta) {
    // Throws on import if a category was never given a group.
    const name = lookup(CATEGORY_GROUPS, t.category);
    let g = out.find((x) => x.group === name);
    if (!g) out.push((g = { group: name, categories: [] }));
    let c = g.categories.find((x) => x.category === t.category);
    if (!c) g.categories.push((c = { category: t.category, topics: [] }));
    c.topics.push(t);
  }
  return out;
})();
