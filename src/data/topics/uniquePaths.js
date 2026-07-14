const ROWS = 4;
const COLS = 6;

function generateSteps() {
  const steps = [];
  const dp = Array.from({ length: ROWS }, () => new Array(COLS).fill(null));

  const snapshot = () => dp.map((row) => [...row]);

  steps.push({
    grid: snapshot(),
    aux: [{ label: "grid", value: `${ROWS}×${COLS}` }],
    message:
      "The robot starts at the top-left corner and can only move right or down.",
  });

  // First row: moving only right, there is exactly one path to every cell.
  for (let c = 0; c < COLS; c++) dp[0][c] = 1;
  steps.push({
    grid: snapshot(),
    cellState: Object.fromEntries(
      Array.from({ length: COLS }, (_, c) => [`0,${c}`, "visited"]),
    ),
    aux: [{ label: "formula", value: "dp[0][c] = 1" }],
    message:
      "First row: every cell can be reached by stepping right only — 1 way.",
  });

  // First column: moving only down, there is also exactly one path.
  for (let r = 1; r < ROWS; r++) dp[r][0] = 1;
  steps.push({
    grid: snapshot(),
    cellState: Object.fromEntries(
      Array.from({ length: ROWS }, (_, r) => [`${r},0`, "visited"]),
    ),
    aux: [{ label: "formula", value: "dp[r][0] = 1" }],
    message:
      "First column: every cell can be reached by stepping down only — 1 way.",
  });

  for (let r = 1; r < ROWS; r++) {
    for (let c = 1; c < COLS; c++) {
      dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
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
            value: `dp[${r}][${c}] = ${dp[r - 1][c]} + ${dp[r][c - 1]} = ${dp[r][c]}`,
          },
        ],
        message: `(${r},${c}): from above ${dp[r - 1][c]} + from left ${dp[r][c - 1]} = ${dp[r][c]} paths.`,
      });
    }
  }

  steps.push({
    grid: snapshot(),
    cellState: { [`${ROWS - 1},${COLS - 1}`]: "path" },
    aux: [{ label: "result", value: dp[ROWS - 1][COLS - 1] }],
    message: `Done! There are ${dp[ROWS - 1][COLS - 1]} distinct paths to the bottom-right corner.`,
  });

  return steps;
}

export default {
  id: "unique-paths",
  category: "Dynamic Programming",
  title: "2D DP — Unique Paths",
  subtitle:
    "How many paths can the robot take to reach the bottom-right corner of the grid?",
  badges: ["2D DP table", "Grid traversal"],
  time: "O(R·C)",
  space: "O(R·C) → O(C)",
  complexity: [
    { operation: "2D tabulation", time: "O(R·C)", space: "O(R·C)" },
    { operation: "Row-optimized DP", time: "O(R·C)", space: "O(C)" },
    { operation: "Combinatorial formula", time: "O(min(R, C))", space: "O(1)" },
  ],
  patterns: ["2D DP", "Grid Paths"],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "The <b>two-dimensional DP</b> is a natural fit for grids: let <code>dp[r][c]</code> be the number of ways to reach the given cell. Since the robot can only move <b>right or down</b>, every cell can be entered from exactly two directions: <code>dp[r][c] = dp[r-1][c] + dp[r][c-1]</code>.",
    "The <b>base cases</b> are the first row and first column: they can only be reached in one way (all the way right, or all the way down respectively), so every cell there holds <code>1</code>. Filling the table row by row ensures every required value is already computed when needed.",
    "<b>Space optimization:</b> a cell only uses its own row and the row above it, so storing <i>a single row</i> is enough: <code>row[c] += row[c-1]</code> updated each row — this reduces memory from O(R·C) to <b>O(C)</b>. This trick works for almost every grid-based DP.",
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
`,
    go: `
func uniquePaths(m, n int) int {
    // Space-optimized: rolling a single row is sufficient.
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
};
