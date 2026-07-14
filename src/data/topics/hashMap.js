const BUCKETS = 5;
const INSERTS = [12, 7, 22, 9, 5];

function generateSteps() {
  const steps = [];
  const buckets = Array.from({ length: BUCKETS }, () => []);

  const snap = (extra) => {
    steps.push({
      buckets: buckets.map((b) => [...b]),
      activeBucket: null,
      states: {},
      hashLine: null,
      message: "",
      ...extra,
    });
  };

  snap({
    message: "5-bucket hash map with chaining. Insertions: 12, 7, 22, 9, 5.",
  });

  // Insertions
  for (const key of INSERTS) {
    const h = key % BUCKETS;
    const line = `hash(${key}) = ${key} % ${BUCKETS} = ${h}`;
    if (buckets[h].length > 0) {
      const bad = {};
      buckets[h].forEach((_, i) => {
        bad[`${h}-${i}`] = "bad";
      });
      snap({
        activeBucket: h,
        states: bad,
        hashLine: line,
        message: `Collision! Bucket ${h} is already occupied: [${buckets[h].join(", ")}].`,
      });
      buckets[h].push(key);
      snap({
        activeBucket: h,
        states: { [`${h}-${buckets[h].length - 1}`]: "active" },
        hashLine: line,
        message: `Chaining: ${key} is appended to the end of bucket ${h}'s chain.`,
      });
    } else {
      snap({
        activeBucket: h,
        hashLine: line,
        message: `${line} — bucket ${h} is empty.`,
      });
      buckets[h].push(key);
      snap({
        activeBucket: h,
        states: { [`${h}-0`]: "active" },
        hashLine: line,
        message: `${key} inserted into bucket ${h}.`,
      });
    }
  }

  // Search: get(22)
  const sh = 22 % BUCKETS;
  const searchLine = `hash(22) = 22 % ${BUCKETS} = ${sh}`;
  snap({
    activeBucket: sh,
    hashLine: searchLine,
    message: `get(22): hash points to bucket ${sh} — traversing the chain.`,
  });
  for (let i = 0; i < buckets[sh].length; i++) {
    const v = buckets[sh][i];
    if (v === 22) {
      snap({
        activeBucket: sh,
        states: { [`${sh}-${i}`]: "done" },
        hashLine: searchLine,
        message: `22 found at position ${i + 1} in the chain!`,
      });
      break;
    }
    snap({
      activeBucket: sh,
      states: { [`${sh}-${i}`]: "current" },
      hashLine: searchLine,
      message: `${v} ≠ 22 — continue along the chain.`,
    });
  }

  // Deletion: delete(7)
  const dh = 7 % BUCKETS;
  const delLine = `hash(7) = 7 % ${BUCKETS} = ${dh}`;
  snap({
    activeBucket: dh,
    states: { [`${dh}-0`]: "current" },
    hashLine: delLine,
    message: `delete(7): searching the chain — ${buckets[dh][0]} ≠ 7, continue.`,
  });
  const di = buckets[dh].indexOf(7);
  snap({
    activeBucket: dh,
    states: { [`${dh}-${di}`]: "bad" },
    hashLine: delLine,
    message: "7 found — removing it from the chain.",
  });
  buckets[dh].splice(di, 1);
  snap({
    activeBucket: dh,
    message: `7 deleted, chain closes: [${buckets[dh].join(", ")}].`,
  });

  snap({
    message: "Average O(1): with a good hash function the chains remain short.",
  });

  return steps;
}

