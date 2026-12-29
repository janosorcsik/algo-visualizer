import type { MatrixState } from "../../components/visualizers/states";
import type { MatrixStep, Topic } from "../../types";
import { get } from "../../lib/get";
const SRC = "horse"; // rows: the word we transform
const DST = "ros"; // columns: the word we want to obtain

function generateSteps(): MatrixStep[] {
  const steps: MatrixStep[] = [];
  const m = SRC.length;
  const n = DST.length;
  const dp = Array.from({ length: m + 1 }, () =>
    new Array<number | null>(n + 1).fill(null),
  );
  const cell = (i: number, j: number) => get(get(dp, i), j);

  // Display grid: row 0 / col 0 hold the word characters as headers,
  // dp[i][j] is shown at display cell (i+1, j+1).
  const buildGrid = () => {
    const g = Array.from({ length: m + 2 }, () =>
      new Array<string | number>(n + 2).fill(""),
    );
    for (let j = 1; j <= n; j++) get(g, 0)[j + 1] = get(DST, j - 1);
    for (let i = 1; i <= m; i++) get(g, i + 1)[0] = get(SRC, i - 1);
    for (let i = 0; i <= m; i++) {
      for (let j = 0; j <= n; j++) {
        get(g, i + 1)[j + 1] = cell(i, j) ?? "";
      }
    }
    return g;
  };

  const key = (i: number, j: number) => `${i + 1},${j + 1}`; // dp coords → display coords

  steps.push({
    grid: buildGrid(),
    aux: [{ label: "goal", value: `"${SRC}" → "${DST}"` }],
    message: `Edit distance "${SRC}" → "${DST}": dp[i][j] = minimum operations to turn the first i characters of the source into the first j characters of the target.`,
  });

  // Base cases.
  for (let j = 0; j <= n; j++) get(dp, 0)[j] = j;
  const rowState: Record<string, MatrixState> = {};
  for (let j = 0; j <= n; j++) rowState[key(0, j)] = "visited";
  steps.push({
    grid: buildGrid(),
    cellState: rowState,
    aux: [{ label: "base case", value: "dp[0][j] = j" }],
    message: `Row 0: turning an empty string into the first j characters of "${DST}" takes exactly j inserts.`,
  });

  for (let i = 0; i <= m; i++) get(dp, i)[0] = i;
  const colState: Record<string, MatrixState> = {};
  for (let i = 0; i <= m; i++) colState[key(i, 0)] = "visited";
  steps.push({
    grid: buildGrid(),
    cellState: colState,
    aux: [{ label: "base case", value: "dp[i][0] = i" }],
    message: `Column 0: turning the first i characters of "${SRC}" into an empty string takes exactly i deletes.`,
  });

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const a = get(SRC, i - 1);
      const b = get(DST, j - 1);
      if (a === b) {
        get(dp, i)[j] = cell(i - 1, j - 1);
        steps.push({
          grid: buildGrid(),
          cellState: {
            [key(i, j)]: "current",
            [key(i - 1, j - 1)]: "frontier",
            [`${i + 1},0`]: "done",
            [`0,${j + 1}`]: "done",
          },
          aux: [
            {
              label: "formula",
              value: `dp[${i}][${j}] = dp[${i - 1}][${j - 1}] = ${cell(i, j)}`,
            },
          ],
          message: `'${a}' == '${b}': free copy! No operation needed: dp[${i}][${j}] = ${cell(i, j)} (diagonal).`,
        });
      } else {
        const replace = cell(i - 1, j - 1)!;
        const del = cell(i - 1, j)!;
        const ins = cell(i, j - 1)!;
        const best = Math.min(replace, del, ins);
        get(dp, i)[j] = 1 + best;
        const op =
          best === replace
            ? `replace '${a}' with '${b}'`
            : best === del
              ? `delete '${a}'`
              : `insert '${b}'`;
        steps.push({
          grid: buildGrid(),
          cellState: {
            [key(i, j)]: "current",
            [key(i - 1, j - 1)]: "frontier",
            [key(i - 1, j)]: "frontier",
            [key(i, j - 1)]: "frontier",
            [`${i + 1},0`]: "done",
            [`0,${j + 1}`]: "done",
          },
          aux: [
            {
              label: "formula",
              value: `dp[${i}][${j}] = 1 + min(${replace}, ${del}, ${ins}) = ${cell(i, j)}`,
            },
          ],
          message: `'${a}' ≠ '${b}' → 1 + min(replace ${replace}, delete ${del}, insert ${ins}) = ${cell(i, j)}. Cheapest: ${op}.`,
        });
      }
    }
  }

  // Trace back from the corner to list the edits behind the result.
  const ops: string[] = [];
  const pathState: Record<string, MatrixState> = {};
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    pathState[key(i, j)] = "path";
    if (i > 0 && j > 0 && SRC[i - 1] === DST[j - 1]) {
      i--;
      j--;
    } else if (i > 0 && j > 0 && cell(i, j) === cell(i - 1, j - 1)! + 1) {
      ops.unshift(`replace '${SRC[i - 1]}'→'${DST[j - 1]}'`);
      i--;
      j--;
    } else if (i > 0 && cell(i, j) === cell(i - 1, j)! + 1) {
      ops.unshift(`delete '${SRC[i - 1]}'`);
      i--;
    } else {
      ops.unshift(`insert '${DST[j - 1]}'`);
      j--;
    }
  }

  steps.push({
    grid: buildGrid(),
    cellState: { ...pathState, [key(0, 0)]: "path", [key(m, n)]: "done" },
    aux: [{ label: "result", value: cell(m, n)! }],
    message: `Done! "${SRC}" → "${DST}" needs ${cell(m, n)} operations (${ops.join(", ")}). The highlighted cells trace them back from the corner.`,
  });

  return steps;
}

