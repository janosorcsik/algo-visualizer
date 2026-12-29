import type {
  BitState,
  RegisterState,
} from "../../components/visualizers/states";
import type { Bits, Register, RegistersStep, Topic } from "../../types";
import { get } from "../../lib/get";
const BASE = 3;
const EXP = 13; // 13 = 1101₂
const BIN = EXP.toString(2);
const BITS = [...BIN].map(Number); // MSB → LSB, as you would write 1101
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
// pow(3, 13) → "3¹³" (the UI renders the superscript digits as <sup>)
const pow = (b: number, e: number) =>
  b + [...String(e)].map((d) => get(SUP, Number(d))).join("");
// Weight of each bit position: 2³, 2², 2¹, 2⁰
const SUBS = BITS.map((_, i) => pow(2, BITS.length - 1 - i));

function generateSteps(): RegistersStep[] {
  const steps: RegistersStep[] = [];
  const done: Record<number, BitState> = {}; // persistent: "done" for used 1-bits, "discarded" for skipped 0-bits
  let base = BASE;
  let result = 1;

  const regs = (
    sBase: RegisterState | undefined,
    sRes: RegisterState | undefined,
    pos: number,
  ): Register[] => [
    // base always holds BASE^(2^pos) — the note shows which power it is.
    {
      label: "base",
      value: base,
      state: sBase,
      note: `= ${pow(BASE, 2 ** pos)}`,
    },
    { label: "result", value: result, state: sRes },
  ];
  const bits = (states: Record<number, BitState>): Bits => ({
    label: `exponent bits (${EXP} = ${BIN}₂)`,
    values: BITS,
    subs: SUBS,
    states,
  });

  steps.push({
    registers: regs(undefined, undefined, 0),
    bits: bits({ [BITS.length - 1]: "current" }),
    equation: `${pow(BASE, EXP)} = ${BITS.flatMap((bit, i) => (bit === 1 ? [pow(BASE, 2 ** (BITS.length - 1 - i))] : [])).join(" · ")}`,
    message: `Compute ${pow(BASE, EXP)}, where ${EXP} = ${BIN}₂. Scan the bits right-to-left: square the base every step, multiply it into the result only when the bit is 1. That takes a handful of multiplies instead of ${EXP - 1}.`,
  });

  for (let i = BITS.length - 1; i >= 0; i--) {
    const pos = BITS.length - 1 - i; // bit position (weight 2^pos)
    const bit = get(BITS, i);

    if (bit === 1) {
      const prev = result;
      result *= base;
      done[i] = "found";
      steps.push({
        registers: regs(undefined, "active", pos),
        bits: bits({ ...done }),
        equation: `result ← ${prev} × ${base} = ${result}`,
        message: `Bit ${pos} is 1, worth ${pow(BASE, 2 ** pos)} = ${base} → multiply: result ← ${prev} × ${base} = ${result}.`,
      });
      done[i] = "done";
    } else {
      done[i] = "discarded";
      steps.push({
        registers: regs(undefined, undefined, pos),
        bits: bits({ ...done }),
        equation: `bit ${pos} = 0 → skip`,
        message: `Bit ${pos} is 0 → skip the multiply; ${pow(BASE, 2 ** pos)} is not one of the factors of ${pow(BASE, EXP)}.`,
      });
    }

    const prevBase = base;
    base *= base;
    steps.push({
      registers: regs("current", undefined, pos + 1),
      bits: bits(i > 0 ? { ...done, [i - 1]: "current" } : { ...done }),
      equation: `base ← ${prevBase}² = ${base}`,
      message:
        i > 0
          ? `Square the base for the next bit: ${prevBase} × ${prevBase} = ${base} (that is ${pow(BASE, 2 ** (pos + 1))}).`
          : `The loop still squares the base once more: ${prevBase} × ${prevBase} = ${base} (that is ${pow(BASE, 2 ** (pos + 1))}). No bits are left, so this value is never used.`,
    });
  }

  const multiplies = BITS.filter((bit) => bit === 1).length;
  const count = (k: number, word: string) =>
    `${k} ${word}${k === 1 ? "" : "s"}`;
  steps.push({
    registers: regs(undefined, "found", BITS.length),
    bits: bits({ ...done }),
    equation: `${pow(BASE, EXP)} = ${result}`,
    message: `${pow(BASE, EXP)} = ${result}, using only ${count(BITS.length, "squaring")} and ${count(multiplies, "multiplication")}: O(log n).`,
  });

  return steps;
}

