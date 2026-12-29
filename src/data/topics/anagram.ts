import type { HashStep, Topic } from "../../types";
import type { HashChipState } from "../../components/visualizers/states";
import { get } from "../../lib/get";
const S = "anagram";
const T = "nagaram";
const BUCKETS = 5;

const hash = (ch: string) => (ch.charCodeAt(0) - 97) % BUCKETS;
const hashLineFor = (ch: string) =>
  `hash('${ch}') = ${ch.charCodeAt(0) - 97} % ${BUCKETS} = ${hash(ch)}`;

function generateSteps(): HashStep[] {
  const steps: HashStep[] = [];
  // Each bucket holds { ch, cnt } entries; rendered as "a:3" chips.
  const chains = Array.from(
    { length: BUCKETS },
    (): { ch: string; cnt: number }[] => [],
  );

  const render = () => chains.map((c) => c.map((e) => `${e.ch}:${e.cnt}`));
  const snap = (extra: Partial<HashStep>) => {
    steps.push({
      buckets: render(),
      activeBucket: null,
      states: {},
      hashLine: null,
      message: "",
      ...extra,
    });
  };

  snap({
    message: `Is "${T}" an anagram of "${S}"? Count the chars of "${S}" UP, then walk "${T}" and count DOWN. Every count must land exactly on 0.`,
  });

  if (S.length !== T.length) {
    snap({
      message: `Different lengths (${S.length} vs ${T.length}) → "${T}" cannot be an anagram of "${S}".`,
    });
    return steps;
  }

  // Phase 1: count "anagram" up
  for (const ch of S) {
    const b = hash(ch);
    const line = hashLineFor(ch);
    const chain = get(chains, b);
    let i = chain.findIndex((e) => e.ch === ch);

    if (i === -1) {
      chain.push({ ch, cnt: 1 });
      i = chain.length - 1;
      snap({
        activeBucket: b,
        states: { [`${b}-${i}`]: "active" },
        hashLine: line,
        message:
          i > 0
            ? `'${ch}' is new, but bucket ${b} is occupied → chain ${ch}:1 after ${get(chain, i - 1).ch}.`
            : `'${ch}' is new → insert ${ch}:1 into bucket ${b}.`,
      });
    } else {
      const entry = get(chain, i);
      entry.cnt++;
      snap({
        activeBucket: b,
        states: { [`${b}-${i}`]: "active" },
        hashLine: line,
        message: `'${ch}' seen again → increment to ${ch}:${entry.cnt}.`,
      });
    }
  }

  snap({
    message: `"${S}" counted: ${render().flat().join(", ")}. Now consume with "${T}". Each char must find a POSITIVE count to decrement.`,
  });

  // Phase 2: count "nagaram" down
  for (const ch of T) {
    const b = hash(ch);
    const line = hashLineFor(ch);
    const chain = get(chains, b);
    const i = chain.findIndex((e) => e.ch === ch);
    const entry = chain[i];
    if (entry === undefined || entry.cnt === 0) {
      snap({
        activeBucket: b,
        states: i === -1 ? {} : { [`${b}-${i}`]: "bad" },
        hashLine: line,
        message: `'${ch}' has no count left to decrement → "${T}" is NOT an anagram of "${S}".`,
      });
      return steps;
    }
    entry.cnt--;
    const cnt = entry.cnt;

    snap({
      activeBucket: b,
      states: { [`${b}-${i}`]: cnt === 0 ? "done" : "current" },
      hashLine: line,
      message:
        cnt === 0
          ? `'${ch}' → decrement to ${ch}:0. This character is now fully matched.`
          : `'${ch}' has a positive count → decrement to ${ch}:${cnt}.`,
    });
  }

  // Finale: every count is zero
  const allDone: Record<string, HashChipState> = {};
  chains.forEach((chain, b) => {
    chain.forEach((_, i) => {
      allDone[`${b}-${i}`] = "done";
    });
  });
  snap({
    states: allDone,
    message: `Every count reached 0 and none went negative → "${T}" IS an anagram of "${S}".`,
  });

  return steps;
}