export default {
  id: "edit-distance",
  category: "Dynamic Programming",
  title: "Edit Distance (Levenshtein)",
  subtitle:
    "What is the minimum number of insert / delete / replace operations to turn one word into another?",
  complexity: [
    { operation: "2D tabulation", time: "O(m·n)", space: "O(m·n)" },
    { operation: "Two-row optimization", time: "O(m·n)", space: "O(n)" },
    {
      operation: "Reconstructing the edits",
      time: "O(m + n)",
      space: "O(m·n)",
    },
  ],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "<b>Levenshtein distance</b> extends the two-string DP idea with a three-way choice: <code>dp[i][j]</code> is the minimum number of edits to turn the first <code>i</code> characters of the source into the first <code>j</code> characters of the target. If the current characters match, they cost nothing: <code>dp[i][j] = dp[i-1][j-1]</code>. Otherwise pay 1 for the cheapest option: <code>1 + min(replace = dp[i-1][j-1], delete = dp[i-1][j], insert = dp[i][j-1])</code>.",
    "<b>When to use?</b> Any problem about transforming one sequence into another with unit-cost operations: spell checking, diff tools, fuzzy search, DNA alignment. Variants only change the cost function: LC 712 charges ASCII values instead of 1, and LC 161 asks whether the distance is exactly 1 (solvable in O(n) without a table).",
    "<b>Pitfalls:</b> the base cases matter. They are <code>dp[0][j] = j</code> (j inserts) and <code>dp[i][0] = i</code> (i deletes), not zeros like in LCS. Also remember which axis is which: <i>delete</i> consumes a source char (move up), and <i>insert</i> produces a target char (move left). Mixing them up gives a table that is silently transposed.",
  ],
  code: {
    javascript: `
function minDistance(src, dst) {
  const m = src.length, n = dst.length;
  // dp[i][j] = min edits to turn src[0..i) into dst[0..j)
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let j = 0; j <= n; j++) dp[0][j] = j; // j inserts
  for (let i = 0; i <= m; i++) dp[i][0] = i; // i deletes

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (src[i - 1] === dst[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1]; // free copy
      } else {
        dp[i][j] = 1 + Math.min(
          dp[i - 1][j - 1], // replace
          dp[i - 1][j],     // delete from src
          dp[i][j - 1],     // insert into src
        );
      }
    }
  }
  return dp[m][n];
}

// O(n) space: only the previous row is ever read.
function minDistanceTwoRows(src, dst) {
  const m = src.length, n = dst.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j); // j inserts
  for (let i = 1; i <= m; i++) {
    const cur = [i]; // i deletes
    for (let j = 1; j <= n; j++) {
      cur[j] = src[i - 1] === dst[j - 1]
        ? prev[j - 1] // free copy
        : 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]); // replace / delete / insert
    }
    prev = cur;
  }
  return prev[n];
}
`,
    csharp: `
public int MinDistance(string src, string dst) {
    int m = src.Length, n = dst.Length;
    // dp[i, j] = min edits to turn src[0..i) into dst[0..j)
    var dp = new int[m + 1, n + 1];
    for (int j = 0; j <= n; j++) dp[0, j] = j; // j inserts
    for (int i = 0; i <= m; i++) dp[i, 0] = i; // i deletes

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (src[i - 1] == dst[j - 1]) {
                dp[i, j] = dp[i - 1, j - 1]; // free copy
            } else {
                dp[i, j] = 1 + Math.Min(
                    dp[i - 1, j - 1],                  // replace
                    Math.Min(dp[i - 1, j], dp[i, j - 1]) // delete / insert
                );
            }
        }
    }
    return dp[m, n];
}

// O(n) space: only the previous row is ever read.
public int MinDistanceTwoRows(string src, string dst) {
    int m = src.Length, n = dst.Length;
    var prev = new int[n + 1];
    for (int j = 0; j <= n; j++) prev[j] = j; // j inserts
    for (int i = 1; i <= m; i++) {
        var cur = new int[n + 1];
        cur[0] = i; // i deletes
        for (int j = 1; j <= n; j++) {
            cur[j] = src[i - 1] == dst[j - 1]
                ? prev[j - 1] // free copy
                : 1 + Math.Min(prev[j - 1], Math.Min(prev[j], cur[j - 1])); // replace / delete / insert
        }
        prev = cur;
    }
    return prev[n];
}
`,
    go: `
func minDistance(src, dst string) int {
    m, n := len(src), len(dst)
    // dp[i][j] = min edits to turn src[0..i) into dst[0..j)
    dp := make([][]int, m+1)
    for i := range dp {
        dp[i] = make([]int, n+1)
        dp[i][0] = i // i deletes
    }
    for j := 0; j <= n; j++ {
        dp[0][j] = j // j inserts
    }

    for i := 1; i <= m; i++ {
        for j := 1; j <= n; j++ {
            if src[i-1] == dst[j-1] {
                dp[i][j] = dp[i-1][j-1] // free copy
            } else {
                // replace = dp[i-1][j-1], delete = dp[i-1][j], insert = dp[i][j-1]
                dp[i][j] = 1 + min(dp[i-1][j-1], dp[i-1][j], dp[i][j-1])
            }
        }
    }
    return dp[m][n]
}

// O(n) space: only the previous row is ever read.
func minDistanceTwoRows(src, dst string) int {
    m, n := len(src), len(dst)
    prev := make([]int, n+1)
    cur := make([]int, n+1)
    for j := 0; j <= n; j++ {
        prev[j] = j // j inserts to build dst[0..j) from ""
    }

    for i := 1; i <= m; i++ {
        cur[0] = i // i deletes to reach ""
        for j := 1; j <= n; j++ {
            if src[i-1] == dst[j-1] {
                cur[j] = prev[j-1] // free copy
            } else {
                // replace = prev[j-1], delete = prev[j], insert = cur[j-1]
                cur[j] = 1 + min(prev[j-1], min(prev[j], cur[j-1]))
            }
        }
        prev, cur = cur, prev
    }
    return prev[n]
}
`,
  },
  leetcode: [
    {
      num: 72,
      title: "Edit Distance",
      diff: "medium",
      url: "https://leetcode.com/problems/edit-distance/",
    },
    {
      num: 161,
      title: "One Edit Distance (premium)",
      diff: "medium",
      url: "https://leetcode.com/problems/one-edit-distance/",
    },
    {
      num: 44,
      title: "Wildcard Matching",
      diff: "hard",
      url: "https://leetcode.com/problems/wildcard-matching/",
    },
    {
      num: 10,
      title: "Regular Expression Matching",
      diff: "hard",
      url: "https://leetcode.com/problems/regular-expression-matching/",
    },
  ],
  generateSteps,
} satisfies Topic;