export default {
  id: "hash-map",
  category: "Data Structures",
  title: "Hash Map",
  subtitle: "Key–value store with a hash function – O(1) average operations",
  badges: ["O(1) average", "chaining"],
  time: "O(1) average",
  space: "O(n)",
  viz: "hash",
  buckets: BUCKETS,
  complexity: [
    { operation: "Insert", time: "O(1) average", space: "O(1)" },
    { operation: "Search", time: "O(1) average", space: "O(1)" },
    { operation: "Delete", time: "O(1) average", space: "O(1)" },
    { operation: "Worst case (all collisions)", time: "O(n)", space: "O(n)" },
  ],
  patterns: ["Complement Lookup", "Frequency Count", "Grouping"],
  description: [
    "A <b>hash map</b> computes an integer hash from the key, then maps it to an array index (<b>bucket</b>) — here <code>hash(k) = k % 5</code>. With a good hash function and a load factor below ~0.75, the average chain length stays around 1, so operations are <b>expected O(1)</b>.",
    "<b>Collisions are unavoidable</b> (pigeonhole principle); they are handled by <b>chaining</b> (a list per bucket — what you see here) or <b>open addressing</b> (probing within the array). Go’s map historically used 8-slot buckets with chained overflow buckets; since Go 1.24 it uses a Swiss-table layout (8-slot groups with control-word probing).",
    "The most common interview pattern is <b>complement lookup</b>: store what you are looking for ahead of time, then check its existence in O(1) as you scan. This turns O(n²) naive solutions into O(n) — <b>Two Sum</b> is the classic example.",
    "A hash map is <b>unordered</b>: if sorted keys are needed, use a tree-based map (C# <code>SortedDictionary</code>). Frequency counting, anagram grouping, duplicate detection — all three are naturally solved with a hash map.",
  ],
  code: {
    javascript: `
// HashMap: insert, search, delete — two-sum example
function twoSum(nums, target) {
  const seen = new Map(); // value → index
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}

// Frequency counting
function frequencyCount(s) {
  const freq = new Map();
  for (const c of s) {
    freq.set(c, (freq.get(c) ?? 0) + 1);
  }
  return freq;
}

const result = twoSum([2, 7, 11, 15], 9); // [0, 1]
`,
    csharp: `
// HashMap: insert, search, delete — two-sum example
int[] TwoSum(int[] nums, int target) {
    var map = new Dictionary<int, int>(); // value → index
    for (int i = 0; i < nums.Length; i++) {
        int complement = target - nums[i];
        if (map.TryGetValue(complement, out int j))
            return [j, i];
        map[nums[i]] = i;
    }
    return [];
}

// Frequency counting
var freq = new Dictionary<char, int>();
foreach (char c in "hello world") {
    freq[c] = freq.GetValueOrDefault(c, 0) + 1;
}

int[] result = TwoSum([2, 7, 11, 15], 9); // [0, 1]
`,
    go: `
// HashMap: insert, search, delete — two-sum example
func twoSum(nums []int, target int) []int {
    seen := make(map[int]int) // value → index
    for i, n := range nums {
        complement := target - n
        if j, ok := seen[complement]; ok {
            return []int{j, i}
        }
        seen[n] = i
    }
    return nil
}

// Frequency counting
func frequencyCount(s string) map[rune]int {
    freq := make(map[rune]int)
    for _, c := range s {
        freq[c]++
    }
    return freq
}
`,
  },
  leetcode: [
    {
      num: 1,
      title: "Two Sum",
      diff: "easy",
      url: "https://leetcode.com/problems/two-sum/",
    },
    {
      num: 217,
      title: "Contains Duplicate",
      diff: "easy",
      url: "https://leetcode.com/problems/contains-duplicate/",
    },
    {
      num: 49,
      title: "Group Anagrams",
      diff: "medium",
      url: "https://leetcode.com/problems/group-anagrams/",
    },
    {
      num: 128,
      title: "Longest Consecutive Sequence",
      diff: "medium",
      url: "https://leetcode.com/problems/longest-consecutive-sequence/",
    },
    {
      num: 560,
      title: "Subarray Sum Equals K",
      diff: "medium",
      url: "https://leetcode.com/problems/subarray-sum-equals-k/",
    },
    {
      num: 76,
      title: "Minimum Window Substring",
      diff: "hard",
      url: "https://leetcode.com/problems/minimum-window-substring/",
    },
  ],
  generateSteps,
};
