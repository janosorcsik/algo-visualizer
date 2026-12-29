import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import type { Graph, GraphStep, Topic } from "../../types";
import { lookup } from "../../lib/get";
// Topological sort (Kahn's algorithm) – DAG: course prerequisites.
const GRAPH = {
  nodes: {
    A: { x: 60, y: 100 },
    B: { x: 60, y: 220 },
    C: { x: 190, y: 100 },
    D: { x: 190, y: 220 },
    E: { x: 330, y: 120 },
    F: { x: 330, y: 240 },
    G: { x: 480, y: 180 },
  },
  edges: [
    ["A", "C"],
    ["B", "C"],
    ["B", "D"],
    ["C", "E"],
    ["D", "E"],
    ["D", "F"],
    ["E", "G"],
    ["F", "G"],
  ],
  directed: true,
  width: 560,
  height: 320,
} satisfies Graph;

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const nodes = Object.keys(GRAPH.nodes);

  // Build the adjacency list and the in-degrees
  const adj: Record<string, string[]> = {};
  const indeg: Record<string, number> = {};
  for (const id of nodes) {
    adj[id] = [];
    indeg[id] = 0;
  }
  for (const [a, b] of GRAPH.edges) {
    lookup(adj, a).push(b);
    indeg[b] = lookup(indeg, b) + 1;
  }

  const nodeState: Record<string, GraphNodeState> = {};
  const edgeState: Record<string, GraphEdgeState> = {};
  const queue: string[] = [];
  const order: string[] = [];

  const snap = (message: string) => {
    const labels: Record<string, string> = {};
    for (const id of nodes) labels[id] = `in: ${lookup(indeg, id)}`;
    steps.push({
      nodeState: { ...nodeState },
      nodeLabels: labels,
      edgeState: { ...edgeState },
      aux: [
        { label: "queue", value: `[${queue.join(", ")}]` },
        { label: "order", value: order.length ? order.join(" → ") : "—" },
      ],
      message,
    });
  };

  snap(
    "Kahn: compute the in-degree of every node (how many edges point to it).",
  );

  for (const id of nodes) {
    if (indeg[id] === 0) {
      queue.push(id);
      nodeState[id] = "frontier";
    }
  }
  snap(
    `Nodes with in-degree 0 enter the queue: ${queue.join(", ")} (no prerequisites).`,
  );

  while (queue.length > 0) {
    const node = queue.shift()!;
    nodeState[node] = "current";
    snap(`Dequeue: ${node}. "Remove" its outgoing edges from the graph.`);

    order.push(node);
    const unlocked: string[] = [];
    for (const nb of lookup(adj, node)) {
      indeg[nb] = lookup(indeg, nb) - 1;
      edgeState[`${node}-${nb}`] = "used";
      if (indeg[nb] === 0) {
        queue.push(nb);
        nodeState[nb] = "frontier";
        unlocked.push(nb);
      }
    }
    nodeState[node] = "done";

    if (unlocked.length > 0) {
      snap(
        `${node} added to order. New nodes with in-degree 0: ${unlocked.join(", ")} → queued.`,
      );
    } else {
      snap(`${node} added to order. No neighbor's in-degree reached 0.`);
    }
  }

  if (order.length === nodes.length) {
    snap(
      `Done! Valid topological order: ${order.join(" → ")}. No cycle in the graph.`,
    );
  } else {
    snap(
      "The order is shorter than the number of nodes → the graph has a CYCLE!",
    );
  }
  return steps;
}

