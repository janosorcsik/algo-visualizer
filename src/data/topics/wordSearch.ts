import type { MatrixState } from "../../components/visualizers/states";
import type { MatrixStep, Topic } from "../../types";
import { get } from "../../lib/get";
const GRID: string[][] = [
  ["A", "B", "C", "E"],
  ["S", "F", "C", "S"],
  ["A", "D", "E", "E"],
];

const WORD = "SEE";

const DIRS: [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function generateSteps(): MatrixStep[] {
  const steps: MatrixStep[] = [];
  const R = GRID.length;
  const C = get(GRID, 0).length;
  const visited = new Set<string>();
  const path: [number, number][] = []; // cells of the current partial match, in order

  const snap = (message: string, extra: Record<string, MatrixState> = {}) => {
    const st: Record<string, MatrixState> = {};
    path.forEach(([r, c], idx) => {
      st[`${r},${c}`] = idx === path.length - 1 ? "current" : "path";
    });
    steps.push({
      grid: GRID,
      cellState: { ...st, ...extra },
      aux: [
        { label: "word", value: `"${WORD}"` },
        {
          label: "matched",
          value: path.length > 0 ? WORD.slice(0, path.length) : "—",
        },
      ],
      message,
    });
  };

  snap(
    `Word Search: find "${WORD}" in the grid via DFS. Scan for the first letter '${get(WORD, 0)}', then extend the path through neighbors, backtracking on dead ends. Highlighted cells are the ones the code marks with '#'.`,
  );

  const dfs = (r: number, c: number, idx: number): boolean => {
    // Invariant: GRID[r][c] === WORD[idx] has already been verified.
    path.push([r, c]);
    visited.add(`${r},${c}`);

    if (idx === WORD.length - 1) {
      snap(
        `Matched '${get(get(GRID, r), c)}' at (${r}, ${c}), the last letter. The whole word is found!`,
      );
      return true;
    }

    const inGrid = DIRS.filter(
      ([dr, dc]) => r + dr >= 0 && r + dr < R && c + dc >= 0 && c + dc < C,
    ).length;
    snap(
      `Matched '${get(get(GRID, r), c)}' at (${r}, ${c}) and marked it. Now looking for '${get(WORD, idx + 1)}' among its ${inGrid} neighbors.`,
    );

    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (
        nr >= 0 &&
        nr < R &&
        nc >= 0 &&
        nc < C &&
        !visited.has(`${nr},${nc}`) &&
        get(get(GRID, nr), nc) === WORD[idx + 1]
      ) {
        if (dfs(nr, nc, idx + 1)) return true;
      }
    }

    // Dead end: no neighbor continues the word — unwind this cell.
    snap(
      `Dead end at (${r}, ${c}): no unmarked neighbor has '${get(WORD, idx + 1)}'. Un-mark the cell (restore its letter) and backtrack.`,
      { [`${r},${c}`]: "bad" },
    );
    path.pop();
    visited.delete(`${r},${c}`);
    return false;
  };

  let found = false;
  for (let r = 0; r < R && !found; r++) {
    for (let c = 0; c < C && !found; c++) {
      if (get(get(GRID, r), c) !== WORD[0]) continue; // only start from matching first letters
      snap(
        `Start letter '${get(WORD, 0)}' found at (${r}, ${c}). Starting a DFS from here.`,
        {
          [`${r},${c}`]: "frontier",
        },
      );
      if (dfs(r, c, 0)) found = true;
    }
  }

  const doneState: Record<string, MatrixState> = {};
  path.forEach(([r, c]) => {
    doneState[`${r},${c}`] = "done";
  });
  steps.push({
    grid: GRID,
    cellState: doneState,
    aux: [
      { label: "word", value: `"${WORD}"` },
      { label: "path", value: path.map(([r, c]) => `(${r},${c})`).join(" → ") },
    ],
    message: `Found "${WORD}"! Path: ${path.map(([r, c]) => `(${r},${c})`).join(" → ")}.`,
  });

  return steps;
}

