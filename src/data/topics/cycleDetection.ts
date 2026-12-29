import { lookup } from "../../lib/get";
import type {
  GraphEdgeState,
  GraphNodeState,
} from "../../components/visualizers/states";
import type { Graph, GraphStep, Topic } from "../../types";

type Color = "white" | "gray" | "black";

// Cycle detection in a DIRECTED graph – DFS with white/gray/black coloring.
// The cycle B→C→D→B is discovered via a back edge to a gray node.
const GRAPH = {
  nodes: {
    A: { x: 70, y: 160 },
    B: { x: 210, y: 75 },
    C: { x: 370, y: 75 },
    D: { x: 370, y: 235 },
    E: { x: 210, y: 245 },
    F: { x: 500, y: 160 },
  },
  edges: [
    ["A", "B"],
    ["A", "E"],
    ["B", "C"],
    ["C", "D"],
    ["C", "F"],
    ["D", "B"], // back edge – closes the cycle B→C→D→B
    ["E", "D"],
  ],
  width: 560,
  height: 320,
  directed: true,
} satisfies Graph;

function generateSteps(): GraphStep[] {
  const steps: GraphStep[] = [];
  const nodes = Object.keys(GRAPH.nodes);

  const adj: Record<string, string[]> = {};
  for (const id of nodes) adj[id] = [];
  for (const [a, b] of GRAPH.edges) lookup(adj, a).push(b);
  for (const list of Object.values(adj)) list.sort();

  const color: Record<string, Color> = {};
  for (const id of nodes) color[id] = "white";

  const nodeState: Record<string, GraphNodeState> = {};
  const edgeState: Record<string, GraphEdgeState> = {};
  const stack: string[] = []; // current recursion path
  // Widened with `as`: dfs() assigns it, which TS's control flow can't see.
  let cycle = null as string[] | null;

  const snap = (message: string) => {
    steps.push({
      nodeState: { ...nodeState },
      nodeLabels: { ...color },
      edgeState: { ...edgeState },
      aux: [
        {
          label: "recursion stack",
          value: stack.length ? stack.join(" → ") : "(empty)",
        },
        { label: "cycle", value: cycle ? cycle.join(" → ") : "none yet" },
      ],
      message,
    });
  };

  snap(
    "Every node starts WHITE (unvisited). GRAY = on the current recursion path, BLACK = fully finished. A directed cycle exists ⟺ DFS finds an edge into a GRAY node (back edge).",
  );

  const dfs = (u: string) => {
    color[u] = "gray";
    stack.push(u);
    nodeState[u] = "current";
    snap(`Enter dfs(${u}): ${u} turns GRAY. It is now on the recursion path.`);
    nodeState[u] = "frontier";

    for (const v of lookup(adj, u)) {
      const key = `${u}-${v}`;
      if (color[v] === "gray") {
        // back edge to a node on the current path → cycle!
        edgeState[key] = "bad";
        cycle = [...stack.slice(stack.indexOf(v)), v];
        for (const id of cycle) nodeState[id] = "bad";
        snap(
          `Edge ${u}→${v} points to a GRAY node → BACK EDGE! ${v} is still on the recursion path, so ${cycle.join(" → ")} is a directed cycle.`,
        );
        snap(
          "The code samples return true right here. The demo finishes the traversal anyway, to show how edges into BLACK nodes are handled.",
        );
        // restore path coloring so the traversal can be finished for the demo
        for (const id of stack) nodeState[id] = "frontier";
        nodeState[u] = "frontier";
      } else if (color[v] === "black") {
        edgeState[key] = "active";
        snap(
          `Edge ${u}→${v}: ${v} is already BLACK (fully finished) → NOT a cycle. This is a safe forward/cross edge.`,
        );
        delete edgeState[key];
      } else {
        edgeState[key] = "used"; // tree edge
        dfs(v);
      }
    }

    color[u] = "black";
    stack.pop();
    nodeState[u] = "visited";
    snap(
      `dfs(${u}) finished: ${u} turns BLACK. Every path out of it has been fully explored.`,
    );
  };

  for (const id of nodes) {
    if (color[id] === "white") {
      if (stack.length === 0 && steps.length > 1) {
        snap(`Node ${id} is still WHITE → start a new DFS from it.`);
      }
      dfs(id);
    }
  }

  // final: re-highlight the discovered cycle
  if (cycle) {
    for (const id of nodes) nodeState[id] = "visited";
    for (const id of cycle) nodeState[id] = "bad";
    for (let i = 0; i + 1 < cycle.length; i++)
      edgeState[`${cycle[i]}-${cycle[i + 1]}`] = "bad";
    snap(
      `Traversal complete. Cycle detected: ${cycle.join(" → ")}. The gray/back-edge rule found it the moment we closed the loop.`,
    );
  } else {
    for (const id of nodes) nodeState[id] = "done";
    snap(
      "Traversal complete. No back edge found, so the graph is acyclic (a DAG).",
    );
  }

  return steps;
}

