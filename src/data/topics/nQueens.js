const N = 4;

function generateSteps() {
  const steps = [];
  const queens = []; // queens[r] = column of the queen placed in row r

  const buildGrid = () =>
    Array.from({ length: N }, (_, r) =>
      Array.from({ length: N }, (_, c) => (queens[r] === c ? "♛" : "·")),
    );

  const queenState = (extra = {}) => {
    const st = {};
    queens.forEach((c, r) => {
      st[`${r},${c}`] = "path";
    });
    return { ...st, ...extra };
  };

  const snap = (message, extra = {}) => {
    steps.push({
      grid: buildGrid(),
      cellState: queenState(extra),
      aux: [{ label: "queens placed", value: `${queens.length}/${N}` }],
      message,
    });
  };

  // Returns the attacking queen [row, col, reason] or null if (r, c) is safe.
  const findConflict = (r, c) => {
    for (let pr = 0; pr < queens.length; pr++) {
      const pc = queens[pr];
      if (pc === c) return [pr, pc, "same column"];
      if (Math.abs(pr - r) === Math.abs(pc - c))
        return [pr, pc, "same diagonal"];
    }
    return null;
  };

  snap(
    `${N}-Queens: place one queen per row so that no two queens share a column or a diagonal. Try each column left to right, backtrack on dead ends.`,
  );

  const solve = (r) => {
    if (r === N) return true; // all rows filled — solution found

    for (let c = 0; c < N; c++) {
      const conflict = findConflict(r, c);
      if (conflict) {
        const [ar, ac, reason] = conflict;
        snap(
          `Row ${r}, column ${c}: attacked by the queen at (${ar}, ${ac}) — ${reason}. Skip.`,
          { [`${r},${c}`]: "bad", [`${ar},${ac}`]: "frontier" },
        );
        continue;
      }

      queens.push(c);
      snap(
        `Row ${r}, column ${c} is safe — place a queen and move to row ${r + 1}.`,
        {
          [`${r},${c}`]: "current",
        },
      );

      if (solve(r + 1)) return true;

      const removed = queens.pop();
      snap(
        `Dead end below: no column works in row ${r + 1}. Backtrack — remove the queen from (${r}, ${removed}) and keep trying.`,
        { [`${r},${removed}`]: "bad" },
      );
    }
    return false; // no column works in this row — caller must backtrack
  };

  solve(0);

  const doneState = {};
  queens.forEach((c, r) => {
    doneState[`${r},${c}`] = "done";
  });
  steps.push({
    grid: buildGrid(),
    cellState: doneState,
    aux: [{ label: "solution", value: `columns [${queens.join(", ")}]` }],
    message: `Solution found! Queens at columns [${queens.join(", ")}] — no two attack each other.`,
  });

  return steps;
}