export default {
  id: "word-search",
  category: "Backtracking",
  title: "Word Search (Grid DFS)",
  subtitle:
    "Does the word exist in the letter grid, reading through adjacent cells without reusing any?",
  complexity: [
    {
      operation: "DFS from every cell (n = word length)",
      time: "O(R·C·3ⁿ)",
      space: "O(n)",
    },
    {
      operation: "Multi-word search (Trie, LC 212; n = longest word)",
      time: "O(R·C·3ⁿ)",
      space: "O(Σ|w|)",
    },
  ],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "Word Search combines grid DFS with <b>backtracking</b>: start a search from every cell holding the first letter, and at each step try to extend the partial match into the 4 neighbors that hold the <i>next</i> letter. The path may not reuse a cell, so each cell on the current path is marked visited. It must be un-marked when the search retreats, because the same cell may be part of a different path later.",
    "<b>When to use?</b> Any 'find a sequence in a grid' problem where the path has ordering constraints. The classic optimization for the multi-word variant (LC 212) is a Trie: walk the grid and the trie simultaneously so all words are searched in one pass instead of running Word Search per word.",
    "<b>Pitfalls:</b> forgetting to un-mark visited cells on backtrack is the #1 bug. It silently blocks valid paths found later. A common approach is in-place marking (temporarily overwriting the cell with <code>'#'</code>) which avoids a separate visited structure; just be sure to restore the letter before returning. Note that the branching factor is 3, not 4, because the search never walks straight back where it came from.",
  ],
  code: {
    javascript: `
const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

function exist(board, word) {
  const R = board.length, C = board[0].length;

  const dfs = (r, c, idx) => {
    if (r < 0 || r >= R || c < 0 || c >= C || board[r][c] !== word[idx]) {
      return false;
    }
    if (idx === word.length - 1) return true; // last letter matched

    board[r][c] = '#'; // mark as visited (in place)
    let found = false;
    for (const [dr, dc] of DIRS) {
      if (dfs(r + dr, c + dc, idx + 1)) { found = true; break; }
    }
    board[r][c] = word[idx]; // restore on every exit — essential!
    return found;
  };

  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}
`,
    csharp: `
private static readonly int[][] Dirs = {
    new[] {-1, 0}, new[] {1, 0}, new[] {0, -1}, new[] {0, 1}
};

public bool Exist(char[][] board, string word) {
    int R = board.Length, C = board[0].Length;

    bool Dfs(int r, int c, int idx) {
        if (r < 0 || r >= R || c < 0 || c >= C || board[r][c] != word[idx])
            return false;
        if (idx == word.Length - 1) return true; // last letter matched

        board[r][c] = '#'; // mark as visited (in place)
        bool found = false;
        foreach (var d in Dirs) {
            if (Dfs(r + d[0], c + d[1], idx + 1)) { found = true; break; }
        }
        board[r][c] = word[idx]; // restore on every exit — essential!
        return found;
    }

    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            if (Dfs(r, c, 0)) return true;

    return false;
}
`,
    go: `
var dirs = [4][2]int{{-1, 0}, {1, 0}, {0, -1}, {0, 1}}

func exist(board [][]byte, word string) bool {
    R, C := len(board), len(board[0])

    var dfs func(r, c, idx int) bool
    dfs = func(r, c, idx int) bool {
        if r < 0 || r >= R || c < 0 || c >= C || board[r][c] != word[idx] {
            return false
        }
        if idx == len(word)-1 {
            return true // last letter matched
        }

        board[r][c] = '#' // mark as visited (in place)
        found := false
        for _, d := range dirs {
            if dfs(r+d[0], c+d[1], idx+1) {
                found = true
                break
            }
        }
        board[r][c] = word[idx] // restore on every exit — essential!
        return found
    }

    for r := 0; r < R; r++ {
        for c := 0; c < C; c++ {
            if dfs(r, c, 0) {
                return true
            }
        }
    }
    return false
}
`,
  },
  leetcode: [
    {
      num: 79,
      title: "Word Search",
      diff: "medium",
      url: "https://leetcode.com/problems/word-search/",
    },
    {
      num: 212,
      title: "Word Search II",
      diff: "hard",
      url: "https://leetcode.com/problems/word-search-ii/",
    },
    {
      num: 1219,
      title: "Path with Maximum Gold",
      diff: "medium",
      url: "https://leetcode.com/problems/path-with-maximum-gold/",
    },
    {
      num: 980,
      title: "Unique Paths III",
      diff: "hard",
      url: "https://leetcode.com/problems/unique-paths-iii/",
    },
  ],
  generateSteps,
} satisfies Topic;