export default {
  id: "topo-sort",
  category: "Graphs",
  title: "Topological Sort (Kahn)",
  subtitle: "In-degree based sort with a queue: course prerequisites in a DAG",
  complexity: [
    { operation: "Kahn BFS", time: "O(V + E)", space: "O(V)" },
    { operation: "DFS-based", time: "O(V + E)", space: "O(V)" },
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    '<b>Topological sort</b> lists the nodes of a directed acyclic graph (DAG) so that every edge points "left to right": if there is an edge <code>u → v</code>, then <code>u</code> appears before <code>v</code>. A typical model: courses and their prerequisites.',
    `<b>Kahn's algorithm</b> is built on in-degrees: we compute how many edges point to each node, then place the nodes with in-degree 0 into a queue. When we dequeue a node, we "remove" its outgoing edges: neighbors' in-degrees decrease, and any that reach 0 join the queue.`,
    "<b>Cycle detection for free:</b> if the resulting order is shorter than the number of nodes (<code>order.length &lt; V</code>), the graph contains a cycle, because nodes inside the cycle never reach in-degree 0. Course Schedule problems are built on this check. <b>Cycle Detection (DFS)</b> answers the same question with white/gray/black DFS coloring instead of in-degrees, and can also report the cycle itself.",
  ],
  code: {
    javascript: `
function topoSort(n, edges) {
  // edges: [u, v] pairs, u → v edge
  const adj = Array.from({ length: n }, () => []);
  const indeg = new Array(n).fill(0);
  for (const [u, v] of edges) {
    adj[u].push(v);
    indeg[v]++;
  }

  // All nodes with in-degree 0 start in the queue
  const queue = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) queue.push(i);

  const order = [];
  while (queue.length > 0) {
    const node = queue.shift();
    order.push(node);
    for (const nb of adj[node]) {
      if (--indeg[nb] === 0) queue.push(nb); // prerequisite satisfied
    }
  }

  // If the order is shorter, there is a cycle in the graph
  return order.length === n ? order : null;
}
`,
    csharp: `
public int[]? TopoSort(int n, int[][] edges) {
    var adj = new List<int>[n];
    var indeg = new int[n];
    for (int i = 0; i < n; i++) adj[i] = new List<int>();
    foreach (var e in edges) {
        adj[e[0]].Add(e[1]);
        indeg[e[1]]++;
    }

    // Nodes with in-degree 0 into the queue
    var queue = new Queue<int>();
    for (int i = 0; i < n; i++)
        if (indeg[i] == 0) queue.Enqueue(i);

    var order = new List<int>();
    while (queue.Count > 0) {
        int node = queue.Dequeue();
        order.Add(node);
        foreach (int nb in adj[node])
            if (--indeg[nb] == 0) queue.Enqueue(nb);
    }

    // No complete order if there is a cycle
    return order.Count == n ? order.ToArray() : null;
}
`,
    go: `
func topoSort(n int, edges [][]int) []int {
    adj := make([][]int, n)
    indeg := make([]int, n)
    for _, e := range edges {
        adj[e[0]] = append(adj[e[0]], e[1])
        indeg[e[1]]++
    }

    // Nodes with in-degree 0 into the queue
    queue := []int{}
    for i := 0; i < n; i++ {
        if indeg[i] == 0 {
            queue = append(queue, i)
        }
    }

    order := []int{}
    for len(queue) > 0 {
        node := queue[0]
        queue = queue[1:]
        order = append(order, node)
        for _, nb := range adj[node] {
            indeg[nb]--
            if indeg[nb] == 0 {
                queue = append(queue, nb)
            }
        }
    }

    if len(order) != n {
        return nil // graph has a cycle
    }
    return order
}
`,
  },
  leetcode: [
    {
      num: 210,
      title: "Course Schedule II",
      diff: "medium",
      url: "https://leetcode.com/problems/course-schedule-ii/",
    },
    {
      num: 2115,
      title: "Find All Possible Recipes from Given Supplies",
      diff: "medium",
      url: "https://leetcode.com/problems/find-all-possible-recipes-from-given-supplies/",
    },
    {
      num: 269,
      title: "Alien Dictionary (premium)",
      diff: "hard",
      url: "https://leetcode.com/problems/alien-dictionary/",
    },
    {
      num: 310,
      title: "Minimum Height Trees",
      diff: "medium",
      url: "https://leetcode.com/problems/minimum-height-trees/",
    },
    {
      num: 2050,
      title: "Parallel Courses III",
      diff: "hard",
      url: "https://leetcode.com/problems/parallel-courses-iii/",
    },
    {
      num: 444,
      title: "Sequence Reconstruction (premium)",
      diff: "medium",
      url: "https://leetcode.com/problems/sequence-reconstruction/",
    },
  ],
  generateSteps,
} satisfies Topic;