export default {
  id: "fast-pow",
  category: "Math & Bits",
  title: "Fast Exponentiation",
  subtitle: "Square-and-multiply: xⁿ in O(log n)",
  complexity: [
    { operation: "xⁿ, naive repeated multiply", time: "O(n)", space: "O(1)" },
    {
      operation: "xⁿ, square-and-multiply (iterative)",
      time: "O(log n)",
      space: "O(1)",
    },
    {
      operation: "Modular power (a^(b) mod m)",
      time: "O(log b)",
      space: "O(1)",
    },
  ],
  viz: "registers",
  description: [
    "<b>Binary exponentiation</b> writes the exponent in base 2: <code>3¹³ = 3^(8+4+1) = 3⁸ · 3⁴ · 3¹</code>. Walking the bits from least significant to most, we keep a running <code>base</code> that is squared every step (<code>3¹ → 3² → 3⁴ → 3⁸</code>) and multiply it into <code>result</code> only where the bit is 1. That is O(log n) multiplications instead of n − 1.",
    "The iterative loop is the one to memorize: <code>while n &gt; 0: if n &amp; 1 → result *= base; base *= base; n &gt;&gt;= 1</code>. For <b>modular power</b> (the most common contest/interview variant) take <code>% mod</code> after every multiply so values stay below <code>mod²</code>. In JavaScript that needs <code>BigInt</code>; in a 64-bit integer it cannot overflow as long as <code>mod</code> is below about 3·10⁹ (10⁹+7 is fine).",
    '<b>Pitfalls:</b> LC 50 allows negative exponents. Compute <code>x^(|n|)</code> then invert (and beware <code>n = INT_MIN</code>: negate in 64-bit); in C#/Go multiply in <code>long</code>/<code>int64</code> before taking the modulus. When to use? Any "count modulo 10⁹+7" formula with big powers (LC 1922), matrix power for linear recurrences (Fibonacci in O(log n)), repeated-squaring under a modulus (LC 372).',
  ],
  code: {
    javascript: `
// Iterative square-and-multiply — O(log n); n is a 32-bit integer
function myPow(x, n) {
  let e = Math.abs(n);
  let base = x;
  let result = 1;

  while (e > 0) {
    if (e & 1) result *= base; // this bit is set → multiply in
    base *= base;              // 3^1 -> 3^2 -> 3^4 -> 3^8 …
    e >>>= 1;                  // next bit
  }
  return n < 0 ? 1 / result : result;
}

// Modular version (a, b ≥ 0) — uses BigInt to avoid integer overflow
function powMod(a, b, mod) {
  let result = 1n % BigInt(mod);
  let base = BigInt(a) % BigInt(mod);
  let e = BigInt(b);
  while (e > 0n) {
    if (e & 1n) result = (result * base) % BigInt(mod);
    base = (base * base) % BigInt(mod);
    e >>= 1n;
  }
  return Number(result);
}

myPow(3, 13); // 1594323
`,
    csharp: `
// Iterative square-and-multiply — O(log n)
public double MyPow(double x, int n) {
    long e = Math.Abs((long)n); // long: safe for n = int.MinValue
    double baseVal = x, result = 1;

    while (e > 0) {
        if ((e & 1) == 1) result *= baseVal; // bit set → multiply in
        baseVal *= baseVal;                  // square each step
        e >>= 1;                             // next bit
    }
    return n < 0 ? 1 / result : result;
}

// Modular version (a, b ≥ 0; mod < ~3·10⁹) — multiply in long before %
public long PowMod(long a, long b, long mod) {
    long result = 1 % mod, baseVal = a % mod;
    while (b > 0) {
        if ((b & 1) == 1) result = result * baseVal % mod;
        baseVal = baseVal * baseVal % mod;
        b >>= 1;
    }
    return result;
}

// MyPow(3, 13) → 1594323
`,
    go: `
// Iterative square-and-multiply — O(log n); n is a 32-bit integer
func myPow(x float64, n int) float64 {
    e := n
    if e < 0 {
        e = -e
    }
    base, result := x, 1.0

    for e > 0 {
        if e&1 == 1 {
            result *= base // bit set → multiply in
        }
        base *= base // square each step
        e >>= 1      // next bit
    }
    if n < 0 {
        return 1 / result
    }
    return result
}

// Modular version (a, b ≥ 0; mod < ~3·10⁹) — a^b mod m
func powMod(a, b, mod int64) int64 {
    result, base := 1%mod, a%mod
    for b > 0 {
        if b&1 == 1 {
            result = result * base % mod
        }
        base = base * base % mod
        b >>= 1
    }
    return result
}

// myPow(3, 13) → 1594323
`,
  },
  leetcode: [
    {
      num: 50,
      title: "Pow(x, n)",
      diff: "medium",
      url: "https://leetcode.com/problems/powx-n/",
    },
    {
      num: 372,
      title: "Super Pow",
      diff: "medium",
      url: "https://leetcode.com/problems/super-pow/",
    },
    {
      num: 1922,
      title: "Count Good Numbers",
      diff: "medium",
      url: "https://leetcode.com/problems/count-good-numbers/",
    },
    {
      num: 2550,
      title: "Count Collisions of Monkeys on a Polygon",
      diff: "medium",
      url: "https://leetcode.com/problems/count-collisions-of-monkeys-on-a-polygon/",
    },
    {
      num: 1969,
      title: "Minimum Non-Zero Product of the Array Elements",
      diff: "medium",
      url: "https://leetcode.com/problems/minimum-non-zero-product-of-the-array-elements/",
    },
  ],
  generateSteps,
} satisfies Topic;
