import type { RegisterState } from "../../components/visualizers/states";
import type { Register, RegistersStep, Topic } from "../../types";
const A = 48;
const B = 18;

function generateSteps(): RegistersStep[] {
  const steps: RegistersStep[] = [];
  let a = A;
  let b = B;

  const regs = (sa?: RegisterState, sb?: RegisterState): Register[] => [
    { label: "a", value: a, state: sa },
    { label: "b", value: b, state: sb },
  ];

  steps.push({
    registers: regs(),
    equation: `gcd(${A}, ${B}) = ?`,
    message: `Euclid's insight: gcd(a, b) = gcd(b, a mod b). Start with a = ${A}, b = ${B}.`,
  });

  while (b !== 0) {
    const q = Math.floor(a / b);
    const r = a % b;

    steps.push({
      registers: regs("current", "current"),
      equation: `${a} = ${q}·${b} + ${r}`,
      aux: [{ label: "a mod b", value: `${a} mod ${b} = ${r}` }],
      message: `${a} = ${q}·${b} + ${r} → any common divisor of ${a} and ${b} also divides the remainder ${r}.`,
    });

    a = b;
    b = r;

    if (b === 0) {
      steps.push({
        registers: regs("found", "discarded"),
        equation: `(a, b) ← (${a}, 0)`,
        message: `Shift: (a, b) ← (b, a mod b) = (${a}, 0). Remainder hit 0 → we are done.`,
      });
    } else {
      steps.push({
        registers: regs("active", "active"),
        equation: `(a, b) ← (${a}, ${b})`,
        message: `Shift: (a, b) ← (b, a mod b) = (${a}, ${b}). The pair shrinks fast, since b at least halves every two rounds.`,
      });
    }
  }

  steps.push({
    registers: regs("found", "discarded"),
    equation: `gcd(${A}, ${B}) = ${a}`,
    aux: [{ label: "lcm", value: `${A}/${a}·${B} = ${(A / a) * B}` }],
    message: `b = 0 → gcd(${A}, ${B}) = ${a}. Bonus: lcm(${A}, ${B}) = ${A}/gcd·${B} = ${(A / a) * B} (divide first, then multiply).`,
  });

  return steps;
}

export default {
  id: "gcd-euclid",
  category: "Math & Bits",
  title: "GCD (Euclid's Algorithm)",
  subtitle: "gcd(a, b) = gcd(b, a mod b), a logarithmic reduction",
  complexity: [
    {
      operation: "GCD via modulo (iterative)",
      time: "O(log min(a,b))",
      space: "O(1)",
    },
    {
      operation: "GCD via repeated subtraction",
      time: "O(max(a,b))",
      space: "O(1)",
    },
    { operation: "LCM via gcd", time: "O(log min(a,b))", space: "O(1)" },
  ],
  viz: "registers",
  description: [
    "The <b>Euclidean algorithm</b> rests on one fact: any common divisor of <code>a</code> and <code>b</code> also divides <code>a mod b</code> (since <code>a − q·b</code> is a combination of both). So <code>gcd(a, b) = gcd(b, a mod b)</code>, and we keep replacing the pair until <code>b = 0</code>. Then <code>a</code> is the answer. The original subtraction version (<code>gcd(a−b, b)</code>) is the same idea but can take O(max(a,b)) steps, for example <code>gcd(10⁹, 1)</code>. The modulo version collapses all those subtractions into one step and runs in O(log min(a,b)).",
    "The <b>LCM</b> comes for free: <code>lcm(a, b) = a / gcd(a, b) · b</code>. Divide <i>before</i> multiplying to avoid overflow in fixed-width integer languages. Also handy: <code>gcd(a, 0) = a</code>, and the gcd of a whole array folds left: <code>gcd(gcd(a, b), c)…</code>",
    "<b>When to use?</b> Reducing fractions, checking if group sizes share a common factor (LC 914), string periodicity (LC 1071: the answer is the prefix of length <code>gcd(|s|, |t|)</code>), simplifying slopes/ratios. Pitfalls: C# and Go have no built-in gcd for plain integers (only <code>BigInteger.GreatestCommonDivisor</code> and <code>big.Int.GCD</code>), so write the 3-line loop; watch negative inputs (take absolute values first); never compute <code>a·b</code> before dividing by the gcd.",
  ],
  code: {
    javascript: `
// Modulo version — O(log min(a, b))
function gcd(a, b) {
  while (b !== 0) {
    [a, b] = [b, a % b]; // (a, b) ← (b, a mod b)
  }
  return a;
}

// LCM via GCD (a, b > 0) — divide first to avoid overflow
function lcm(a, b) {
  return (a / gcd(a, b)) * b;
}

// Subtraction version (Euclid's original; a, b ≥ 0) — slow for skewed inputs
function gcdSub(a, b) {
  if (a === 0) return b;
  if (b === 0) return a;
  while (a !== b) {
    if (a > b) a -= b;
    else b -= a;
  }
  return a;
}

gcd(48, 18); // 6
lcm(48, 18); // 144
`,
    csharp: `
// Modulo version — O(log min(a, b))
public int Gcd(int a, int b) {
    while (b != 0) {
        (a, b) = (b, a % b); // (a, b) ← (b, a mod b)
    }
    return a;
}

// LCM via GCD (a, b > 0) — divide first to avoid overflow
public long Lcm(int a, int b) {
    return (long)(a / Gcd(a, b)) * b;
}

// Subtraction version (Euclid's original; a, b ≥ 0) — slow for skewed inputs
public int GcdSub(int a, int b) {
    if (a == 0) return b;
    if (b == 0) return a;
    while (a != b) {
        if (a > b) a -= b;
        else b -= a;
    }
    return a;
}

// Gcd(48, 18) → 6
// Lcm(48, 18) → 144
`,
    go: `
// Modulo version — O(log min(a, b))
func gcd(a, b int) int {
    for b != 0 {
        a, b = b, a%b // (a, b) ← (b, a mod b)
    }
    return a
}

// LCM via GCD (a, b > 0) — divide first to avoid overflow
func lcm(a, b int) int {
    return a / gcd(a, b) * b
}

// Subtraction version (Euclid's original; a, b ≥ 0) — slow for skewed inputs
func gcdSub(a, b int) int {
    if a == 0 {
        return b
    }
    if b == 0 {
        return a
    }
    for a != b {
        if a > b {
            a -= b
        } else {
            b -= a
        }
    }
    return a
}

// gcd(48, 18) → 6
// lcm(48, 18) → 144
`,
  },
  leetcode: [
    {
      num: 1071,
      title: "Greatest Common Divisor of Strings",
      diff: "easy",
      url: "https://leetcode.com/problems/greatest-common-divisor-of-strings/",
    },
    {
      num: 1979,
      title: "Find Greatest Common Divisor of Array",
      diff: "easy",
      url: "https://leetcode.com/problems/find-greatest-common-divisor-of-array/",
    },
    {
      num: 914,
      title: "X of a Kind in a Deck of Cards",
      diff: "easy",
      url: "https://leetcode.com/problems/x-of-a-kind-in-a-deck-of-cards/",
    },
    {
      num: 2807,
      title: "Insert Greatest Common Divisors in Linked List",
      diff: "medium",
      url: "https://leetcode.com/problems/insert-greatest-common-divisors-in-linked-list/",
    },
    {
      num: 365,
      title: "Water and Jug Problem",
      diff: "medium",
      url: "https://leetcode.com/problems/water-and-jug-problem/",
    },
  ],
  generateSteps,
} satisfies Topic;