export default {
  id: "valid-anagram",
  category: "Hashing",
  title: "Valid Anagram (Char Count)",
  subtitle: "Count one string up, the other down: all zeros = anagram",
  viz: "hash",
  buckets: BUCKETS,
  complexity: [
    { operation: "Char count (26-slot array)", time: "O(n)", space: "O(1)" },
    {
      operation: "Sort both strings + compare",
      time: "O(n log n)",
      space: "O(n)",
    },
    {
      operation: "Group anagrams (count as key)",
      time: "O(n·k)",
      space: "O(n·k)",
    },
  ],
  description: [
    "Two strings are anagrams iff they have identical <b>character frequencies</b>. Instead of sorting both (O(n log n)), keep one counter map: walk the first string incrementing, walk the second decrementing. If a decrement would go below zero, or anything is non-zero at the end, it is not an anagram. One early exit: different lengths can never match.",
    "For lowercase a–z you don't even need a hash map: a fixed <code>int[26]</code> indexed by <code>ch − 'a'</code> gives <b>O(1) space</b> and no hashing at all. The visualization above uses a real hash map with chaining ('r' and 'm' collide) to show the general pattern that also works for Unicode.",
    "<b>When to use?</b> The char-count pattern is the workhorse of string problems: grouping anagrams (the sorted string or the count vector is a canonical key, LC 49), sliding-window anagram search (maintain counts as the window moves, LC 438/567), and resource checks like Ransom Note (LC 383). Pitfalls: forgetting the length check, and rebuilding the whole count per window instead of updating it incrementally.",
  ],
  code: {
    javascript: `
// Assumes lowercase a–z only (LC 242)
function isAnagram(s, t) {
  if (s.length !== t.length) return false; // cheap early exit

  const count = new Array(26).fill(0);
  for (const ch of s) count[ch.charCodeAt(0) - 97]++; // count up
  for (const ch of t) {
    const i = ch.charCodeAt(0) - 97;
    if (--count[i] < 0) return false; // t has an extra ch → fail fast
  }
  return true; // same length + never negative ⇒ all zeros
}

isAnagram("anagram", "nagaram"); // true
`,
    csharp: `
// Assumes lowercase a–z only (LC 242)
public bool IsAnagram(string s, string t) {
    if (s.Length != t.Length) return false; // cheap early exit

    var count = new int[26];
    foreach (char ch in s) count[ch - 'a']++; // count up
    foreach (char ch in t) {
        if (--count[ch - 'a'] < 0) return false; // extra ch → fail fast
    }
    return true; // same length + never negative ⇒ all zeros
}

// IsAnagram("anagram", "nagaram") → true
`,
    go: `
// Assumes lowercase a–z only (LC 242)
func isAnagram(s string, t string) bool {
    if len(s) != len(t) {
        return false // cheap early exit
    }

    var count [26]int
    for _, ch := range s {
        count[ch-'a']++ // count up
    }
    for _, ch := range t {
        count[ch-'a']--
        if count[ch-'a'] < 0 {
            return false // extra ch → fail fast
        }
    }
    return true // same length + never negative ⇒ all zeros
}

// isAnagram("anagram", "nagaram") → true
`,
  },
  leetcode: [
    {
      num: 242,
      title: "Valid Anagram",
      diff: "easy",
      url: "https://leetcode.com/problems/valid-anagram/",
    },
    {
      num: 383,
      title: "Ransom Note",
      diff: "easy",
      url: "https://leetcode.com/problems/ransom-note/",
    },
    {
      num: 49,
      title: "Group Anagrams",
      diff: "medium",
      url: "https://leetcode.com/problems/group-anagrams/",
    },
    {
      num: 438,
      title: "Find All Anagrams in a String",
      diff: "medium",
      url: "https://leetcode.com/problems/find-all-anagrams-in-a-string/",
    },
    {
      num: 567,
      title: "Permutation in String",
      diff: "medium",
      url: "https://leetcode.com/problems/permutation-in-string/",
    },
  ],
  generateSteps,
} satisfies Topic;
