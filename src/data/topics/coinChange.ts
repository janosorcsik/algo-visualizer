import type { ArrayState } from "../../components/visualizers/states";
import type { ArrayStep, Topic } from "../../types";
const COINS = [1, 2, 5];
const AMOUNT = 7;

function generateSteps(): ArrayStep[] {
  const steps: ArrayStep[] = [];
  const dp = new Array<number | null>(AMOUNT + 1).fill(null);
  const picked = new Array<number | null>(AMOUNT + 1).fill(null); // best coin per amount
  const coinsLabel = `[${COINS.join(", ")}]`;

  steps.push({
    values: [...dp],
    aux: [
      { label: "coins", value: coinsLabel },
      { label: "amount", value: AMOUNT },
    ],
    message: `What is the minimum number of coins needed to make amount ${AMOUNT} using denominations ${coinsLabel}?`,
  });

  dp[0] = 0;
  steps.push({
    values: [...dp],
    pointers: { i: 0 },
    states: { 0: "current" },
    aux: [{ label: "formula", value: "dp[0] = 0 (base case)" }],
    message: "Base case: dp[0] = 0. No coins are needed for amount 0.",
  });

  for (let i = 1; i <= AMOUNT; i++) {
    const cands = COINS.filter((c) => c <= i);

    // Step 1: highlight source cells (i - coin)
    const scanStates: Record<number, ArrayState> = { [i]: "current" };
    for (const c of cands) scanStates[i - c] = "active";
    steps.push({
      values: [...dp],
      pointers: { i },
      states: { ...scanStates },
      aux: [
        {
          label: "formula",
          value: `dp[${i}] = min(${cands.map((c) => `dp[${i - c}]`).join(", ")}) + 1`,
        },
      ],
      message: `Amount ${i}: trying coins ${cands.join(", ")}.`,
    });

    // Step 2: select the minimum and fill the cell
    let best = Infinity;
    let bestCoin: number | null = null;
    for (const c of cands) {
      if (dp[i - c]! + 1 < best) {
        best = dp[i - c]! + 1;
        bestCoin = c;
      }
    }
    dp[i] = best;
    picked[i] = bestCoin;
    steps.push({
      values: [...dp],
      pointers: { i },
      states: { ...scanStates },
      aux: [
        {
          label: "formula",
          value: `dp[${i}] = min(${cands.map((c) => (dp[i - c] === null ? "?" : dp[i - c])).join(", ")}) + 1 = ${dp[i]}`,
        },
        { label: "best coin", value: bestCoin! },
      ],
      message: `dp[${i}] = ${dp[i]}. The best choice is the ${bestCoin}-coin (dp[${i - bestCoin!}] + 1).`,
    });
  }

  // Walk back through the best coins to list the ones actually used.
  const used: number[] = [];
  for (let rest = AMOUNT; rest > 0; rest -= picked[rest]!)
    used.push(picked[rest]!);
  used.sort((a, b) => b - a);

  steps.push({
    values: [...dp],
    states: { [AMOUNT]: "found" },
    aux: [{ label: "result", value: dp[AMOUNT]! }],
    message: `Done! ${AMOUNT} = ${used.join(" + ")}, so the minimum is ${dp[AMOUNT]} coins.`,
  });

  return steps;
}

