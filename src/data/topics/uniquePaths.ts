import type { MatrixStep, Topic } from "../../types";
import { get } from "../../lib/get";
const ROWS = 4;
const COLS = 6;

function generateSteps(): MatrixStep[] {
  const steps: MatrixStep[] = [];
  const dp = Array.from({ length: ROWS }, () =>
    new Array<number | null>(COLS).fill(null),
  );
  const cell = (i: number, j: number) => get(get(dp, i), j);

  const snapshot = () => dp.map((row) => row.map((v) => v ?? ""));

  steps.push({
    grid: snapshot(),
    aux: [{ label: "grid", value: `${ROWS}×${COLS}` }],
    message:
      "The robot starts at the top-left corner and can only move right or down.",
  });

  // First row: moving only right, there is exactly one path to every cell.
  for (let c = 0; c < COLS; c++) get(dp, 0)[c] = 1;
  steps.push({
    grid: snapshot(),
    cellState: Object.fromEntries(
      Array.from({ length: COLS }, (_, c) => [`0,${c}`, "visited"]),
    ),
    aux: [{ label: "formula", value: "dp[0][c] = 1" }],
    message:
      "First row: every cell can be reached by stepping right only, so there is 1 way.",
  });

  // First column: moving only down, there is also exactly one path.
  for (let r = 1; r < ROWS; r++) get(dp, r)[0] = 1;
  steps.push({
    grid: snapshot(),
    cellState: Object.fromEntries(
      Array.from({ length: ROWS }, (_, r) => [`${r},0`, "visited"]),
    ),
    aux: [{ label: "formula", value: "dp[r][0] = 1" }],
    message:
      "First column: every cell can be reached by stepping down only, so there is 1 way.",
  });

  for (let r = 1; r < ROWS; r++) {
    for (let c = 1; c < COLS; c++) {
      get(dp, r)[c] = cell(r - 1, c)! + cell(r, c - 1)!;
      steps.push({
        grid: snapshot(),
        cellState: {
          [`${r},${c}`]: "current",
          [`${r - 1},${c}`]: "frontier",
          [`${r},${c - 1}`]: "frontier",
        },
        aux: [
          {
            label: "formula",
            value: `dp[${r}][${c}] = ${cell(r - 1, c)} + ${cell(r, c - 1)} = ${cell(r, c)}`,
          },
        ],
        message: `(${r},${c}): from above ${cell(r - 1, c)} + from left ${cell(r, c - 1)} = ${cell(r, c)} paths.`,
      });
    }
  }

  steps.push({
    grid: snapshot(),
    cellState: { [`${ROWS - 1},${COLS - 1}`]: "path" },
    aux: [{ label: "result", value: cell(ROWS - 1, COLS - 1)! }],
    message: `Done! There are ${cell(ROWS - 1, COLS - 1)} distinct paths to the bottom-right corner.`,
  });

  return steps;
}

