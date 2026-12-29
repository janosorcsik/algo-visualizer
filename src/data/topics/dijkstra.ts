import { lookup } from "../../lib/get";
import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import type { Graph, GraphStep, Topic } from "../../types";
// Dijkstra – weighted, undirected graph; the shortest A→G path is not the greedy direction.
const GRAPH = {
  nodes: {
    A: { x: 60, y: 160 },
    B: { x: 180, y: 60 },
    C: { x: 180, y: 260 },
    D: { x: 310, y: 60 },
    E: { x: 310, y: 260 },
    F: { x: 430, y: 200 },
    G: { x: 510, y: 60 },
  },
  edges: [
    ["A", "B", 4],
    ["A", "C", 2],
    ["B", "C", 1],
    ["B", "D", 5],
    ["C", "E", 10],
    ["C", "D", 8],
    ["D", "E", 2],
    ["D", "F", 6],
    ["E", "F", 3],
    ["F", "G", 1],
    ["E", "G", 7],
  ],
  width: 560,
  height: 320,
} satisfies Graph;

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const nodes = Object.keys(GRAPH.nodes);
  const start = "A";
  const target = "G";

  const adj: Record<string, [string, number][]> = {};
  for (const id of nodes) adj[id] = [];
  for (const [a, b, w] of GRAPH.edges) {
    lookup(adj, a).push([b, w]);
    lookup(adj, b).push([a, w]);
  }

  const dist: Record<string, number> = {};
  const prev: Record<string, string | undefined> = {};
  for (const id of nodes) dist[id] = Infinity;
  dist[start] = 0;

  const nodeState: Record<string, GraphNodeState> = {};
  const edgeState: Record<string, GraphEdgeState> = {};
  const finalized = new Set<string>();

  // simple priority queue: [node, dist] pairs, always extract the minimum
  const pq: [string, number][] = [[start, 0]];
  nodeState[start] = "frontier";

  // every queued entry, stale ones included, exactly as the code keeps them
  const pqText = () =>
    pq.length
      ? [...pq]
          .sort((a, b) => a[1] - b[1])
          .map(([id, d]) => `${id}:${d}`)
          .join(", ")
      : "(empty)";

  const snap = (message: string) => {
    const labels: Record<string, string> = {};
    for (const id of nodes)
      labels[id] = dist[id] === Infinity ? "∞" : String(dist[id]);
    steps.push({
      nodeState: { ...nodeState },
      nodeLabels: labels,
      edgeState: { ...edgeState },
      aux: [{ label: "priority queue", value: pqText() }],
      message,
    });
  };

  snap(`Dijkstra starts: dist[${start}] = 0, all other nodes have distance ∞.`);

  while (pq.length > 0) {
    pq.sort((a, b) => a[1] - b[1]);
    const [node, d] = pq.shift()!;
    if (finalized.has(node)) {
      snap(
        `Extract ${node} (dist = ${d}): ${node} is already finalized with distance ${dist[node]} → stale entry, skip it.`,
      );
      continue;
    }
    finalized.add(node);
    nodeState[node] = "current";
    snap(
      `Extract the node with the smallest distance: ${node} (dist = ${d}). It is now finalized.`,
    );

    const improved: string[] = [];
    for (const [nb, w] of lookup(adj, node)) {
      if (finalized.has(nb)) continue;
      if (d + w < lookup(dist, nb)) {
        // remove old predecessor edge marking if present
        if (prev[nb] !== undefined) delete edgeState[`${prev[nb]}-${nb}`];
        dist[nb] = d + w;
        prev[nb] = node;
        pq.push([nb, dist[nb]]);
        nodeState[nb] = "frontier";
        edgeState[`${node}-${nb}`] = "active";
        improved.push(`${nb}→${dist[nb]}`);
      }
    }

    if (improved.length > 0) {
      snap(
        `Relaxation from ${node}: ${improved.join(", ")}. Improving edges enter the tree.`,
      );
      for (const [nb] of lookup(adj, node)) {
        if (edgeState[`${node}-${nb}`] === "active")
          edgeState[`${node}-${nb}`] = "used";
      }
    } else {
      snap(`Cannot improve the distance of any neighbor of ${node}.`);
    }
    nodeState[node] = "done";
  }

  // Reconstruct and highlight the A→G path
  const path: string[] = [];
  for (let at: string | undefined = target; at !== undefined; at = prev[at])
    path.unshift(at);
  for (const id of path) nodeState[id] = "done";
  for (let i = 0; i + 1 < path.length; i++) {
    edgeState[`${path[i]}-${path[i + 1]}`] = "done";
  }
  snap(
    `Done! Shortest path: ${path.join(" → ")}, total distance ${dist[target]} (not the greedy direction!).`,
  );

  return steps;
}

