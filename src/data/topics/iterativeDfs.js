import { GRAPH, adjacency } from "./graphCommon.js";

function generateSteps() {
  const steps = [];
  const adj = adjacency();
  const nodeState = {};
  const edgeState = {};
  const visited = new Set();
  const order = [];
  // Explicit stack of [node, from] pairs — this replaces the call stack.
  const stack = [["A", null]];

  const stackStr = () => `[${stack.map(([n]) => n).join(", ")}] ← top`;

  const snap = (message) => {
    steps.push({
      nodeState: { ...nodeState },
      edgeState: { ...edgeState },
      aux: [
        { label: "stack", value: stack.length ? stackStr() : "(empty)" },
        { label: "order", value: order.join(", ") || "–" },
      ],
      message,
    });
  };

  snap(
    "Iterative DFS: instead of recursion we use an explicit stack. Push the start node A.",
  );

  while (stack.length) {
    const [node, from] = stack.pop();

    if (visited.has(node)) {
      // Once every node is visited, drain the leftover stale entries in one step.
      if (order.length === Object.keys(GRAPH.nodes).length) {
        stack.length = 0;
        snap(
          `Pop ${node} — already visited. Every node is visited, so the remaining stale stack entries are all skipped.`,
        );
        break;
      }
      snap(`Pop ${node} — already visited, skip it. (Stale stack entry.)`);
      continue;
    }

    visited.add(node);
    order.push(node);
    nodeState[node] = "current";
    if (from) edgeState[`${from}-${node}`] = "used";

    // Push unvisited neighbors in reverse sorted order so the smallest is
    // popped first — this reproduces the same visit order as the recursive DFS.
    const pushed = [...adj[node]].reverse().filter((nb) => !visited.has(nb));
    for (const nb of pushed) {
      stack.push([nb, node]);
    }

    snap(
      `Pop ${node}${from ? ` (reached from ${from})` : ""} — visit it, then ${
        pushed.length > 1
          ? `push its unvisited neighbors ${pushed.join(", ")} onto the stack (reverse order).`
          : pushed.length
            ? `push its unvisited neighbor ${pushed[0]} onto the stack.`
            : "no unvisited neighbors to push."
      }`,
    );
    nodeState[node] = "visited";
  }

  snap(
    `Done! Visit order: ${order.join(" → ")} — identical to the recursive DFS, but the stack is explicit.`,
  );

  return steps;
}

export default {
  id: "iterative-dfs",
  category: "Graphs",
  title: "Iterative DFS (Stack)",
  subtitle: "Depth-first search with an explicit stack instead of recursion",
  badges: ["No recursion", "Explicit stack"],
  complexity: [
    {
      operation: "Traversal",
      time: "O(V + E)",
      space: "O(E) stack + O(V) visited",
    },
    { operation: "Push / pop", time: "O(1)", space: "O(1)" },
  ],
  patterns: ["Graph Traversal", "Explicit Stack", "Recursion Elimination"],
  viz: "graph",
  graph: GRAPH,
  description: [
    "<b>Iterative DFS</b> does exactly what recursive DFS does, but replaces the call stack with an <b>explicit stack</b> data structure: pop a node, visit it, push its unvisited neighbors.",
    "Why bother? Deep graphs can blow the call stack with recursion (stack overflow), while an explicit stack lives on the heap. It also makes the traversal state <i>visible and pausable</i> — handy for step-by-step processing.",
    "One subtlety: a node can be pushed <i>multiple times</i> before it is visited (from different neighbors). That is why we check <code>visited</code> on <b>pop</b> and simply skip stale entries. To match the recursive visit order, neighbors are pushed in <i>reverse</i> sorted order so the smallest is popped first.",
  ],
  code: {
    javascript: `
function dfsIterative(adj, start) {
  const visited = new Set();
  const order = [];
  const stack = [start];

  while (stack.length) {
    const node = stack.pop();
    if (visited.has(node)) continue; // stale entry — skip

    visited.add(node);
    order.push(node);

    // Reverse order so the smallest neighbor is popped first.
    for (const nb of [...adj[node]].reverse()) {
      if (!visited.has(nb)) stack.push(nb);
    }
  }
  return order;
}

dfsIterative(adj, "A"); // ["A", "B", "D", "G", "E", "C", "F", "H"]
`,
    csharp: `
public List<string> DfsIterative(Dictionary<string, List<string>> adj, string start) {
    var visited = new HashSet<string>();
    var order = new List<string>();
    var stack = new Stack<string>();
    stack.Push(start);

    while (stack.Count > 0) {
        string node = stack.Pop();
        if (!visited.Add(node)) continue; // stale entry — skip

        order.Add(node);

        // Reverse order so the smallest neighbor is popped first.
        for (int i = adj[node].Count - 1; i >= 0; i--) {
            if (!visited.Contains(adj[node][i])) stack.Push(adj[node][i]);
        }
    }
    return order;
}
`,
    go: `
package main

import "fmt"

func dfsIterative(adj map[string][]string, start string) []string {
	visited := map[string]bool{}
	order := []string{}
	stack := []string{start}

	for len(stack) > 0 {
		node := stack[len(stack)-1]
		stack = stack[:len(stack)-1] // pop
		if visited[node] {
			continue // stale entry — skip
		}

		visited[node] = true
		order = append(order, node)

		// Reverse order so the smallest neighbor is popped first.
		for i := len(adj[node]) - 1; i >= 0; i-- {
			if !visited[adj[node][i]] {
				stack = append(stack, adj[node][i])
			}
		}
	}
	return order
}

func main() {
	adj := map[string][]string{
		"A": {"B", "C"}, "B": {"A", "D", "E"}, "C": {"A", "E", "F"},
		"D": {"B", "G"}, "E": {"B", "C", "G", "H"}, "F": {"C", "H"},
		"G": {"D", "E", "H"}, "H": {"E", "F", "G"},
	}
	fmt.Println(dfsIterative(adj, "A")) // [A B D G E C F H]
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
      num: 695,
      title: "Max Area of Island",
      diff: "medium",
      url: "https://leetcode.com/problems/max-area-of-island/",
    },
    {
      num: 133,
      title: "Clone Graph",
      diff: "medium",
      url: "https://leetcode.com/problems/clone-graph/",
    },
    {
      num: 417,
      title: "Pacific Atlantic Water Flow",
      diff: "medium",
      url: "https://leetcode.com/problems/pacific-atlantic-water-flow/",
    },
  ],
  generateSteps,
};