export default {
  id: "coin-change",
  category: "Dynamic Programming",
  title: "Coin Change",
  subtitle: "What is the minimum number of coins needed for a given amount?",
  complexity: [
    { operation: "Minimum coin count", time: "O(n·k)", space: "O(n)" },
    {
      operation: "Number of combinations (Coin Change II)",
      time: "O(n·k)",
      space: "O(n)",
    },
  ],
  viz: "array",
  description: [
    "The coin change question: given denominations, what is the <b>minimum number of coins</b> needed to reach a target amount? The recurrence: <code>dp[i] = min(dp[i - coin] + 1)</code> for every <code>coin ≤ i</code>. The table is filled from 0 to the amount, so the time is O(amount × denominations).",
    "Coins are <b>reusable</b> (unbounded knapsack). Unlike the 0/1 knapsack, there is no need to iterate the capacity backwards to prevent reusing an item. Every coin is available at every amount. The sibling topic <b>Unbounded Knapsack</b> uses the same unlimited reuse to maximize value under a capacity; here we minimize the coin count or count the ways, on a 1D table.",
    "The <b>counting variant</b> (Coin Change II) asks for the number of distinct combinations. Here the order of loops matters: if coins are in the outer loop, we get combinations (order does not matter); reversed, we would count permutations.",
    'This pattern generalizes: <b>Word Break</b>, Decode Ways, and any "minimum operations / how many ways to reach a state" problem use the same bottom-up shape: <code>dp[i]</code> is built from a few smaller, already solved states.',
  ],
  code: {
    javascript: `
// Coin Change: minimum coin count for an amount (unbounded knapsack variant)
function coinChange(coins, amount) {
  // amount + 1 = sentinel value for "unreachable"
  const dp = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0; // base case: 0 coins needed for amount 0

  for (let i = 1; i <= amount; i++) {
    for (const coin of coins) {
      // If the coin fits, try to improve the minimum with it.
      if (coin <= i) dp[i] = Math.min(dp[i], dp[i - coin] + 1);
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}

// Number of combinations that make up the amount (Coin Change II)
function change(amount, coins) {
  const dp = new Array(amount + 1).fill(0);
  dp[0] = 1;
  for (const coin of coins) {          // coins outer → combinations
    for (let i = coin; i <= amount; i++) {
      dp[i] += dp[i - coin];
    }
  }
  return dp[amount];
}

coinChange([1, 2, 5], 7); // 2 (5 + 2)
change(5, [1, 2, 5]);     // 4
`,
    csharp: `
// Coin Change: minimum coin count for an amount
public int CoinChange(int[] coins, int amount) {
    var dp = new int[amount + 1];
    Array.Fill(dp, amount + 1); // sentinel: "unreachable"
    dp[0] = 0; // base case: 0 coins needed for amount 0

    for (int i = 1; i <= amount; i++) {
        foreach (int coin in coins) {
            // If the coin fits, try to improve the minimum with it.
            if (coin <= i)
                dp[i] = Math.Min(dp[i], dp[i - coin] + 1);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}

// Number of combinations that make up the amount (Coin Change II)
public int Change(int amount, int[] coins) {
    var dp = new int[amount + 1];
    dp[0] = 1;
    foreach (int coin in coins)          // coins outer → combinations
        for (int i = coin; i <= amount; i++)
            dp[i] += dp[i - coin];
    return dp[amount];
}

// CoinChange(new[] { 1, 2, 5 }, 7) → 2 (5 + 2)
// Change(5, new[] { 1, 2, 5 })     → 4
`,
    go: `
// Coin Change: minimum coin count for an amount
func coinChange(coins []int, amount int) int {
    dp := make([]int, amount+1)
    for i := range dp {
        dp[i] = amount + 1 // sentinel: "unreachable"
    }
    dp[0] = 0 // base case: 0 coins needed for amount 0

    for i := 1; i <= amount; i++ {
        for _, coin := range coins {
            // If the coin fits, try to improve the minimum with it.
            if coin <= i && dp[i-coin]+1 < dp[i] {
                dp[i] = dp[i-coin] + 1
            }
        }
    }
    if dp[amount] > amount {
        return -1
    }
    return dp[amount]
}

// Number of combinations that make up the amount (Coin Change II)
func change(amount int, coins []int) int {
    dp := make([]int, amount+1)
    dp[0] = 1
    for _, coin := range coins { // coins outer → combinations
        for i := coin; i <= amount; i++ {
            dp[i] += dp[i-coin]
        }
    }
    return dp[amount]
}

// coinChange([]int{1, 2, 5}, 7) → 2 (5 + 2)
// change(5, []int{1, 2, 5})     → 4
`,
  },
  leetcode: [
    {
      num: 322,
      title: "Coin Change",
      diff: "medium",
      url: "https://leetcode.com/problems/coin-change/",
    },
    {
      num: 518,
      title: "Coin Change II",
      diff: "medium",
      url: "https://leetcode.com/problems/coin-change-ii/",
    },
    {
      num: 139,
      title: "Word Break",
      diff: "medium",
      url: "https://leetcode.com/problems/word-break/",
    },
    {
      num: 91,
      title: "Decode Ways",
      diff: "medium",
      url: "https://leetcode.com/problems/decode-ways/",
    },
    {
      num: 279,
      title: "Perfect Squares",
      diff: "medium",
      url: "https://leetcode.com/problems/perfect-squares/",
    },
    {
      num: 983,
      title: "Minimum Cost For Tickets",
      diff: "medium",
      url: "https://leetcode.com/problems/minimum-cost-for-tickets/",
    },
  ],
  generateSteps,
} satisfies Topic;
