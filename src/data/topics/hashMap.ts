import type { HashStep, Topic } from "../../types";
import type { HashChipState } from "../../components/visualizers/states";
import { get } from "../../lib/get";
const BUCKETS = 5;
const INSERTS = [12, 7, 22, 9, 5];
const SEARCH_KEY = 22;
const DELETE_KEY = 7;

function generateSteps(): HashStep[] {
  const steps: HashStep[] = [];
  const buckets = Array.from({ length: BUCKETS }, (): number[] => []);

  const snap = (extra: Partial<HashStep>) => {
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
    message: `${BUCKETS}-bucket hash map with chaining. Insertions: ${INSERTS.join(", ")}.`,
  });

  // Insertions
  for (const key of INSERTS) {
    const h = key % BUCKETS;
    const line = `hash(${key}) = ${key} % ${BUCKETS} = ${h}`;
    const chain = get(buckets, h);
    if (chain.length > 0) {
      const bad: Record<string, HashChipState> = {};
      chain.forEach((_, i) => {
        bad[`${h}-${i}`] = "bad";
      });
      snap({
        activeBucket: h,
        states: bad,
        hashLine: line,
        message: `Collision! Bucket ${h} is already occupied: [${chain.join(", ")}].`,
      });
      chain.push(key);
      snap({
        activeBucket: h,
        states: { [`${h}-${chain.length - 1}`]: "active" },
        hashLine: line,
        message: `Chaining: ${key} is appended to the end of bucket ${h}'s chain.`,
      });
    } else {
      snap({
        activeBucket: h,
        hashLine: line,
        message: `${line}: bucket ${h} is empty.`,
      });
      chain.push(key);
      snap({
        activeBucket: h,
        states: { [`${h}-0`]: "active" },
        hashLine: line,
        message: `${key} inserted into bucket ${h}.`,
      });
    }
  }

  // Search: get(SEARCH_KEY)
  const sh = SEARCH_KEY % BUCKETS;
  const searchLine = `hash(${SEARCH_KEY}) = ${SEARCH_KEY} % ${BUCKETS} = ${sh}`;
  snap({
    activeBucket: sh,
    hashLine: searchLine,
    message: `get(${SEARCH_KEY}): hash points to bucket ${sh}. Traversing the chain.`,
  });
  const searchChain = get(buckets, sh);
  const si = searchChain.indexOf(SEARCH_KEY);
  const searched = si === -1 ? searchChain.length : si;
  for (let i = 0; i < searched; i++) {
    snap({
      activeBucket: sh,
      states: { [`${sh}-${i}`]: "current" },
      hashLine: searchLine,
      message: `${get(searchChain, i)} ≠ ${SEARCH_KEY}, continue along the chain.`,
    });
  }
  snap({
    activeBucket: sh,
    states: si === -1 ? {} : { [`${sh}-${si}`]: "done" },
    hashLine: searchLine,
    message:
      si === -1
        ? `End of the chain: ${SEARCH_KEY} is not in the map.`
        : `${SEARCH_KEY} found at position ${si + 1} in the chain!`,
  });

  // Deletion: delete(DELETE_KEY)
  const dh = DELETE_KEY % BUCKETS;
  const delLine = `hash(${DELETE_KEY}) = ${DELETE_KEY} % ${BUCKETS} = ${dh}`;
  const delCall = `delete(${DELETE_KEY}): `;
  const delChain = get(buckets, dh);
  const di = delChain.indexOf(DELETE_KEY);
  const scanned = di === -1 ? delChain.length : di;
  for (let i = 0; i < scanned; i++) {
    snap({
      activeBucket: dh,
      states: { [`${dh}-${i}`]: "current" },
      hashLine: delLine,
      message: `${i === 0 ? `${delCall}searching the chain. ` : ""}${get(delChain, i)} ≠ ${DELETE_KEY}, continue.`,
    });
  }
  if (di === -1) {
    snap({
      activeBucket: dh,
      hashLine: delLine,
      message: `${scanned === 0 ? delCall : ""}${DELETE_KEY} is not in the chain, nothing to delete.`,
    });
  } else {
    snap({
      activeBucket: dh,
      states: { [`${dh}-${di}`]: "bad" },
      hashLine: delLine,
      message: `${di === 0 ? delCall : ""}${DELETE_KEY} found, removing it from the chain.`,
    });
    delChain.splice(di, 1);
    snap({
      activeBucket: dh,
      message: `${DELETE_KEY} deleted, chain closes: [${delChain.join(", ")}].`,
    });
  }

  snap({
    message: "Average O(1): with a good hash function the chains remain short.",
  });

  return steps;
}

