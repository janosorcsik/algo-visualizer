const NUMS = [4, 1, 2, 1, 2];
const BITS = 4;
const ACC_ROW = NUMS.length; // the last row is the accumulator

// bits of n on 4 bits, from top (MSB) down, as strings
const toBits = (n) =>
  Array.from({ length: BITS }, (_, i) => String((n >> (BITS - 1 - i)) & 1));
const toBin = (n) => toBits(n).join("");

// Grid: each row is [decimal, b3, b2, b1, b0], last row is the XOR accumulator
const buildGrid = (acc) => [
  ...NUMS.map((n) => [String(n), ...toBits(n)]),
  ["XOR", ...toBits(acc)],
];

function generateSteps() {
  const steps = [];
  const cellState = {};
  let acc = 0;

  const markRow = (r, state) => {
    for (let c = 0; c <= BITS; c++) cellState[`${r},${c}`] = state;
  };
  const clearRow = (r) => {
    for (let c = 0; c <= BITS; c++) delete cellState[`${r},${c}`];
  };

  const snap = (message) => {
    steps.push({
      grid: buildGrid(acc).map((row) => [...row]),
      cellState: { ...cellState },
      aux: [{ label: "accumulator", value: `${acc} = ${toBin(acc)}₂` }],
      message,
    });
  };

  snap("XOR trick: a⊕a = 0 and a⊕0 = a, so pairs cancel each other out.");

  for (let i = 0; i < NUMS.length; i++) {
    const n = NUMS[i];
    clearRow(ACC_ROW);
    markRow(i, "current");
    snap(`Next number: ${n} (${toBin(n)}). XOR it with the accumulator.`);

    const old = acc;
    acc ^= n; // the actual algorithm: running XOR

    markRow(i, "visited");
    // In the accumulator, exactly the bits where n has a 1 are flipped
    for (let b = 0; b < BITS; b++) {
      if ((n >> (BITS - 1 - b)) & 1)
        cellState[`${ACC_ROW},${b + 1}`] = "frontier";
    }
    snap(
      `${toBin(old)} ⊕ ${toBin(n)} = ${toBin(acc)} — the highlighted bits were flipped.`,
    );
  }

  clearRow(ACC_ROW);
  markRow(ACC_ROW, "done");
  snap(
    `Done! The accumulator is ${toBin(acc)} = ${acc} — this is the number that appears once.`,
  );
  return steps;
}

export default {
  id: "single-number",
  category: "Bit Manipulation",
  title: "Bit Manipulation — XOR",
  subtitle: "Single Number – the element that appears once in O(1) space",
  badges: ["a ⊕ a = 0", "O(1) extra space"],
  time: "O(n)",
  space: "O(1)",
  complexity: [
    { operation: "Single pass (XOR)", time: "O(n)", space: "O(1)" },
    { operation: "Hash-based counting", time: "O(n)", space: "O(n)" },
    { operation: "Sort then search", time: "O(n log n)", space: "O(1)" },
  ],
  patterns: ["Bit Manipulation", "XOR Trick"],
  viz: "matrix",
  matrixMode: "values",
  description: [
    "The three key properties of <b>XOR</b> (exclusive or): <code>a ⊕ a = 0</code>, <code>a ⊕ 0 = a</code>, and it is <b>commutative + associative</b> — order does not matter at all. In bit-level view: a bit is 1 where the two operands differ.",
    "If every number in an array appears <b>twice</b> and one appears <b>once</b>, XOR-ing all elements yields exactly the lone number: pairs cancel via <code>a ⊕ a = 0</code>, and only the unique number’s bits remain in the accumulator.",
    "<b>More bit tricks:</b> <code>n &amp; (n-1)</code> clears the lowest set bit (useful for counting bits or testing powers of 2), <code>n &amp; (-n)</code> isolates the lowest set bit, and <code>&lt;&lt;</code>/<code>&gt;&gt;</code> multiply/divide by 2.",
  ],
  code: {
    javascript: `
function singleNumber(nums) {
  let acc = 0; // XOR identity element: 0
  for (const n of nums) {
    acc ^= n; // pairs cancel each other out
  }
  return acc; // only the number that appears once remains
}

// Concise: nums.reduce((a, b) => a ^ b, 0)
`,
    csharp: `
public int SingleNumber(int[] nums) {
    int acc = 0; // XOR identity element: 0
    foreach (int n in nums) {
        acc ^= n; // pairs cancel each other out
    }
    return acc; // only the number that appears once remains
}
`,
    go: `
func singleNumber(nums []int) int {
    acc := 0 // XOR identity element: 0
    for _, n := range nums {
        acc ^= n // pairs cancel each other out
    }
    return acc // only the number that appears once remains
}
`,
  },
  leetcode: [
    {
      num: 136,
      title: "Single Number",
      diff: "easy",
      url: "https://leetcode.com/problems/single-number/",
    },
    {
      num: 137,
      title: "Single Number II",
      diff: "medium",
      url: "https://leetcode.com/problems/single-number-ii/",
    },
    {
      num: 260,
      title: "Single Number III",
      diff: "medium",
      url: "https://leetcode.com/problems/single-number-iii/",
    },
    {
      num: 268,
      title: "Missing Number",
      diff: "easy",
      url: "https://leetcode.com/problems/missing-number/",
    },
    {
      num: 190,
      title: "Reverse Bits",
      diff: "easy",
      url: "https://leetcode.com/problems/reverse-bits/",
    },
    {
      num: 191,
      title: "Number of 1 Bits",
      diff: "easy",
      url: "https://leetcode.com/problems/number-of-1-bits/",
    },
  ],
  generateSteps,
};
