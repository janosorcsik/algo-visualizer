import type { MatrixStep, Topic } from "../../types";
import type { MatrixState } from "../../components/visualizers/states";
import { get } from "../../lib/get";
const N = 4;

function generateSteps(): MatrixStep[] {
  const steps: MatrixStep[] = [];
  const queens: number[] = []; // queens[r] = column of the queen placed in row r
  const cols = new Set<number>(); // used columns
  const diag = new Set<number>(); // used r − c diagonals
  const anti = new Set<number>(); // used r + c anti-diagonals

  const buildGrid = () =>
    Array.from({ length: N }, (_row, r) =>
      Array.from({ length: N }, (_, c) => (queens[r] === c ? "♛" : "·")),
    );

  const queenState = (extra: Record<string, MatrixState> = {}) => {
    const st: Record<string, MatrixState> = {};
    queens.forEach((c, r) => {
      st[`${r},${c}`] = "path";
    });
    return { ...st, ...extra };
  };

  const num = (x: number) => String(x).replace("-", "−");
  const fmtSet = (set: Set<number>) =>
    set.size > 0 ? `{${[...set].map(num).join(", ")}}` : "–";

  const snap = (message: string, extra: Record<string, MatrixState> = {}) => {
    steps.push({
      grid: buildGrid(),
      cellState: queenState(extra),
      aux: [
        { label: "queens placed", value: `${queens.length}/${N}` },
        { label: "cols", value: fmtSet(cols) },
        { label: "r−c", value: fmtSet(diag) },
        { label: "r+c", value: fmtSet(anti) },
      ],
      message,
    });
  };

  // Same three lookups as the code. Returns [row, col, reason] of the queen
  // that owns the taken key, or null if (r, c) is safe.
  const findConflict = (
    r: number,
    c: number,
  ): [row: number, col: number, reason: string] | null => {
    if (cols.has(c)) {
      return [queens.indexOf(c), c, `column ${c} is taken`];
    }
    if (diag.has(r - c)) {
      const pr = queens.findIndex((pc, row) => row - pc === r - c);
      return [pr, get(queens, pr), `diagonal r−c = ${num(r - c)} is taken`];
    }
    if (anti.has(r + c)) {
      const pr = queens.findIndex((pc, row) => row + pc === r + c);
      return [pr, get(queens, pr), `anti-diagonal r+c = ${r + c} is taken`];
    }
    return null;
  };

  snap(
    `${N}-Queens: place one queen per row so that no two queens share a column or a diagonal. Three sets (used columns, r−c and r+c diagonals) answer "is this square safe?" in O(1). The animation stops at the first solution.`,
  );

  const solve = (r: number): boolean => {
    if (r === N) return true; // all rows filled — solution found

    for (let c = 0; c < N; c++) {
      const conflict = findConflict(r, c);
      if (conflict) {
        const [ar, ac, reason] = conflict;
        snap(
          `Row ${r}, column ${c}: ${reason} by the queen at (${ar}, ${ac}). Skip.`,
          { [`${r},${c}`]: "bad", [`${ar},${ac}`]: "frontier" },
        );
        continue;
      }

      queens.push(c);
      cols.add(c);
      diag.add(r - c);
      anti.add(r + c);
      snap(
        r === N - 1
          ? `Row ${r}, column ${c} is safe. Place the last queen: all ${N} rows are filled.`
          : `Row ${r}, column ${c} is safe. Place a queen, add its three keys to the sets and move to row ${r + 1}.`,
        {
          [`${r},${c}`]: "current",
        },
      );

      if (solve(r + 1)) return true;

      queens.pop();
      cols.delete(c);
      diag.delete(r - c);
      anti.delete(r + c);
      snap(
        `Dead end: with a queen at (${r}, ${c}), no column of row ${r + 1} leads to a solution. Backtrack: remove the queen and its three keys, then keep trying.`,
        { [`${r},${c}`]: "bad" },
      );
    }
    return false; // no column works in this row — caller must backtrack
  };

  solve(0);

  const doneState: Record<string, MatrixState> = {};
  queens.forEach((c, r) => {
    doneState[`${r},${c}`] = "done";
  });
  steps.push({
    grid: buildGrid(),
    cellState: doneState,
    aux: [{ label: "solution", value: `columns [${queens.join(", ")}]` }],
    message: `First solution found! Queens at columns [${queens.join(", ")}], and no two attack each other. The code samples keep backtracking from here to collect every solution.`,
  });

  return steps;
}