export default {
  id: "unique-paths",
  category: "Dynamic Programming",
  title: "Unique Paths (2D DP)",
  subtitle:
    "How many paths can the robot take to reach the bottom-right corner of the grid?",
  complexity: [
    { operation: "2D tabulation", time: "O(m·n)", space: "O(m·n)" },
    { operation: "Row-optimized DP", time: "O(m·n)", space: "O(n)" },
    { operation: "Combinatorial formula", time: "O(min(m, n))", space: "O(1)" },
  ],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "The <b>two-dimensional DP</b> is a natural fit for grids: let <code>dp[r][c]</code> be the number of ways to reach the given cell. Since the robot can only move right or down, every cell can be entered from at most two directions, from above or from the left: <code>dp[r][c] = dp[r-1][c] + dp[r][c-1]</code>.",
    "The <b>base cases</b> are the first row and first column: they can only be reached in one way (all the way right, or all the way down respectively), so every cell there holds <code>1</code>. Filling the table row by row ensures every required value is already computed when needed.",
    "<b>Space optimization:</b> a cell only uses its own row and the row above it, so storing <i>a single row</i> is enough: <code>row[c] += row[c-1]</code> updated each row. For an <code>m × n</code> grid this reduces memory from O(m·n) to O(n). This trick works for almost every grid-based DP.",
  ],
  code: {
    javascript: `
function uniquePaths(m, n) {
  // dp[r][c] = number of ways to reach cell (r, c)
  const dp = Array.from({ length: m }, () => new Array(n).fill(1));

  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      // We can only arrive from above or from the left.
      dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
    }
  }
  return dp[m - 1][n - 1];
}

// O(n) space: rolling a single row is sufficient.
function uniquePathsOneRow(m, n) {
  const row = new Array(n).fill(1);
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      row[c] += row[c - 1]; // row[c] = from above, row[c-1] = from the left
    }
  }
  return row[n - 1];
}

// Combinatorial formula: of the m+n-2 moves, choose the k along the shorter side.
function uniquePathsFormula(m, n) {
  const k = Math.min(m, n) - 1;
  let paths = 1;
  for (let i = 1; i <= k; i++) {
    paths = (paths * (m + n - 2 - k + i)) / i; // C(m+n-2, k), always an integer
  }
  return paths;
}
`,
    csharp: `
public int UniquePaths(int m, int n) {
    // dp[r, c] = number of ways to reach cell (r, c)
    var dp = new int[m, n];
    for (int r = 0; r < m; r++) dp[r, 0] = 1; // first column
    for (int c = 0; c < n; c++) dp[0, c] = 1; // first row

    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) {
            // We can only arrive from above or from the left.
            dp[r, c] = dp[r - 1, c] + dp[r, c - 1];
        }
    }
    return dp[m - 1, n - 1];
}

// O(n) space: rolling a single row is sufficient.
public int UniquePathsOneRow(int m, int n) {
    var row = new int[n];
    Array.Fill(row, 1);
    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) {
            row[c] += row[c - 1]; // row[c] = from above, row[c-1] = from the left
        }
    }
    return row[n - 1];
}

// Combinatorial formula: of the m+n-2 moves, choose the k along the shorter side.
public int UniquePathsFormula(int m, int n) {
    int k = Math.Min(m, n) - 1;
    long paths = 1;
    for (int i = 1; i <= k; i++) {
        paths = paths * (m + n - 2 - k + i) / i; // C(m+n-2, k), always an integer
    }
    return (int)paths;
}
`,
    go: `
func uniquePaths(m, n int) int {
    // dp[r][c] = number of ways to reach cell (r, c)
    dp := make([][]int, m)
    for r := range dp {
        dp[r] = make([]int, n)
        dp[r][0] = 1 // first column
    }
    for c := range dp[0] {
        dp[0][c] = 1 // first row
    }

    for r := 1; r < m; r++ {
        for c := 1; c < n; c++ {
            // We can only arrive from above or from the left.
            dp[r][c] = dp[r-1][c] + dp[r][c-1]
        }
    }
    return dp[m-1][n-1]
}

// O(n) space: rolling a single row is sufficient.
func uniquePathsOneRow(m, n int) int {
    row := make([]int, n)
    for c := range row {
        row[c] = 1 // first row: every cell reachable in 1 way
    }

    for r := 1; r < m; r++ {
        for c := 1; c < n; c++ {
            // row[c] is the value from above, row[c-1] is from the left.
            row[c] += row[c-1]
        }
    }
    return row[n-1]
}

// Combinatorial formula: of the m+n-2 moves, choose the k along the shorter side.
func uniquePathsFormula(m, n int) int {
    k := min(m, n) - 1
    paths := 1
    for i := 1; i <= k; i++ {
        paths = paths * (m + n - 2 - k + i) / i // C(m+n-2, k), always an integer
    }
    return paths
}
`,
  },
  leetcode: [
    {
      num: 62,
      title: "Unique Paths",
      diff: "medium",
      url: "https://leetcode.com/problems/unique-paths/",
    },
    {
      num: 63,
      title: "Unique Paths II",
      diff: "medium",
      url: "https://leetcode.com/problems/unique-paths-ii/",
    },
    {
      num: 64,
      title: "Minimum Path Sum",
      diff: "medium",
      url: "https://leetcode.com/problems/minimum-path-sum/",
    },
    {
      num: 120,
      title: "Triangle",
      diff: "medium",
      url: "https://leetcode.com/problems/triangle/",
    },
    {
      num: 931,
      title: "Minimum Falling Path Sum",
      diff: "medium",
      url: "https://leetcode.com/problems/minimum-falling-path-sum/",
    },
    {
      num: 1143,
      title: "Longest Common Subsequence",
      diff: "medium",
      url: "https://leetcode.com/problems/longest-common-subsequence/",
    },
  ],
  generateSteps,
} satisfies Topic;
