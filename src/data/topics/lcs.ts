import type { MatrixState } from "../../components/visualizers/states";
import type { MatrixStep, Topic } from "../../types";
import { get } from "../../lib/get";
const S1 = "ABCB"; // rows
const S2 = "BDCAB"; // columns

function generateSteps(): MatrixStep[] {
  const steps: MatrixStep[] = [];
  const m = S1.length;
  const n = S2.length;
  const dp = Array.from({ length: m + 1 }, () =>
    new Array<number | null>(n + 1).fill(null),
  );
  const cell = (i: number, j: number) => get(get(dp, i), j);

  // Display grid: row 0 / col 0 hold the string characters as headers,
  // dp[i][j] is shown at display cell (i+1, j+1).
  const buildGrid = () => {
    const g = Array.from({ length: m + 2 }, () =>
      new Array<string | number>(n + 2).fill(""),
    );
    for (let j = 1; j <= n; j++) get(g, 0)[j + 1] = get(S2, j - 1);
    for (let i = 1; i <= m; i++) get(g, i + 1)[0] = get(S1, i - 1);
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
    aux: [{ label: "strings", value: `"${S1}" vs "${S2}"` }],
    message: `LCS of "${S1}" and "${S2}": dp[i][j] = length of the LCS of the first i characters of s1 and the first j characters of s2.`,
  });

  // Base cases: an empty prefix shares nothing with anything.
  for (let j = 0; j <= n; j++) get(dp, 0)[j] = 0;
  for (let i = 0; i <= m; i++) get(dp, i)[0] = 0;
  const baseState: Record<string, MatrixState> = {};
  for (let j = 0; j <= n; j++) baseState[key(0, j)] = "visited";
  for (let i = 0; i <= m; i++) baseState[key(i, 0)] = "visited";
  steps.push({
    grid: buildGrid(),
    cellState: baseState,
    aux: [{ label: "base case", value: "dp[0][*] = dp[*][0] = 0" }],
    message:
      "Base cases: row 0 and column 0 are all 0. An empty prefix has no common subsequence with anything.",
  });

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const a = get(S1, i - 1);
      const b = get(S2, j - 1);
      if (a === b) {
        get(dp, i)[j] = cell(i - 1, j - 1)! + 1;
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
              value: `dp[${i}][${j}] = dp[${i - 1}][${j - 1}] + 1 = ${cell(i, j)}`,
            },
          ],
          message: `'${a}' == '${b}': match! Extend the diagonal: dp[${i}][${j}] = ${cell(i - 1, j - 1)} + 1 = ${cell(i, j)}.`,
        });
      } else {
        get(dp, i)[j] = Math.max(cell(i - 1, j)!, cell(i, j - 1)!);
        steps.push({
          grid: buildGrid(),
          cellState: {
            [key(i, j)]: "current",
            [key(i - 1, j)]: "frontier",
            [key(i, j - 1)]: "frontier",
            [`${i + 1},0`]: "done",
            [`0,${j + 1}`]: "done",
          },
          aux: [
            {
              label: "formula",
              value: `dp[${i}][${j}] = max(${cell(i - 1, j)}, ${cell(i, j - 1)}) = ${cell(i, j)}`,
            },
          ],
          message: `'${a}' ≠ '${b}': skip one character and take max(top ${cell(i - 1, j)}, left ${cell(i, j - 1)}) = ${cell(i, j)}.`,
        });
      }
    }
  }

  // Trace back from the bottom-right corner to reconstruct the LCS.
  const pathState: Record<string, MatrixState> = {};
  steps.push({
    grid: buildGrid(),
    cellState: { [key(m, n)]: "current" },
    aux: [{ label: "length", value: cell(m, n)! }],
    message: `The table is full: dp[${m}][${n}] = ${cell(m, n)}. Trace back from the corner to reconstruct the actual subsequence.`,
  });

  let i = m;
  let j = n;
  const lcs: string[] = [];
  while (i > 0 && j > 0) {
    const here = key(i, j);
    const a = get(S1, i - 1);
    const b = get(S2, j - 1);
    let message: string;
    if (a === b) {
      lcs.unshift(a);
      pathState[here] = "path";
      message = `(${i},${j}): '${a}' matched here, so it is part of the LCS. Move diagonally up-left.`;
      i--;
      j--;
    } else if (cell(i - 1, j)! >= cell(i, j - 1)!) {
      pathState[here] = "visited";
      message = `(${i},${j}): '${a}' ≠ '${b}', and top ${cell(i - 1, j)} ≥ left ${cell(i, j - 1)}. Move up.`;
      i--;
    } else {
      pathState[here] = "visited";
      message = `(${i},${j}): '${a}' ≠ '${b}', and left ${cell(i, j - 1)} > top ${cell(i - 1, j)}. Move left.`;
      j--;
    }
    steps.push({
      grid: buildGrid(),
      cellState: { ...pathState, [here]: "current" },
      aux: [{ label: "LCS so far", value: lcs.join("") || "–" }],
      message,
    });
  }

  steps.push({
    grid: buildGrid(),
    cellState: { ...pathState, [key(m, n)]: "done" },
    aux: [
      { label: "LCS", value: `"${lcs.join("")}"` },
      { label: "length", value: cell(m, n)! },
    ],
    message: `Done! LCS("${S1}", "${S2}") = "${lcs.join("")}" with length ${cell(m, n)}.`,
  });

  return steps;
}

