const N = 8;

function generateSteps() {
  const steps = [];
  const dp = new Array(N + 1).fill(null);

  steps.push({
    values: [...dp],
    aux: [{ label: "n", value: N }],
    message: `How many ways are there to climb ${N} stairs taking steps of 1 or 2?`,
  });

  dp[0] = 1;
  steps.push({
    values: [...dp],
    pointers: { i: 0 },
    states: { 0: "current" },
    aux: [{ label: "formula", value: "dp[0] = 1 (base case)" }],
    message:
      "Base case: dp[0] = 1 — there is exactly 1 way to stand on the ground floor.",
  });

  dp[1] = 1;
  steps.push({
    values: [...dp],
    pointers: { i: 1 },
    states: { 1: "current" },
    aux: [{ label: "formula", value: "dp[1] = 1 (base case)" }],
    message:
      "Base case: dp[1] = 1 — stair 1 can only be reached with a single step of 1.",
  });

  for (let i = 2; i <= N; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
    steps.push({
      values: [...dp],
      pointers: { i },
      states: { [i]: "current", [i - 1]: "active", [i - 2]: "active" },
      aux: [
        {
          label: "formula",
          value: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]}`,
        },
      ],
      message: `Stair ${i} can be reached from stair ${i - 1} or ${i - 2}: dp[${i}] = ${dp[i]}.`,
    });
  }

  steps.push({
    values: [...dp],
    states: { [N]: "found" },
    aux: [{ label: "result", value: dp[N] }],
    message: `Done! There are ${dp[N]} ways to climb ${N} stairs.`,
  });

  return steps;
}

export default {
  id: "climbing-stairs",
  category: "Dynamic Programming",
  title: "DP basics — Climbing Stairs",
  subtitle: "Climbing Stairs – the first dynamic programming problem",
  badges: ["Tabulation", "Fibonacci pattern"],
  time: "O(n)",
  space: "O(n) → O(1)",
  complexity: [
    { operation: "Naive recursion", time: "O(2ⁿ)", space: "O(n) call stack" },
    { operation: "Memoisation", time: "O(n)", space: "O(n)" },
    { operation: "Tabulation (space-optimized)", time: "O(n)", space: "O(1)" },
  ],
  patterns: ["Memoisation", "1D DP", "Space Optimisation"],
  viz: "array",
  description: [
    "The essence of <b>dynamic programming</b> is recognising <b>overlapping subproblems</b>: the number of ways to reach stair <code>n</code> comes from the solutions for stairs <code>n−1</code> and <code>n−2</code>. Naive recursion would recompute the same subproblems an exponential number of times.",
    "Two remedies exist: <b>memoization</b> (top-down: recursion + cache) and <b>tabulation</b> (bottom-up: filling the DP table from the ground up). The visualization shows tabulation: <code>dp[i] = dp[i-1] + dp[i-2]</code>.",
    "Does the formula look familiar? This is exactly the <b>Fibonacci sequence</b> — Climbing Stairs is Fibonacci in disguise. Since only the last two values are needed, the table can be replaced with two variables: <b>O(1)</b> space.",
  ],
  code: {
    javascript: `
function climbStairs(n) {
  // dp[i] = number of ways to reach stair i
  const dp = new Array(n + 1).fill(0);
  dp[0] = 1; // base case: ground floor
  dp[1] = 1; // base case: first stair

  for (let i = 2; i <= n; i++) {
    // Stair i can be reached from stair (i-1) or (i-2).
    dp[i] = dp[i - 1] + dp[i - 2];
  }
  return dp[n];
}

// O(1) space variant: only the last two values are needed.
function climbStairsO1(n) {
  let prev = 1, curr = 1;
  for (let i = 2; i <= n; i++) {
    [prev, curr] = [curr, prev + curr];
  }
  return curr;
}
`,
    csharp: `
public int ClimbStairs(int n) {
    if (n <= 1) return 1;

    // dp[i] = number of ways to reach stair i
    var dp = new int[n + 1];
    dp[0] = 1; // base case: ground floor
    dp[1] = 1; // base case: first stair

    for (int i = 2; i <= n; i++) {
        // Stair i can be reached from stair (i-1) or (i-2).
        dp[i] = dp[i - 1] + dp[i - 2];
    }
    return dp[n];
}
`,
    go: `
func climbStairs(n int) int {
    if n <= 1 {
        return 1
    }

    // dp[i] = number of ways to reach stair i
    dp := make([]int, n+1)
    dp[0] = 1 // base case: ground floor
    dp[1] = 1 // base case: first stair

    for i := 2; i <= n; i++ {
        // Stair i can be reached from stair (i-1) or (i-2).
        dp[i] = dp[i-1] + dp[i-2]
    }
    return dp[n]
}
`,
  },
  leetcode: [
    {
      num: 70,
      title: "Climbing Stairs",
      diff: "easy",
      url: "https://leetcode.com/problems/climbing-stairs/",
    },
    {
      num: 509,
      title: "Fibonacci Number",
      diff: "easy",
      url: "https://leetcode.com/problems/fibonacci-number/",
    },
    {
      num: 746,
      title: "Min Cost Climbing Stairs",
      diff: "easy",
      url: "https://leetcode.com/problems/min-cost-climbing-stairs/",
    },
    {
      num: 1137,
      title: "N-th Tribonacci Number",
      diff: "easy",
      url: "https://leetcode.com/problems/n-th-tribonacci-number/",
    },
    {
      num: 91,
      title: "Decode Ways",
      diff: "medium",
      url: "https://leetcode.com/problems/decode-ways/",
    },
    {
      num: 62,
      title: "Unique Paths",
      diff: "medium",
      url: "https://leetcode.com/problems/unique-paths/",
    },
  ],
  generateSteps,
};
