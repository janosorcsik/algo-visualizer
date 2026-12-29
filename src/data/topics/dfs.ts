import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import type { GraphStep, Topic } from "../../types";
import { lookup } from "../../lib/get";
import { GRAPH, adjacency } from "./graphCommon";

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const adj = adjacency();
  const start = "A";

  const nodeState: Record<string, GraphNodeState> = {};
  const edgeState: Record<string, GraphEdgeState> = {};
  const visited = new Set<string>();
  const order: string[] = [];
  const stack: string[] = []; // for display only: the current recursion path

  const snap = (message: string) => {
    steps.push({
      nodeState: { ...nodeState },
      edgeState: { ...edgeState },
      aux: [
        { label: "recursion stack", value: `[${stack.join(" → ")}]` },
        { label: "order", value: order.join(", ") },
      ],
      message,
    });
  };

  function visit(node: string, from: string | null) {
    visited.add(node);
    order.push(node);
    stack.push(node);
    nodeState[node] = "current";
    if (from) edgeState[`${from}-${node}`] = "used";
    snap(
      from
        ? `Going deeper: ${from} → ${node}. ${node} is pushed onto the recursion stack.`
        : `DFS starts from node ${node}.`,
    );

    for (const nb of lookup(adj, node)) {
      if (!visited.has(nb)) {
        nodeState[node] = "frontier";
        visit(nb, node);
        nodeState[node] = "current";
        snap(`Back at node ${node}, continuing with its remaining neighbors.`);
      }
    }

    stack.pop();
    nodeState[node] = "visited";
    snap(`All neighbors of ${node} done → popped from stack (backtrack).`);
  }

  visit(start, null);
  snap(`DFS complete. Traversal order: ${order.join(" → ")}.`);
  return steps;
}

export default {
  id: "dfs",
  category: "Graphs",
  title: "Depth-First Search (DFS)",
  subtitle: "Depth-First Search with recursion: go as deep as possible",
  complexity: [
    { operation: "Traversal", time: "O(V + E)", space: "O(V)" },
    { operation: "Cycle detection", time: "O(V + E)", space: "O(V)" },
    { operation: "Connected components", time: "O(V + E)", space: "O(V)" },
  ],
  viz: "graph",
  description: [
    "DFS goes <b>as deep as possible</b> along a branch, only backtracking when it hits a dead end. Its natural implementation uses recursion (the call stack holds the path), but it can also be written with an explicit stack. That variant has its own topic, <b>Iterative DFS (Stack)</b>: the same visit order, with the recursion replaced by a stack you manage yourself.",
    "Its total cost is the same as BFS, <b>O(V+E)</b>, but it is suited to different tasks: connected components, cycle detection, topological sorting, and all <i>backtracking</i> problems (permutations, constrained path finding).",
    '<b>Tip:</b> the "modify → recurse → undo" pattern is essential: whatever you change before the recursive call, symmetrically undo it afterward. By storing predecessor nodes, the path can be reconstructed here too (though it is not necessarily the shortest!).',
  ],
  code: {
    javascript: `
function dfs(graph, start) {
  // graph: node -> neighbor list (every node has a key)
  const visited = new Set();
  const order = [];

  function visit(node) {
    visited.add(node);
    order.push(node);
    for (const nb of graph[node]) {
      if (!visited.has(nb)) visit(nb);
    }
  }

  visit(start);
  return order;
}
`,
    csharp: `
private readonly HashSet<string> _visited = new();
private readonly List<string> _order = new();

// graph: node -> neighbor list (every node has a key)
public List<string> Dfs(
    Dictionary<string, List<string>> graph, string start) {
    Visit(graph, start);
    return _order;
}

private void Visit(Dictionary<string, List<string>> graph, string node) {
    _visited.Add(node);
    _order.Add(node);
    foreach (string nb in graph[node]) {
        if (!_visited.Contains(nb)) Visit(graph, nb);
    }
}
`,
    go: `
func dfs(graph map[string][]string, start string) []string {
    visited := make(map[string]bool)
    var order []string

    var visit func(node string)
    visit = func(node string) {
        visited[node] = true
        order = append(order, node)
        for _, nb := range graph[node] {
            if !visited[nb] {
                visit(nb)
            }
        }
    }

    visit(start)
    return order
}
`,
  },
  leetcode: [
    {
      num: 200,
      title: "Number of Islands",
      diff: "medium",
      url: "https://leetcode.com/problems/number-of-islands/",
    },
    {
      num: 133,
      title: "Clone Graph",
      diff: "medium",
      url: "https://leetcode.com/problems/clone-graph/",
    },
    {
      num: 207,
      title: "Course Schedule",
      diff: "medium",
      url: "https://leetcode.com/problems/course-schedule/",
    },
    {
      num: 547,
      title: "Number of Provinces",
      diff: "medium",
      url: "https://leetcode.com/problems/number-of-provinces/",
    },
    {
      num: 79,
      title: "Word Search",
      diff: "medium",
      url: "https://leetcode.com/problems/word-search/",
    },
    {
      num: 417,
      title: "Pacific Atlantic Water Flow",
      diff: "medium",
      url: "https://leetcode.com/problems/pacific-atlantic-water-flow/",
    },
  ],
  generateSteps,
  graph: GRAPH,
} satisfies Topic;
