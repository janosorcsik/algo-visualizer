const GRID = [
  [1, 1, 0, 0, 0, 0, 1],
  [1, 1, 0, 0, 0, 0, 1],
  [0, 0, 0, 1, 1, 0, 0],
  [0, 0, 0, 1, 1, 0, 0],
  [0, 1, 0, 0, 0, 0, 1],
];

const DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function generateSteps() {
  const steps = [];
  const R = GRID.length;
  const C = GRID[0].length;
  const visited = new Set();
  const cellState = {};
  let islands = 0;

  const snap = (message, extra = {}) => {
    steps.push({
      grid: GRID,
      cellState: { ...cellState, ...extra },
      aux: [{ label: "islands", value: islands }],
      message,
    });
  };

  const isValid = (r, c) =>
    r >= 0 &&
    r < R &&
    c >= 0 &&
    c < C &&
    GRID[r][c] === 1 &&
    !visited.has(`${r},${c}`);

  snap(
    'Number of Islands: scan the grid row by row. When new land is found, BFS "floods" the entire island.',
  );

  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (!isValid(r, c)) continue;

      islands++;
      snap(
        `New unseen land at (${r}, ${c}) → this is island #${islands}! Starting flood fill.`,
        {
          [`${r},${c}`]: "current",
        },
      );

      // BFS flood fill
      const queue = [[r, c]];
      visited.add(`${r},${c}`);
      cellState[`${r},${c}`] = "frontier";

      while (queue.length > 0) {
        const [cr, cc] = queue.shift();
        const discovered = [];
        for (const [dr, dc] of DIRS) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (isValid(nr, nc)) {
            visited.add(`${nr},${nc}`);
            cellState[`${nr},${nc}`] = "frontier";
            queue.push([nr, nc]);
            discovered.push(`(${nr},${nc})`);
          }
        }
        cellState[`${cr},${cc}`] = "visited";
        snap(
          discovered.length > 0
            ? `Cell (${cr}, ${cc}) processed, new neighbors in queue: ${discovered.join(", ")}.`
            : `Cell (${cr}, ${cc}) processed, no new land neighbors.`,
          { [`${cr},${cc}`]: "visited current" },
        );
      }

      snap(`Island #${islands} fully mapped. Continuing scan.`);
    }
  }

  snap(`Done! Found ${islands} islands in the grid.`);
  return steps;
}

export default {
  id: "flood-fill",
  category: "Matrix",
  title: "Matrix – Flood Fill",
  subtitle: "Number of Islands – counting islands on a grid",
  badges: ["Grid = implicit graph", "Direction vector array"],
  time: "O(R·C)",
  space: "O(R·C)",
  complexity: [
    { operation: "Fill (BFS / DFS)", time: "O(R·C)", space: "O(R·C)" },
    { operation: "Per-cell processing", time: "O(1)", space: "O(1)" },
    {
      operation: "Recursive DFS stack (worst case)",
      time: "—",
      space: "O(R·C)",
    },
  ],
  patterns: ["Flood Fill", "BFS / DFS"],
  viz: "matrix",
  description: [
    "A grid (matrix) is essentially an <b>implicit graph</b>: every cell is a node, and its neighbors are the cells in the 4 (or 8) directions. <b>Flood fill</b> is a BFS/DFS that starts from one cell and traverses the connected region of equal values.",
    "The island-counting pattern: scan the grid, and for every <i>not-yet-seen</i> land cell (1) increment the counter, then use flood fill to mark the entire island — so it won’t be counted again.",
    "<b>Proven tricks:</b> <code>DIRS = [[-1,0],[1,0],[0,-1],[0,1]]</code> direction vector array for generating neighbors, and a separate <code>isValid(r, c)</code> helper for bounds and state checking — this keeps the main algorithm clean.",
  ],
  code: {
    javascript: `
const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

function numIslands(grid) {
  const R = grid.length, C = grid[0].length;
  const visited = new Set();
  let islands = 0;

  const isValid = (r, c) =>
    r >= 0 && r < R && c >= 0 && c < C &&
    grid[r][c] === '1' && !visited.has(r * C + c);

  const flood = (r, c) => {
    const queue = [[r, c]];
    visited.add(r * C + c);
    while (queue.length > 0) {
      const [cr, cc] = queue.shift();
      for (const [dr, dc] of DIRS) {
        const nr = cr + dr, nc = cc + dc;
        if (isValid(nr, nc)) {
          visited.add(nr * C + nc);
          queue.push([nr, nc]);
        }
      }
    }
  };

  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++)
      if (isValid(r, c)) { islands++; flood(r, c); }

  return islands;
}
`,
    csharp: `
private static readonly int[][] Dirs = {
    new[] {-1, 0}, new[] {1, 0}, new[] {0, -1}, new[] {0, 1}
};

public int NumIslands(char[][] grid) {
    int R = grid.Length, C = grid[0].Length, islands = 0;
    var visited = new bool[R, C];

    bool IsValid(int r, int c) =>
        r >= 0 && r < R && c >= 0 && c < C &&
        grid[r][c] == '1' && !visited[r, c];

    void Flood(int r, int c) {
        var queue = new Queue<(int, int)>();
        queue.Enqueue((r, c));
        visited[r, c] = true;
        while (queue.Count > 0) {
            var (cr, cc) = queue.Dequeue();
            foreach (var d in Dirs) {
                int nr = cr + d[0], nc = cc + d[1];
                if (IsValid(nr, nc)) {
                    visited[nr, nc] = true;
                    queue.Enqueue((nr, nc));
                }
            }
        }
    }

    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            if (IsValid(r, c)) { islands++; Flood(r, c); }

    return islands;
}
`,
    go: `
var dirs = [4][2]int{{-1, 0}, {1, 0}, {0, -1}, {0, 1}}

func numIslands(grid [][]byte) int {
    R, C := len(grid), len(grid[0])
    visited := make([][]bool, R)
    for i := range visited {
        visited[i] = make([]bool, C)
    }

    isValid := func(r, c int) bool {
        return r >= 0 && r < R && c >= 0 && c < C &&
            grid[r][c] == '1' && !visited[r][c]
    }

    flood := func(r, c int) {
        queue := [][2]int{{r, c}}
        visited[r][c] = true
        for len(queue) > 0 {
            cur := queue[0]
            queue = queue[1:]
            for _, d := range dirs {
                nr, nc := cur[0]+d[0], cur[1]+d[1]
                if isValid(nr, nc) {
                    visited[nr][nc] = true
                    queue = append(queue, [2]int{nr, nc})
                }
            }
        }
    }

    islands := 0
    for r := 0; r < R; r++ {
        for c := 0; c < C; c++ {
            if isValid(r, c) {
                islands++
                flood(r, c)
            }
        }
    }
    return islands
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
      num: 733,
      title: "Flood Fill",
      diff: "easy",
      url: "https://leetcode.com/problems/flood-fill/",
    },
    {
      num: 695,
      title: "Max Area of Island",
      diff: "medium",
      url: "https://leetcode.com/problems/max-area-of-island/",
    },
    {
      num: 130,
      title: "Surrounded Regions",
      diff: "medium",
      url: "https://leetcode.com/problems/surrounded-regions/",
    },
    {
      num: 994,
      title: "Rotting Oranges",
      diff: "medium",
      url: "https://leetcode.com/problems/rotting-oranges/",
    },
    {
      num: 1254,
      title: "Number of Closed Islands",
      diff: "medium",
      url: "https://leetcode.com/problems/number-of-closed-islands/",
    },
  ],
  generateSteps,
};
