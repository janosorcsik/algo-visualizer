const S = "BABAD";

function generateSteps() {
  const steps = [];
  const n = S.length;
  // dp[i][j] = is s[i..j] a palindrome? Only the upper triangle (i <= j) is used.
  const dp = Array.from({ length: n }, () => new Array(n).fill(null));

  // Display grid with header row (top: S chars) and header column (left: S chars).
  const buildGrid = () => {
    const g = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(null));
    for (let j = 0; j < n; j++) g[0][j + 1] = S[j];
    for (let i = 0; i < n; i++) g[i + 1][0] = S[i];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dp[i][j] !== null) g[i + 1][j + 1] = dp[i][j] ? "✓" : "✗";
      }
    }
    return g;
  };
  const key = (i, j) => `${i + 1},${j + 1}`;

  let best = [0, 0];

  steps.push({
    grid: buildGrid(),
    aux: [{ label: "string", value: `"${S}"` }],
    message:
      "dp[i][j] answers: is the substring s[i..j] a palindrome? Rows are start indices, columns are end indices — only the upper triangle matters (i ≤ j).",
  });

  // Length 1: every single character is a palindrome — one step.
  const diagStates = {};
  for (let i = 0; i < n; i++) {
    dp[i][i] = true;
    diagStates[key(i, i)] = "visited";
  }
  steps.push({
    grid: buildGrid(),
    cellState: { ...diagStates },
    aux: [{ label: "formula", value: "dp[i][i] = true" }],
    message:
      "Base case: every 1-character substring is a palindrome — the diagonal fills with ✓.",
  });

  // Length 2 and up.
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      const sub = S.slice(i, j + 1);
      const ends = S[i] === S[j];
      const inner = len <= 2 ? true : dp[i + 1][j - 1];
      dp[i][j] = ends && inner;
      if (dp[i][j] && len > best[1] - best[0] + 1) best = [i, j];

      const cellState = {
        [key(i, j)]: "current",
        [`${i + 1},0`]: "done",
        [`0,${j + 1}`]: "done",
      };
      // For length ≥ 3 the answer also depends on the inner substring's cell.
      if (len > 2) cellState[key(i + 1, j - 1)] = "frontier";

      let why;
      if (!ends) why = `ends differ ('${S[i]}' ≠ '${S[j]}') → ✗`;
      else if (len === 2) why = `both ends are '${S[i]}' → ✓`;
      else
        why = `ends match ('${S[i]}') and the inner "${S.slice(i + 1, j)}" is ${inner ? "a palindrome → ✓" : "not a palindrome → ✗"}`;

      steps.push({
        grid: buildGrid(),
        cellState,
        aux: [
          { label: "substring", value: `"${sub}"` },
          { label: "length", value: len },
        ],
        message: `s[${i}..${j}] = "${sub}": ${why}.`,
      });
    }
  }

  const [bi, bj] = best;
  const finalStates = { [key(bi, bj)]: "path" };
  for (let k = bi; k <= bj; k++) {
    finalStates[`0,${k + 1}`] = "done";
    finalStates[`${k + 1},0`] = "done";
  }
  steps.push({
    grid: buildGrid(),
    cellState: finalStates,
    aux: [
      { label: "longest palindrome", value: `"${S.slice(bi, bj + 1)}"` },
      { label: "range", value: `[${bi}, ${bj}]` },
    ],
    message: `Done! The longest palindromic substring is "${S.slice(bi, bj + 1)}" (s[${bi}..${bj}], length ${bj - bi + 1}). ("ABA" ties — we keep the first one found.)`,
  });

  return steps;
}

