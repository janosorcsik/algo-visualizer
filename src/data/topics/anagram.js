const S = "anagram";
const T = "nagaram";
const BUCKETS = 5;

const hash = (ch) => (ch.charCodeAt(0) - 97) % BUCKETS;
const hashLineFor = (ch) =>
  `hash('${ch}') = ${ch.charCodeAt(0) - 97} % ${BUCKETS} = ${hash(ch)}`;

function generateSteps() {
  const steps = [];
  // Each bucket holds { ch, cnt } entries; rendered as "a:3" chips.
  const chains = Array.from({ length: BUCKETS }, () => []);

  const render = () => chains.map((c) => c.map((e) => `${e.ch}:${e.cnt}`));
  const snap = (extra) => {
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
    message: `Is "${T}" an anagram of "${S}"? Count the chars of "${S}" UP, then walk "${T}" and count DOWN — every count must land exactly on 0.`,
  });

  // Phase 1: count "anagram" up
  for (const ch of S) {
    const b = hash(ch);
    const line = hashLineFor(ch);
    let i = chains[b].findIndex((e) => e.ch === ch);

    if (i === -1) {
      chains[b].push({ ch, cnt: 1 });
      i = chains[b].length - 1;
      snap({
        activeBucket: b,
        states: { [`${b}-${i}`]: "active" },
        hashLine: line,
        message:
          i > 0
            ? `'${ch}' is new, but bucket ${b} is occupied → chain ${ch}:1 after ${chains[b][0].ch}.`
            : `'${ch}' is new → insert ${ch}:1 into bucket ${b}.`,
      });
    } else {
      chains[b][i].cnt++;
      snap({
        activeBucket: b,
        states: { [`${b}-${i}`]: "active" },
        hashLine: line,
        message: `'${ch}' seen again → increment to ${ch}:${chains[b][i].cnt}.`,
      });
    }
  }

  snap({
    message: `"${S}" counted: a:3, n:1, g:1, r:1, m:1. Now consume with "${T}" — each char must find a POSITIVE count to decrement.`,
  });

  // Phase 2: count "nagaram" down
  for (const ch of T) {
    const b = hash(ch);
    const line = hashLineFor(ch);
    const i = chains[b].findIndex((e) => e.ch === ch);
    // (In the real check: i === -1 or cnt === 0 here would mean "not an anagram".)
    chains[b][i].cnt--;
    const cnt = chains[b][i].cnt;

    snap({
      activeBucket: b,
      states: { [`${b}-${i}`]: cnt === 0 ? "done" : "current" },
      hashLine: line,
      message:
        cnt === 0
          ? `'${ch}' → decrement to ${ch}:0 — this character is now fully matched.`
          : `'${ch}' has a positive count → decrement to ${ch}:${cnt}.`,
    });
  }

  // Finale: every count is zero
  const allDone = {};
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
  category: "Strings",
  title: "Valid Anagram (Char Count)",
  subtitle: "One counter up, the other down — all zeros = anagram",
  badges: ["Count up / count down", "O(n) vs O(n log n) sort"],
  time: "O(n)",
  space: "O(1)",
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
  patterns: ["Frequency Count", "Canonical Form", "Sliding Window + Counts"],
  description: [
    "Two strings are anagrams iff they have identical <b>character frequencies</b>. Instead of sorting both (O(n log n)), keep one counter map: walk the first string <b>incrementing</b>, walk the second <b>decrementing</b>. If a decrement would go below zero — or anything is non-zero at the end — it is not an anagram. One early exit: different lengths can never match.",
    "For lowercase a–z you don’t even need a hash map: a fixed <code>int[26]</code> indexed by <code>ch − 'a'</code> gives <b>O(1) space</b> and no hashing at all. The visualization above uses a real hash map with chaining (‘r’ and ‘m’ collide) to show the general pattern that also works for Unicode.",
    "<b>When to use?</b> The char-count pattern is the workhorse of string problems: <b>grouping</b> anagrams (the sorted string or the count vector is a canonical key, LC 49), <b>sliding-window</b> anagram search (maintain counts as the window moves, LC 438/567), and resource checks like Ransom Note (LC 383). <b>Pitfalls:</b> forgetting the length check, and rebuilding the whole count per window instead of updating it incrementally.",
  ],
  code: {
    javascript: `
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
public bool IsAnagram(string s, string t) {
    if (s.Length != t.Length) return false; // cheap early exit

    var count = new int[26];
    foreach (char ch in s) count[ch - 'a']++; // count up
    foreach (char ch in t) {
        if (--count[ch - 'a'] < 0) return false; // extra ch → fail fast
    }
    return true; // same length + never negative ⇒ all zeros
}
`,
    go: `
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
};
