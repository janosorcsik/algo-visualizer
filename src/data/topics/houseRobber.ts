import type { ArrayStep, Topic } from "../../types";
import { get } from "../../lib/get";
const HOUSES = [2, 7, 9, 3, 1, 8];

function generateSteps(): ArrayStep[] {
  const steps: ArrayStep[] = [];
  const n = HOUSES.length;
  const dp = new Array<number | null>(n).fill(null);
  const housesLabel = { label: "houses", value: `[${HOUSES.join(",")}]` };

  steps.push({
    values: [...dp],
    aux: [housesLabel],
    message: "Goal: maximize loot so that no two adjacent houses are robbed.",
  });

  dp[0] = get(HOUSES, 0);
  steps.push({
    values: [...dp],
    pointers: { i: 0 },
    states: { 0: "current" },
    aux: [housesLabel, { label: "decision", value: `dp[0] = ${HOUSES[0]}` }],
    message: `Base case: with a single house we rob it → dp[0] = ${HOUSES[0]}.`,
  });

  dp[1] = Math.max(get(HOUSES, 0), get(HOUSES, 1));
  steps.push({
    values: [...dp],
    pointers: { i: 1 },
    states: {
      1: "current",
      0: get(HOUSES, 1) >= get(HOUSES, 0) ? "discarded" : "active",
    },
    aux: [
      housesLabel,
      {
        label: "decision",
        value: `dp[1] = max(${HOUSES[0]}, ${HOUSES[1]}) = ${dp[1]}`,
      },
    ],
    message: `With two houses, rob the more valuable one: dp[1] = ${dp[1]}.`,
  });

  for (let i = 2; i < n; i++) {
    const skip = dp[i - 1]!;
    const rob = dp[i - 2]! + get(HOUSES, i);

    steps.push({
      values: [...dp],
      pointers: { i },
      states: { [i]: "current", [i - 1]: "active", [i - 2]: "active" },
      aux: [
        housesLabel,
        {
          label: "decision",
          value: `max(dp[${i - 1}], dp[${i - 2}]+${HOUSES[i]}) = max(${skip}, ${dp[i - 2]}+${HOUSES[i]})`,
        },
      ],
      message: `House ${i} (value ${HOUSES[i]}): skip (${skip}) or rob (${rob})?`,
    });

    dp[i] = Math.max(skip, rob);
    const robbed = rob > skip;
    steps.push({
      values: [...dp],
      pointers: { i },
      states: robbed
        ? { [i]: "current", [i - 2]: "active", [i - 1]: "discarded" }
        : { [i]: "current", [i - 1]: "active", [i - 2]: "discarded" },
      aux: [
        housesLabel,
        { label: "decision", value: `max(${skip}, ${rob}) = ${dp[i]}` },
      ],
      message: robbed
        ? `Rob it! dp[${i}] = dp[${i - 2}] + ${HOUSES[i]} = ${dp[i]}.`
        : `Skip it. Robbing the neighbor is worth more: dp[${i}] = ${dp[i]}.`,
    });
  }

  steps.push({
    values: [...dp],
    states: { [n - 1]: "found" },
    aux: [housesLabel, { label: "result", value: dp[n - 1]! }],
    message: `Done! Maximum loot: ${dp[n - 1]}.`,
  });

  return steps;
}

