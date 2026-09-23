const LIMIT = 29;
const COLS = 7;
// Numbers 2..29 laid out as a 4×7 grid — the classic way to draw a sieve.
const GRID = Array.from({ length: (LIMIT - 1) / COLS }, (_, r) =>
  Array.from({ length: COLS }, (_, c) => r * COLS + c + 2),
);
const key = (v) => `${Math.floor((v - 2) / COLS)},${(v - 2) % COLS}`;

function generateSteps() {
  const steps = [];
  const marked = {}; // persistent: "visited" = crossed-out composite, "done" = finished prime

  steps.push({
    grid: GRID,
    cellState: {},
    message: `Sieve of Eratosthenes up to ${LIMIT}: every number ≥ 2 starts as a prime candidate. We only need to sieve while p² ≤ ${LIMIT}.`,
  });

  for (let p = 2; p * p <= LIMIT; p++) {
    if (marked[key(p)] === "visited") {
      steps.push({
        grid: GRID,
        cellState: { ...marked, [key(p)]: "frontier" },
        aux: [{ label: "p", value: p }],
        message: `${p} is already crossed out → it is composite, its multiples were handled by a smaller prime. Skip.`,
      });
      continue;
    }

    // p survived every smaller prime → p is prime
    steps.push({
      grid: GRID,
      cellState: { ...marked, [key(p)]: "current" },
      aux: [
        { label: "p", value: p },
        { label: "p²", value: p * p },
      ],
      message:
        p === 2
          ? `2 is unmarked → prime! Cross out its multiples starting at p² = 4.`
          : `${p} is unmarked → prime! Cross out its multiples starting at p² = ${p * p} — smaller multiples (${2 * p}, …) already have a smaller prime factor.`,
    });

    // Collect multiples of p from p²
    const fresh = [];
    const already = [];
    for (let m = p * p; m <= LIMIT; m += p) {
      (marked[key(m)] === "visited" ? already : fresh).push(m);
    }

    const flash = { ...marked, [key(p)]: "current" };
    for (const m of fresh) flash[key(m)] = "bad";
    steps.push({
      grid: GRID,
      cellState: flash,
      aux: [
        { label: "p", value: p },
        { label: "step", value: `+${p}` },
      ],
      message:
        `Mark ${fresh.join(", ")} as composite (jumping in steps of ${p}).` +
        (already.length > 0
          ? ` ${already.join(", ")} were already crossed out earlier.`
          : ""),
    });

    // Commit: multiples stay crossed out, p is a finished prime
    for (const m of fresh) marked[key(m)] = "visited";
    marked[key(p)] = "done";
  }

  steps.push({
    grid: GRID,
    cellState: { ...marked },
    message: `p = 6 → 6² = 36 > ${LIMIT} → stop sieving. Any remaining unmarked number has no prime factor ≤ √${LIMIT}, so it must be prime.`,
  });

  const primes = GRID.flat().filter((v) => marked[key(v)] !== "visited");
  const finale = {};
  for (const v of GRID.flat()) {
    finale[key(v)] = marked[key(v)] === "visited" ? "visited" : "done";
  }
  steps.push({
    grid: GRID,
    cellState: finale,
    aux: [{ label: "count", value: primes.length }],
    message: `Primes up to ${LIMIT}: ${primes.join(", ")} — ${primes.length} of them.`,
  });

  return steps;
}