export default {
  id: "n-queens",
  category: "Backtracking",
  title: "N-Queens",
  subtitle:
    "Place N queens on an N×N board so that no two attack each other — the classic backtracking benchmark.",
  badges: ["Backtracking", "Constraint pruning"],
  time: "O(N!)",
  space: "O(N)",
  complexity: [
    { operation: "Backtracking search", time: "O(N!)", space: "O(N)" },
    { operation: "Safety check (sets)", time: "O(1)", space: "O(N)" },
    { operation: "Safety check (rescan)", time: "O(N)", space: "O(1)" },
  ],
  patterns: ["Backtracking", "Constraint Satisfaction"],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "<b>Backtracking</b> = depth-first search over partial solutions: extend the current state one choice at a time, and as soon as a constraint is violated, <b>undo the choice</b> and try the next one. For N-Queens the key insight is to place <i>exactly one queen per row</i> — that eliminates row conflicts by construction, so only columns and diagonals need checking.",
    "The <b>O(1) safety check</b>: keep three sets — used columns, used <code>r+c</code> anti-diagonals and used <code>r−c</code> main diagonals. Two cells share a diagonal exactly when their <code>r+c</code> (or <code>r−c</code>) values are equal, so a candidate square is safe iff none of its three keys are taken.",
    "<b>Pitfalls:</b> forgetting to remove the choice from all three sets when backtracking corrupts every later branch — always mirror each <i>do</i> with an <i>undo</i>. <b>When to use?</b> Whenever you must enumerate all valid configurations under constraints (Sudoku, permutations, combinations) and pruning invalid branches early keeps the exponential tree manageable.",
  ],
  code: {
    javascript: `
function solveNQueens(n) {
  const results = [];
  const queens = []; // queens[r] = column of the queen in row r
  const cols = new Set(), diag = new Set(), anti = new Set();

  const backtrack = (r) => {
    if (r === n) {
      results.push(queens.map((c) => ".".repeat(c) + "Q" + ".".repeat(n - c - 1)));
      return;
    }
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || diag.has(r - c) || anti.has(r + c)) continue;
      // Do the choice...
      queens.push(c);
      cols.add(c); diag.add(r - c); anti.add(r + c);
      backtrack(r + 1);
      // ...and undo it (backtrack).
      queens.pop();
      cols.delete(c); diag.delete(r - c); anti.delete(r + c);
    }
  };

  backtrack(0);
  return results;
}
`,
    csharp: `
private readonly IList<IList<string>> results = new List<IList<string>>();
private readonly List<int> queens = new();
private readonly HashSet<int> cols = new(), diag = new(), anti = new();

public IList<IList<string>> SolveNQueens(int n) {
    Backtrack(0, n);
    return results;
}

private void Backtrack(int r, int n) {
    if (r == n) {
        results.Add(queens
            .Select(c => new string('.', c) + "Q" + new string('.', n - c - 1))
            .ToList());
        return;
    }
    for (int c = 0; c < n; c++) {
        if (cols.Contains(c) || diag.Contains(r - c) || anti.Contains(r + c))
            continue;
        // Do the choice...
        queens.Add(c);
        cols.Add(c); diag.Add(r - c); anti.Add(r + c);
        Backtrack(r + 1, n);
        // ...and undo it (backtrack).
        queens.RemoveAt(queens.Count - 1);
        cols.Remove(c); diag.Remove(r - c); anti.Remove(r + c);
    }
}
`,
    go: `
func solveNQueens(n int) [][]string {
    var results [][]string
    queens := make([]int, 0, n) // queens[r] = column of the queen in row r
    cols := map[int]bool{}
    diag := map[int]bool{}
    anti := map[int]bool{}

    var backtrack func(r int)
    backtrack = func(r int) {
        if r == n {
            board := make([]string, n)
            for i, c := range queens {
                row := make([]byte, n)
                for j := range row {
                    row[j] = '.'
                }
                row[c] = 'Q'
                board[i] = string(row)
            }
            results = append(results, board)
            return
        }
        for c := 0; c < n; c++ {
            if cols[c] || diag[r-c] || anti[r+c] {
                continue
            }
            // Do the choice...
            queens = append(queens, c)
            cols[c], diag[r-c], anti[r+c] = true, true, true
            backtrack(r + 1)
            // ...and undo it (backtrack).
            queens = queens[:len(queens)-1]
            delete(cols, c)
            delete(diag, r-c)
            delete(anti, r+c)
        }
    }

    backtrack(0)
    return results
}
`,
  },
  leetcode: [
    {
      num: 51,
      title: "N-Queens",
      diff: "hard",
      url: "https://leetcode.com/problems/n-queens/",
    },
    {
      num: 52,
      title: "N-Queens II",
      diff: "hard",
      url: "https://leetcode.com/problems/n-queens-ii/",
    },
    {
      num: 37,
      title: "Sudoku Solver",
      diff: "hard",
      url: "https://leetcode.com/problems/sudoku-solver/",
    },
    {
      num: 46,
      title: "Permutations",
      diff: "medium",
      url: "https://leetcode.com/problems/permutations/",
    },
  ],
  generateSteps,
};