export default {
  id: "house-robber",
  category: "Dynamic Programming",
  title: "House Robber (1D DP)",
  subtitle: "Maximum loot with adjacency constraint",
  complexity: [
    { operation: "Tabulation", time: "O(n)", space: "O(n)" },
    {
      operation: "Space-optimized (two variables)",
      time: "O(n)",
      space: "O(1)",
    },
    { operation: "Naive recursion", time: "O(2ⁿ)", space: "O(n)" },
  ],
  viz: "array",
  description: [
    "The <b>House Robber</b> is the classic decision problem of one-dimensional DP. At every house there are two options: rob it (then the previous house must be skipped) or skip it (then the current maximum carries over).",
    "This gives the recurrence: <code>dp[i] = max(dp[i-1], dp[i-2] + houses[i])</code>, where <code>dp[i]</code> is the maximum loot attainable from the first <code>i+1</code> houses. The value of house <code>i</code> on its own does not matter. What matters is how much it contributes to the overall solution.",
    'This pattern ("take it or leave it, with a constraint") recurs in many problems: the circular variant (House Robber II), the tree variant (III), or point collection with deletion (Delete and Earn). The table can be optimized to two variables here as well: <b>O(1)</b> space.',
  ],
  code: {
    javascript: `
function rob(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  if (n === 1) return nums[0];

  // dp[i] = maximum loot from the first i+1 houses
  const dp = new Array(n).fill(0);
  dp[0] = nums[0];
  dp[1] = Math.max(nums[0], nums[1]);

  for (let i = 2; i < n; i++) {
    // Skip (dp[i-1]) or rob (dp[i-2] + nums[i]).
    dp[i] = Math.max(dp[i - 1], dp[i - 2] + nums[i]);
  }
  return dp[n - 1];
}

// O(1) space variant: only the last two values are needed.
function robO1(nums) {
  let prev = 0, cur = 0; // dp[i-2], dp[i-1]
  for (const x of nums) {
    [prev, cur] = [cur, Math.max(cur, prev + x)];
  }
  return cur;
}
`,
    csharp: `
public int Rob(int[] nums) {
    int n = nums.Length;
    if (n == 0) return 0;
    if (n == 1) return nums[0];

    // dp[i] = maximum loot from the first i+1 houses
    var dp = new int[n];
    dp[0] = nums[0];
    dp[1] = Math.Max(nums[0], nums[1]);

    for (int i = 2; i < n; i++) {
        // Skip (dp[i-1]) or rob (dp[i-2] + nums[i]).
        dp[i] = Math.Max(dp[i - 1], dp[i - 2] + nums[i]);
    }
    return dp[n - 1];
}

// O(1) space variant: only the last two values are needed.
public int RobO1(int[] nums) {
    int prev = 0, cur = 0; // dp[i-2], dp[i-1]
    foreach (int x in nums) {
        (prev, cur) = (cur, Math.Max(cur, prev + x));
    }
    return cur;
}
`,
    go: `
func rob(nums []int) int {
    n := len(nums)
    if n == 0 {
        return 0
    }
    if n == 1 {
        return nums[0]
    }

    // dp[i] = maximum loot from the first i+1 houses
    dp := make([]int, n)
    dp[0] = nums[0]
    dp[1] = max(nums[0], nums[1])

    for i := 2; i < n; i++ {
        // Skip (dp[i-1]) or rob (dp[i-2] + nums[i]).
        dp[i] = max(dp[i-1], dp[i-2]+nums[i])
    }
    return dp[n-1]
}

// O(1) space variant: only the last two values are needed.
func robO1(nums []int) int {
    prev, cur := 0, 0 // dp[i-2], dp[i-1]
    for _, x := range nums {
        prev, cur = cur, max(cur, prev+x)
    }
    return cur
}
`,
  },
  leetcode: [
    {
      num: 198,
      title: "House Robber",
      diff: "medium",
      url: "https://leetcode.com/problems/house-robber/",
    },
    {
      num: 213,
      title: "House Robber II",
      diff: "medium",
      url: "https://leetcode.com/problems/house-robber-ii/",
    },
    {
      num: 337,
      title: "House Robber III",
      diff: "medium",
      url: "https://leetcode.com/problems/house-robber-iii/",
    },
    {
      num: 740,
      title: "Delete and Earn",
      diff: "medium",
      url: "https://leetcode.com/problems/delete-and-earn/",
    },
    {
      num: 2140,
      title: "Solving Questions With Brainpower",
      diff: "medium",
      url: "https://leetcode.com/problems/solving-questions-with-brainpower/",
    },
    {
      num: 3186,
      title: "Maximum Total Damage With Spell Casting",
      diff: "medium",
      url: "https://leetcode.com/problems/maximum-total-damage-with-spell-casting/",
    },
  ],
  generateSteps,
} satisfies Topic;