export default {
  id: "sieve",
  category: "Math",
  title: "Sieve of Eratosthenes",
  subtitle: "All primes up to n by crossing out multiples",
  badges: ["Start at p²", "O(n log log n)"],
  time: "O(n log log n)",
  space: "O(n)",
  complexity: [
    {
      operation: "Classic sieve up to n",
      time: "O(n log log n)",
      space: "O(n)",
    },
    {
      operation: "Trial division per number (naive)",
      time: "O(n·√n)",
      space: "O(1)",
    },
    {
      operation: "Segmented sieve (huge n, small memory)",
      time: "O(n log log n)",
      space: "O(√n)",
    },
  ],
  patterns: ["Precompute + Lookup", "Marking Multiples", "Prime Counting"],
  viz: "matrix",
  matrixMode: "values",
  description: [
    'The <b>sieve</b> flips prime testing around: instead of asking "is x prime?" for each x, every prime <b>crosses out its own multiples</b>. Whatever survives is prime. Two classic optimizations: start marking at <b>p²</b> (every smaller multiple <code>k·p</code> with <code>k &lt; p</code> was already killed by a prime factor of <code>k</code>), and stop the outer loop once <b>p² &gt; n</b> — a composite ≤ n must have a factor ≤ √n.',
    "The total marking work is <code>n/2 + n/3 + n/5 + …</code> over primes, which sums to <b>O(n log log n)</b> — almost linear, massively faster than testing each number by trial division. The price is an <b>O(n)</b> boolean array, so it shines when you need <b>many</b> prime queries in a fixed range (precompute once, answer in O(1)).",
    '<b>When to use?</b> "Count/list primes below n" (LC 204), repeated primality checks in a range (LC 2523), any problem where factor structure up to n matters. <b>Pitfalls:</b> using <code>i ≤ n</code> instead of <code>i·i ≤ n</code> in the outer loop wastes time but marking from <code>2·p</code> instead of <code>p·p</code> is the real classic slowdown; and don’t forget 0 and 1 are not prime.',
  ],
  code: {
    javascript: `
function sieve(n) {
  const isPrime = new Array(n + 1).fill(true);
  isPrime[0] = isPrime[1] = false;

  for (let p = 2; p * p <= n; p++) {
    if (!isPrime[p]) continue;      // composite → its multiples are handled
    for (let m = p * p; m <= n; m += p) {
      isPrime[m] = false;           // start at p*p!
    }
  }

  const primes = [];
  for (let v = 2; v <= n; v++) {
    if (isPrime[v]) primes.push(v);
  }
  return primes;
}

sieve(29); // [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
`,
    csharp: `
public List<int> Sieve(int n) {
    if (n < 2) return new List<int>();
    var isPrime = new bool[n + 1];
    Array.Fill(isPrime, true);
    isPrime[0] = isPrime[1] = false;

    for (int p = 2; (long)p * p <= n; p++) {
        if (!isPrime[p]) continue;   // composite → already handled
        for (int m = p * p; m <= n; m += p) {
            isPrime[m] = false;      // start at p*p!
        }
    }

    var primes = new List<int>();
    for (int v = 2; v <= n; v++) {
        if (isPrime[v]) primes.Add(v);
    }
    return primes;
}
`,
    go: `
func sieve(n int) []int {
    if n < 2 {
        return []int{}
    }
    isPrime := make([]bool, n+1)
    for i := range isPrime {
        isPrime[i] = true
    }
    isPrime[0], isPrime[1] = false, false

    for p := 2; p*p <= n; p++ {
        if !isPrime[p] {
            continue // composite → already handled
        }
        for m := p * p; m <= n; m += p {
            isPrime[m] = false // start at p*p!
        }
    }

    primes := []int{}
    for v := 2; v <= n; v++ {
        if isPrime[v] {
            primes = append(primes, v)
        }
    }
    return primes
}
`,
  },
  leetcode: [
    {
      num: 204,
      title: "Count Primes",
      diff: "medium",
      url: "https://leetcode.com/problems/count-primes/",
    },
    {
      num: 2523,
      title: "Closest Prime Numbers in Range",
      diff: "medium",
      url: "https://leetcode.com/problems/closest-prime-numbers-in-range/",
    },
    {
      num: 1175,
      title: "Prime Arrangements",
      diff: "easy",
      url: "https://leetcode.com/problems/prime-arrangements/",
    },
    {
      num: 866,
      title: "Prime Palindrome",
      diff: "medium",
      url: "https://leetcode.com/problems/prime-palindrome/",
    },
  ],
  generateSteps,
};