export default {
  id: "dijkstra",
  category: "Graphs",
  title: "Dijkstra Shortest Path",
  subtitle:
    "Shortest paths in a weighted graph with a priority queue (min-heap)",
  complexity: [
    {
      operation: "Shortest path (binary heap)",
      time: "O((V + E) log V)",
      space: "O(V + E)",
    },
    {
      operation: "Dense graph (adjacency matrix)",
      time: "O(V²)",
      space: "O(V)",
    },
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    "The <b>Dijkstra algorithm</b> finds the shortest path from a starting node to every other node in a graph with non-negative edge weights. Core idea: always process the unfinalized node with the smallest known distance, using a priority queue (min-heap).",
    "The processing step is <b>relaxation</b>: if a shorter path to neighbor <code>v</code> exists through the dequeued node <code>u</code> (<code>dist[u] + w &lt; dist[v]</code>), we update <code>dist[v]</code> and push it into the queue. A node's distance is finalized at the moment it is dequeued. This is why the greedy choice works.",
    "<b>Pitfalls:</b> the algorithm can fail with negative edge weights (Bellman–Ford is needed there). The queue may contain stale entries. On dequeue, check whether the node is already finalized. To reconstruct the path, step backwards through the <code>prev</code> predecessor array.",
  ],
  code: {
    javascript: `
function dijkstra(graph, start) {
  // graph: node -> [[neighbor, weight], ...] (every node has a key)
  const dist = new Map([[start, 0]]);
  const prev = new Map();
  // in production: use a real min-heap; sorted array used here for clarity
  const pq = [[0, start]];
  const done = new Set();

  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, node] = pq.shift();
    if (done.has(node)) continue; // stale entry
    done.add(node);

    for (const [nb, w] of graph[node]) {
      const nd = d + w;
      if (!dist.has(nb) || nd < dist.get(nb)) {
        dist.set(nb, nd);   // relaxation: improved
        prev.set(nb, node);
        pq.push([nd, nb]);
      }
    }
  }
  return { dist, prev };
}
`,
    csharp: `
// graph: node -> (neighbor, weight) list (every node has a key)
public (Dictionary<string, int> Dist, Dictionary<string, string> Prev) Dijkstra(
    Dictionary<string, List<(string To, int W)>> graph, string start) {

    var dist = new Dictionary<string, int> { [start] = 0 };
    var prev = new Dictionary<string, string>();
    var done = new HashSet<string>();
    // built-in min-heap: priority = distance
    var pq = new PriorityQueue<string, int>();
    pq.Enqueue(start, 0);

    while (pq.Count > 0) {
        string node = pq.Dequeue();
        if (!done.Add(node)) continue; // stale entry

        foreach (var (nb, w) in graph[node]) {
            int nd = dist[node] + w;
            if (!dist.TryGetValue(nb, out int cur) || nd < cur) {
                dist[nb] = nd; // relaxation
                prev[nb] = node;
                pq.Enqueue(nb, nd);
            }
        }
    }
    return (dist, prev);
}
`,
    go: `
import "container/heap"

type item struct {
    node string
    dist int
}
type minHeap []item

func (h minHeap) Len() int           { return len(h) }
func (h minHeap) Less(i, j int) bool { return h[i].dist < h[j].dist }
func (h minHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *minHeap) Push(x any)        { *h = append(*h, x.(item)) }
func (h *minHeap) Pop() any {
    old := *h
    it := old[len(old)-1]
    *h = old[:len(old)-1]
    return it
}

type edge struct {
    to string
    w  int
}

func dijkstra(graph map[string][]edge, start string) (map[string]int, map[string]string) {
    dist := map[string]int{start: 0}
    prev := map[string]string{}
    done := map[string]bool{}
    pq := &minHeap{{start, 0}}

    for pq.Len() > 0 {
        cur := heap.Pop(pq).(item)
        if done[cur.node] {
            continue // stale entry
        }
        done[cur.node] = true

        for _, e := range graph[cur.node] {
            nd := cur.dist + e.w
            if old, ok := dist[e.to]; !ok || nd < old {
                dist[e.to] = nd // relaxation
                prev[e.to] = cur.node
                heap.Push(pq, item{e.to, nd})
            }
        }
    }
    return dist, prev
}
`,
  },
  leetcode: [
    {
      num: 743,
      title: "Network Delay Time",
      diff: "medium",
      url: "https://leetcode.com/problems/network-delay-time/",
    },
    {
      num: 787,
      title: "Cheapest Flights Within K Stops",
      diff: "medium",
      url: "https://leetcode.com/problems/cheapest-flights-within-k-stops/",
    },
    {
      num: 1631,
      title: "Path With Minimum Effort",
      diff: "medium",
      url: "https://leetcode.com/problems/path-with-minimum-effort/",
    },
    {
      num: 1514,
      title: "Path with Maximum Probability",
      diff: "medium",
      url: "https://leetcode.com/problems/path-with-maximum-probability/",
    },
    {
      num: 778,
      title: "Swim in Rising Water",
      diff: "hard",
      url: "https://leetcode.com/problems/swim-in-rising-water/",
    },
    {
      num: 505,
      title: "The Maze II (premium)",
      diff: "medium",
      url: "https://leetcode.com/problems/the-maze-ii/",
    },
  ],
  generateSteps,
} satisfies Topic;