export default {
  id: "lcs",
  category: "Dynamic Programming",
  title: "Longest Common Subsequence",
  subtitle:
    "What is the longest sequence of characters that appears (in order, not necessarily contiguously) in both strings?",
  complexity: [
    { operation: "2D tabulation", time: "O(m·n)", space: "O(m·n)" },
    {
      operation: "Two-row optimization",
      time: "O(m·n)",
      space: "O(min(m, n))",
    },
    { operation: "Reconstructing the LCS", time: "O(m + n)", space: "O(m·n)" },
  ],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "<b>LCS</b> is the prototype of all <i>two-string DP</i> problems: <code>dp[i][j]</code> = length of the LCS of the first <code>i</code> characters of <code>s1</code> and the first <code>j</code> characters of <code>s2</code>. If the last characters match, they extend the LCS: <code>dp[i][j] = dp[i-1][j-1] + 1</code>. Otherwise one of them must be skipped: <code>dp[i][j] = max(dp[i-1][j], dp[i][j-1])</code>.",
    "<b>When to use?</b> Whenever a problem compares two sequences and asks for a longest shared structure, minimum deletions to make them equal (LC 583), or a shortest supersequence (LC 1092). All of these reduce to LCS. The answer to LC 583 is <code>m + n − 2·LCS</code>, a one-line corollary.",
    "<b>Pitfalls:</b> the table has <code>(m+1)×(n+1)</code> entries because of the empty-prefix row/column. Off-by-one errors between string index <code>i-1</code> and table index <code>i</code> are the classic bug. Also, a <i>subsequence</i> keeps relative order but need not be contiguous. Do not confuse it with a substring (which has a different recurrence).",
  ],
  code: {
    javascript: `
function longestCommonSubsequence(s1, s2) {
  const m = s1.length, n = s2.length;
  // dp[i][j] = LCS length of s1[0..i) and s2[0..j)
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s1[i - 1] === s2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1; // match: extend the diagonal
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); // skip one character
      }
    }
  }
  return dp[m][n];
}

// O(min(m, n)) space: only the previous row is ever read.
function lcsTwoRows(s1, s2) {
  if (s2.length > s1.length) [s1, s2] = [s2, s1]; // shorter string indexes the row
  const n = s2.length;
  let prev = new Array(n + 1).fill(0);
  for (const ch of s1) {
    const cur = new Array(n + 1).fill(0);
    for (let j = 1; j <= n; j++) {
      cur[j] = ch === s2[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    prev = cur;
  }
  return prev[n];
}
`,
    csharp: `
public int LongestCommonSubsequence(string s1, string s2) {
    int m = s1.Length, n = s2.Length;
    // dp[i, j] = LCS length of s1[0..i) and s2[0..j)
    var dp = new int[m + 1, n + 1];

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s1[i - 1] == s2[j - 1]) {
                dp[i, j] = dp[i - 1, j - 1] + 1; // match: extend the diagonal
            } else {
                dp[i, j] = Math.Max(dp[i - 1, j], dp[i, j - 1]); // skip one character
            }
        }
    }
    return dp[m, n];
}

// O(min(m, n)) space: only the previous row is ever read.
public int LcsTwoRows(string s1, string s2) {
    if (s2.Length > s1.Length) (s1, s2) = (s2, s1); // shorter string indexes the row
    int n = s2.Length;
    var prev = new int[n + 1];
    foreach (char ch in s1) {
        var cur = new int[n + 1];
        for (int j = 1; j <= n; j++) {
            cur[j] = ch == s2[j - 1] ? prev[j - 1] + 1 : Math.Max(prev[j], cur[j - 1]);
        }
        prev = cur;
    }
    return prev[n];
}
`,
    go: `
func longestCommonSubsequence(s1, s2 string) int {
    m, n := len(s1), len(s2)
    // dp[i][j] = LCS length of s1[0..i) and s2[0..j)
    dp := make([][]int, m+1)
    for i := range dp {
        dp[i] = make([]int, n+1)
    }

    for i := 1; i <= m; i++ {
        for j := 1; j <= n; j++ {
            if s1[i-1] == s2[j-1] {
                dp[i][j] = dp[i-1][j-1] + 1 // match: extend the diagonal
            } else {
                dp[i][j] = max(dp[i-1][j], dp[i][j-1]) // skip one character
            }
        }
    }
    return dp[m][n]
}

// O(min(m, n)) space: only the previous row is ever read.
func lcsTwoRows(s1, s2 string) int {
    if len(s2) > len(s1) {
        s1, s2 = s2, s1 // shorter string indexes the row
    }
    m, n := len(s1), len(s2)
    prev := make([]int, n+1)
    cur := make([]int, n+1)

    for i := 1; i <= m; i++ {
        for j := 1; j <= n; j++ {
            if s1[i-1] == s2[j-1] {
                cur[j] = prev[j-1] + 1 // match: extend the diagonal
            } else {
                cur[j] = max(prev[j], cur[j-1]) // skip one character
            }
        }
        prev, cur = cur, prev
        for j := range cur {
            cur[j] = 0
        }
    }
    return prev[n]
}
`,
  },
  leetcode: [
    {
      num: 1143,
      title: "Longest Common Subsequence",
      diff: "medium",
      url: "https://leetcode.com/problems/longest-common-subsequence/",
    },
    {
      num: 583,
      title: "Delete Operation for Two Strings",
      diff: "medium",
      url: "https://leetcode.com/problems/delete-operation-for-two-strings/",
    },
    {
      num: 712,
      title: "Minimum ASCII Delete Sum for Two Strings",
      diff: "medium",
      url: "https://leetcode.com/problems/minimum-ascii-delete-sum-for-two-strings/",
    },
    {
      num: 1092,
      title: "Shortest Common Supersequence",
      diff: "hard",
      url: "https://leetcode.com/problems/shortest-common-supersequence/",
    },
  ],
  generateSteps,
} satisfies Topic;