export default {
  id: "hash-map",
  category: "Hashing",
  title: "Hash Map",
  subtitle: "Key–value store with a hash function: O(1) average operations",
  viz: "hash",
  buckets: BUCKETS,
  complexity: [
    { operation: "Insert", time: "O(1) average", space: "O(1)" },
    { operation: "Search", time: "O(1) average", space: "O(1)" },
    { operation: "Delete", time: "O(1) average", space: "O(1)" },
    { operation: "Worst case (all collisions)", time: "O(n)", space: "O(1)" },
  ],
  description: [
    "A <b>hash map</b> computes an integer hash from the key, then maps it to an array index (bucket). Here, <code>hash(k) = k % 5</code>. With a good hash function and a load factor below ~0.75, the average chain length stays around 1, so operations are expected O(1). The table itself takes O(n) space for n entries.",
    "Collisions are unavoidable (pigeonhole principle); they are handled by <b>chaining</b> (a list per bucket, as shown here) or open addressing (probing within the array). Go's map historically used 8-slot buckets with chained overflow buckets; since Go 1.24 it uses a Swiss-table layout (8-slot groups with control-word probing).",
    "The most common interview pattern is <b>complement lookup</b>: store what you are looking for ahead of time, then check its existence in O(1) as you scan. This turns naive O(n²) solutions into O(n). Two Sum is the classic example.",
    "A hash map is <b>unordered</b>: if sorted keys are needed, use a tree-based map (C# <code>SortedDictionary</code>). Frequency counting, anagram grouping and duplicate detection are all naturally solved with a hash map.",
  ],
  code: {
    javascript: `
// Hash map with chaining, as in the animation (integer keys ≥ 0)
class ChainedHashMap {
  constructor(size = 5) {
    this.buckets = Array.from({ length: size }, () => []);
  }

  chain(key) {
    return this.buckets[key % this.buckets.length]; // hash(k) = k % size
  }

  set(key, value) {
    const chain = this.chain(key);
    const entry = chain.find((e) => e.key === key);
    if (entry) entry.value = value;   // existing key → overwrite
    else chain.push({ key, value });  // new key → end of the chain
  }

  get(key) {
    const entry = this.chain(key).find((e) => e.key === key);
    return entry ? entry.value : null;
  }

  delete(key) {
    const chain = this.chain(key);
    const i = chain.findIndex((e) => e.key === key);
    if (i === -1) return false;
    chain.splice(i, 1); // unlink from the chain
    return true;
  }
}

// In practice, use the built-in map. Complement lookup: Two Sum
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

twoSum([2, 7, 11, 15], 9); // [0, 1]
`,
    csharp: `
// Hash map with chaining, as in the animation (integer keys ≥ 0)
public class ChainedHashMap {
    private readonly List<(int Key, string Value)>[] buckets;

    public ChainedHashMap(int size = 5) {
        buckets = new List<(int Key, string Value)>[size];
        for (int i = 0; i < size; i++) buckets[i] = new();
    }

    // hash(k) = k % size
    private List<(int Key, string Value)> Chain(int key) =>
        buckets[key % buckets.Length];

    public void Set(int key, string value) {
        var chain = Chain(key);
        int i = chain.FindIndex(e => e.Key == key);
        if (i >= 0) chain[i] = (key, value);  // existing key → overwrite
        else chain.Add((key, value));         // new key → end of the chain
    }

    public string? Get(int key) {
        var chain = Chain(key);
        int i = chain.FindIndex(e => e.Key == key);
        return i >= 0 ? chain[i].Value : null;
    }

    public bool Delete(int key) {
        var chain = Chain(key);
        int i = chain.FindIndex(e => e.Key == key);
        if (i < 0) return false;
        chain.RemoveAt(i); // unlink from the chain
        return true;
    }
}

// In practice, use the built-in map. Complement lookup: Two Sum
public int[] TwoSum(int[] nums, int target) {
    var seen = new Dictionary<int, int>(); // value → index
    for (int i = 0; i < nums.Length; i++) {
        int complement = target - nums[i];
        if (seen.TryGetValue(complement, out int j)) {
            return new[] { j, i };
        }
        seen[nums[i]] = i;
    }
    return new int[0];
}

// Frequency counting
public Dictionary<char, int> FrequencyCount(string s) {
    var freq = new Dictionary<char, int>();
    foreach (char c in s) {
        freq[c] = freq.GetValueOrDefault(c, 0) + 1;
    }
    return freq;
}

// TwoSum(new[] { 2, 7, 11, 15 }, 9) → [0, 1]
`,
    go: `
// Hash map with chaining, as in the animation (integer keys ≥ 0)
type entry struct {
    key   int
    value string
}

type ChainedHashMap struct {
    buckets [][]entry
}

func NewChainedHashMap(size int) *ChainedHashMap {
    return &ChainedHashMap{buckets: make([][]entry, size)}
}

func (m *ChainedHashMap) Set(key int, value string) {
    b := key % len(m.buckets) // hash(k) = k % size
    for i := range m.buckets[b] {
        if m.buckets[b][i].key == key {
            m.buckets[b][i].value = value // existing key → overwrite
            return
        }
    }
    m.buckets[b] = append(m.buckets[b], entry{key, value}) // new key → end of the chain
}

func (m *ChainedHashMap) Get(key int) (string, bool) {
    for _, e := range m.buckets[key%len(m.buckets)] {
        if e.key == key {
            return e.value, true
        }
    }
    return "", false
}

func (m *ChainedHashMap) Delete(key int) bool {
    b := key % len(m.buckets)
    for i, e := range m.buckets[b] {
        if e.key == key {
            m.buckets[b] = append(m.buckets[b][:i], m.buckets[b][i+1:]...) // unlink from the chain
            return true
        }
    }
    return false
}

// In practice, use the built-in map. Complement lookup: Two Sum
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

// twoSum([]int{2, 7, 11, 15}, 9) → [0, 1]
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
} satisfies Topic;