export default {
  id: "n-queens",
  category: "Backtracking",
  title: "N-Queens",
  subtitle:
    "The classic backtracking benchmark: place N queens on an N×N board so that no two attack each other.",
  complexity: [
    { operation: "Backtracking search", time: "O(N!)", space: "O(N)" },
    { operation: "Safety check (sets)", time: "O(1)", space: "O(N)" },
    { operation: "Safety check (rescan)", time: "O(N)", space: "O(1)" },
  ],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "<b>Backtracking</b> = depth-first search over partial solutions: extend the current state one choice at a time, and as soon as a constraint is violated, un-choose it and try the next one. For N-Queens, place <i>exactly one queen per row</i>. That eliminates row conflicts by construction, so only columns and diagonals need checking.",
    "The <b>O(1) safety check</b>: keep three sets: used columns, used <code>r+c</code> anti-diagonals and used <code>r−c</code> main diagonals. Two cells share a diagonal exactly when their <code>r+c</code> (or <code>r−c</code>) values are equal, so a candidate square is safe iff none of its three keys are taken. The animation shows these three sets and stops at the first solution; the code samples keep backtracking and collect all of them.",
    "<b>Pitfalls:</b> forgetting to remove the choice from all three sets when backtracking corrupts every later branch, so always mirror each <i>choose</i> with an <i>un-choose</i>. When to use? Whenever you must enumerate all valid configurations under constraints (Sudoku, permutations, combinations) and pruning invalid branches early keeps the exponential tree manageable.",
  ],
  code: {
    javascript: `
function solveNQueens(n) {
  const result = [];
  const queens = []; // queens[r] = column of the queen in row r
  const cols = new Set(), diag = new Set(), anti = new Set();

  const backtrack = (r) => {
    if (r === n) {
      result.push(queens.map((c) => ".".repeat(c) + "Q" + ".".repeat(n - c - 1)));
      return;
    }
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || diag.has(r - c) || anti.has(r + c)) continue;
      // Choose...
      queens.push(c);
      cols.add(c); diag.add(r - c); anti.add(r + c);
      backtrack(r + 1);
      // ...and un-choose (backtrack).
      queens.pop();
      cols.delete(c); diag.delete(r - c); anti.delete(r + c);
    }
  };

  backtrack(0);
  return result;
}
`,
    csharp: `
public IList<IList<string>> SolveNQueens(int n) {
    var result = new List<IList<string>>();
    var queens = new List<int>(); // queens[r] = column of the queen in row r
    var cols = new HashSet<int>();
    var diag = new HashSet<int>();
    var anti = new HashSet<int>();

    void Backtrack(int r) {
        if (r == n) {
            result.Add(queens
                .Select(c => new string('.', c) + "Q" + new string('.', n - c - 1))
                .ToList());
            return;
        }
        for (int c = 0; c < n; c++) {
            if (cols.Contains(c) || diag.Contains(r - c) || anti.Contains(r + c))
                continue;
            // Choose...
            queens.Add(c);
            cols.Add(c); diag.Add(r - c); anti.Add(r + c);
            Backtrack(r + 1);
            // ...and un-choose (backtrack).
            queens.RemoveAt(queens.Count - 1);
            cols.Remove(c); diag.Remove(r - c); anti.Remove(r + c);
        }
    }

    Backtrack(0);
    return result;
}
`,
    go: `
func solveNQueens(n int) [][]string {
    var result [][]string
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
            result = append(result, board)
            return
        }
        for c := 0; c < n; c++ {
            if cols[c] || diag[r-c] || anti[r+c] {
                continue
            }
            // Choose...
            queens = append(queens, c)
            cols[c], diag[r-c], anti[r+c] = true, true, true
            backtrack(r + 1)
            // ...and un-choose (backtrack).
            queens = queens[:len(queens)-1]
            delete(cols, c)
            delete(diag, r-c)
            delete(anti, r+c)
        }
    }

    backtrack(0)
    return result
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
} satisfies Topic;