export default {
  id: "longest-palindrome",
  category: "Dynamic Programming",
  title: "Longest Palindromic Substring",
  subtitle:
    "Interval DP — a substring is a palindrome if its ends match and its inside is one",
  badges: ["Interval DP", "Upper triangle"],
  time: "O(n²)",
  space: "O(n²)",
  complexity: [
    { operation: "DP table", time: "O(n²)", space: "O(n²)" },
    { operation: "Expand around center", time: "O(n²)", space: "O(1)" },
    { operation: "Manacher's algorithm", time: "O(n)", space: "O(n)" },
  ],
  patterns: ["Interval DP", "Palindromes", "Two-pointer expansion"],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "<b>Interval DP over one string:</b> <code>dp[i][j]</code> is true when the substring <code>s[i..j]</code> is a palindrome. Since <code>i ≤ j</code>, only the <b>upper triangle</b> of the table is used.",
    "The recurrence peels the palindrome like an onion: <code>s[i..j]</code> is a palindrome iff its two ends match (<code>s[i] == s[j]</code>) <b>and</b> the inside <code>s[i+1..j-1]</code> is a palindrome. That inner cell sits one step <i>down-left</i> diagonally — so we fill the table by increasing substring <b>length</b>, never by rows.",
    "Base cases: every 1-character substring is a palindrome (the ✓ diagonal), and a 2-character one is a palindrome iff the two characters are equal.",
    "The DP table costs <code>O(n²)</code> time and space. The <b>expand-around-center</b> trick achieves the same time with O(1) space, and <b>Manacher's algorithm</b> gets it down to O(n) — but the table version generalizes best (e.g. counting palindromic substrings, palindrome partitioning).",
  ],
  code: {
    javascript: `
function longestPalindrome(s) {
  const n = s.length;
  const dp = Array.from({ length: n }, () => new Array(n).fill(false));
  let start = 0, maxLen = 1;

  // Length 1: every character is a palindrome.
  for (let i = 0; i < n; i++) dp[i][i] = true;

  // Fill by increasing substring length.
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      // Ends must match; for len > 2 the inside must be a palindrome too.
      if (s[i] === s[j] && (len <= 2 || dp[i + 1][j - 1])) {
        dp[i][j] = true;
        if (len > maxLen) {
          start = i;
          maxLen = len;
        }
      }
    }
  }
  return s.slice(start, start + maxLen);
}

longestPalindrome("BABAD"); // "BAB"
`,
    csharp: `
public string LongestPalindrome(string s) {
    int n = s.Length;
    var dp = new bool[n, n];
    int start = 0, maxLen = 1;

    // Length 1: every character is a palindrome.
    for (int i = 0; i < n; i++) dp[i, i] = true;

    // Fill by increasing substring length.
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            // Ends must match; for len > 2 the inside must be a palindrome too.
            if (s[i] == s[j] && (len <= 2 || dp[i + 1, j - 1])) {
                dp[i, j] = true;
                if (len > maxLen) {
                    start = i;
                    maxLen = len;
                }
            }
        }
    }
    return s.Substring(start, maxLen);
}
`,
    go: `
package main

import "fmt"

func longestPalindrome(s string) string {
	n := len(s)
	dp := make([][]bool, n)
	for i := range dp {
		dp[i] = make([]bool, n)
		dp[i][i] = true // length 1: every character is a palindrome
	}
	start, maxLen := 0, 1

	// Fill by increasing substring length.
	for length := 2; length <= n; length++ {
		for i := 0; i+length-1 < n; i++ {
			j := i + length - 1
			// Ends must match; for length > 2 the inside must be a palindrome too.
			if s[i] == s[j] && (length <= 2 || dp[i+1][j-1]) {
				dp[i][j] = true
				if length > maxLen {
					start, maxLen = i, length
				}
			}
		}
	}
	return s[start : start+maxLen]
}

func main() {
	fmt.Println(longestPalindrome("BABAD")) // "BAB"
}
`,
  },
  leetcode: [
    {
      num: 5,
      title: "Longest Palindromic Substring",
      diff: "medium",
      url: "https://leetcode.com/problems/longest-palindromic-substring/",
    },
    {
      num: 647,
      title: "Palindromic Substrings",
      diff: "medium",
      url: "https://leetcode.com/problems/palindromic-substrings/",
    },
    {
      num: 516,
      title: "Longest Palindromic Subsequence",
      diff: "medium",
      url: "https://leetcode.com/problems/longest-palindromic-subsequence/",
    },
    {
      num: 132,
      title: "Palindrome Partitioning II",
      diff: "hard",
      url: "https://leetcode.com/problems/palindrome-partitioning-ii/",
    },
  ],
  generateSteps,
};
