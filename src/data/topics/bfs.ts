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
  const dist: Record<string, number> = { [start]: 0 };
  const queue = [start];
  nodeState[start] = "frontier";

  const snap = (message: string) => {
    steps.push({
      nodeState: { ...nodeState },
      edgeState: { ...edgeState },
      aux: [
        { label: "queue", value: `[${queue.join(", ")}]` },
        {
          label: "distances",
          value: Object.entries(dist)
            .map(([k, v]) => `${k}:${v}`)
            .join(" "),
        },
      ],
      message,
    });
  };

  snap(
    `BFS starts from node ${start}. The start node is added to the queue with distance 0.`,
  );

  while (queue.length > 0) {
    const node = queue.shift()!;
    nodeState[node] = "current";
    snap(
      `Dequeue from the front: ${node} (distance: ${lookup(dist, node)}). Checking its neighbors.`,
    );

    const discovered: string[] = [];
    const d = lookup(dist, node);
    for (const nb of lookup(adj, node)) {
      if (dist[nb] === undefined) {
        dist[nb] = d + 1;
        queue.push(nb);
        nodeState[nb] = "frontier";
        edgeState[`${node}-${nb}`] = "used";
        discovered.push(nb);
      }
    }
    if (discovered.length > 0) {
      snap(
        `New neighbors added to the queue: ${discovered.join(", ")} (distance: ${d + 1}).`,
      );
    } else {
      snap(`All neighbors of ${node} are already known. No new discoveries.`);
    }

    nodeState[node] = "visited";
    snap(`${node} processed.`);
  }

  snap(
    "BFS complete: the SHORTEST path length (in number of edges) to every reached node is now known.",
  );
  return steps;
}

export default {
  id: "bfs",
  category: "Graphs",
  title: "Breadth-First Search (BFS)",
  subtitle: "Breadth-First Search with a queue for shortest paths",
  complexity: [
    { operation: "Traversal", time: "O(V + E)", space: "O(V)" },
    {
      operation: "Shortest path (unweighted)",
      time: "O(V + E)",
      space: "O(V)",
    },
    { operation: "Grid BFS (R×C)", time: "O(R × C)", space: "O(R × C)" },
  ],
  viz: "graph",
  description: [
    "BFS explores the graph layer by layer: first the neighbors at distance 1 from the starting node, then those at distance 2, and so on. It uses a <b>queue (FIFO)</b>: it always processes the earliest-discovered node.",
    "In an unweighted graph, BFS <b>guarantees the shortest path</b>. Visited nodes must be marked (visited set); otherwise we risk infinite loops.",
    "<b>Useful variants:</b> <i>multi-source BFS</i> (multiple starting nodes in the queue at once, e.g. Rotting Oranges), <i>path reconstruction</i> (store each node's predecessor, then trace back the chain), and grid BFS (matrix cells are nodes, neighbors are the 4 directions).",
  ],
  code: {
    javascript: `
function bfs(graph, start) {
  // graph: plain object (adjacency list), node -> neighbor list (every node has a key)
  const dist = new Map([[start, 0]]);
  const prev = new Map(); // for path reconstruction
  const queue = [start];

  while (queue.length > 0) {
    const node = queue.shift(); // in production code: use an indexed head pointer
    for (const nb of graph[node]) {
      if (!dist.has(nb)) {
        dist.set(nb, dist.get(node) + 1);
        prev.set(nb, node);
        queue.push(nb);
      }
    }
  }
  return { dist, prev };
}
`,
    csharp: `
// graph: node -> neighbor list (every node has a key)
public (Dictionary<string, int> Dist, Dictionary<string, string> Prev) Bfs(
    Dictionary<string, List<string>> graph, string start) {

    var dist = new Dictionary<string, int> { [start] = 0 };
    var prev = new Dictionary<string, string>(); // for path reconstruction
    var queue = new Queue<string>();
    queue.Enqueue(start);

    while (queue.Count > 0) {
        string node = queue.Dequeue();
        foreach (string nb in graph[node]) {
            if (!dist.ContainsKey(nb)) {
                dist[nb] = dist[node] + 1;
                prev[nb] = node;
                queue.Enqueue(nb);
            }
        }
    }
    return (dist, prev);
}
`,
    go: `
func bfs(graph map[string][]string, start string) (map[string]int, map[string]string) {
    dist := map[string]int{start: 0}
    prev := map[string]string{} // for path reconstruction
    queue := []string{start}

    for len(queue) > 0 {
        node := queue[0]
        queue = queue[1:]
        for _, nb := range graph[node] {
            if _, seen := dist[nb]; !seen {
                dist[nb] = dist[node] + 1
                prev[nb] = node
                queue = append(queue, nb)
            }
        }
    }
    return dist, prev
}
`,
  },
  leetcode: [
    {
      num: 994,
      title: "Rotting Oranges",
      diff: "medium",
      url: "https://leetcode.com/problems/rotting-oranges/",
    },
    {
      num: 1091,
      title: "Shortest Path in Binary Matrix",
      diff: "medium",
      url: "https://leetcode.com/problems/shortest-path-in-binary-matrix/",
    },
    {
      num: 127,
      title: "Word Ladder",
      diff: "hard",
      url: "https://leetcode.com/problems/word-ladder/",
    },
    {
      num: 909,
      title: "Snakes and Ladders",
      diff: "medium",
      url: "https://leetcode.com/problems/snakes-and-ladders/",
    },
    {
      num: 542,
      title: "01 Matrix",
      diff: "medium",
      url: "https://leetcode.com/problems/01-matrix/",
    },
    {
      num: 102,
      title: "Binary Tree Level Order Traversal",
      diff: "medium",
      url: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
    },
  ],
  generateSteps,
  graph: GRAPH,
} satisfies Topic;