export default {
  id: "cycle-detection",
  category: "Graphs",
  title: "Cycle Detection (DFS)",
  subtitle: "Directed cycles via white/gray/black coloring and back edges",
  complexity: [
    { operation: "Full DFS traversal", time: "O(V + E)", space: "O(V)" },
    {
      operation: "Alternative: Kahn's topological sort",
      time: "O(V + E)",
      space: "O(V)",
    },
  ],
  viz: "graph",
  graph: GRAPH,
  description: [
    "In a directed graph, a cycle exists exactly when DFS finds a <b>back edge</b>: an edge pointing to a node that is still on the current recursion path. We track this with three colors: WHITE = unvisited, GRAY = entered but not finished (on the recursion stack), BLACK = fully explored.",
    "An edge into a <b>GRAY</b> node closes a cycle, but an edge into a BLACK node does not, because that path was already fully explored without finding a way back. This is why a simple visited set is not enough for directed graphs: it cannot tell gray from black. To report the cycle itself, keep the explicit path stack and slice it from the gray node you hit. <b>Topological Sort (Kahn)</b> detects cycles without DFS coloring: it repeatedly removes nodes with in-degree 0, and a cycle exists if some nodes are never removed.",
    "<b>When to use?</b> Dependency checking is the classic case: course prerequisites (LeetCode 207), build systems, deadlock detection. A topological order exists ⟺ there is no cycle. Pitfalls: for undirected graphs use a different rule (a visited neighbor that is not the parent, or union-find), and remember to start DFS from every white node, since the graph may be disconnected.",
  ],
  code: {
    javascript: `
function hasCycle(n, edges) {
  // adjacency list of the directed graph
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) adj[u].push(v);

  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = new Array(n).fill(WHITE);

  const dfs = (u) => {
    color[u] = GRAY; // entered, on the current recursion path
    for (const v of adj[u]) {
      if (color[v] === GRAY) return true;  // back edge -> cycle!
      if (color[v] === WHITE && dfs(v)) return true;
      // BLACK neighbor: already fully explored, safe
    }
    color[u] = BLACK; // finished, no cycle through u
    return false;
  };

  for (let i = 0; i < n; i++) {
    // the graph may be disconnected: try every white node
    if (color[i] === WHITE && dfs(i)) return true;
  }
  return false;
}
`,
    csharp: `
private const int White = 0, Gray = 1, Black = 2;
private List<int>[] adj = [];
private int[] color = [];

public bool HasCycle(int n, int[][] edges) {
    adj = new List<int>[n];
    for (int i = 0; i < n; i++) adj[i] = new List<int>();
    foreach (var e in edges) adj[e[0]].Add(e[1]);

    color = new int[n]; // all White
    for (int i = 0; i < n; i++) {
        // the graph may be disconnected: try every white node
        if (color[i] == White && Dfs(i)) return true;
    }
    return false;
}

private bool Dfs(int u) {
    color[u] = Gray; // on the current recursion path
    foreach (int v in adj[u]) {
        if (color[v] == Gray) return true; // back edge -> cycle!
        if (color[v] == White && Dfs(v)) return true;
        // Black neighbor: already fully explored, safe
    }
    color[u] = Black; // finished, no cycle through u
    return false;
}
`,
    go: `
const (
    white = 0
    gray  = 1
    black = 2
)

func hasCycle(n int, edges [][2]int) bool {
    adj := make([][]int, n)
    for _, e := range edges {
        adj[e[0]] = append(adj[e[0]], e[1])
    }

    color := make([]int, n) // all white

    var dfs func(u int) bool
    dfs = func(u int) bool {
        color[u] = gray // on the current recursion path
        for _, v := range adj[u] {
            if color[v] == gray {
                return true // back edge -> cycle!
            }
            if color[v] == white && dfs(v) {
                return true
            }
            // black neighbor: already fully explored, safe
        }
        color[u] = black // finished, no cycle through u
        return false
    }

    for i := 0; i < n; i++ {
        // the graph may be disconnected: try every white node
        if color[i] == white && dfs(i) {
            return true
        }
    }
    return false
}
`,
  },
  leetcode: [
    {
      num: 207,
      title: "Course Schedule",
      diff: "medium",
      url: "https://leetcode.com/problems/course-schedule/",
    },
    {
      num: 457,
      title: "Circular Array Loop",
      diff: "medium",
      url: "https://leetcode.com/problems/circular-array-loop/",
    },
    {
      num: 802,
      title: "Find Eventual Safe States",
      diff: "medium",
      url: "https://leetcode.com/problems/find-eventual-safe-states/",
    },
    {
      num: 1059,
      title: "All Paths from Source Lead to Destination (premium)",
      diff: "medium",
      url: "https://leetcode.com/problems/all-paths-from-source-lead-to-destination/",
    },
    {
      num: 2360,
      title: "Longest Cycle in a Graph",
      diff: "hard",
      url: "https://leetcode.com/problems/longest-cycle-in-a-graph/",
    },
  ],
  generateSteps,
} satisfies Topic;
