const INPUT = ["a", "b", "c", "b", "d", "e", "b", "f"];

function generateSteps() {
  const steps = [];
  const s = INPUT;
  const seen = new Map();
  let left = 0;
  let best = 0;
  let bestRange = null;

  steps.push({
    values: s,
    pointers: { L: 0, R: 0 },
    window: [0, 0],
    aux: [{ label: "max length", value: 0 }],
    message:
      "Goal: find the longest substring without repeating characters. L and R start at index 0.",
  });

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (seen.has(ch) && seen.get(ch) >= left) {
      const dupAt = seen.get(ch);
      steps.push({
        values: s,
        pointers: { L: left, R: right },
        window: [left, right],
        states: { [right]: "bad", [dupAt]: "bad" },
        aux: [{ label: "max length", value: best }],
        message: `Conflict: '${ch}' already exists in the window (index ${dupAt}). We need to shrink the window.`,
      });
      left = dupAt + 1;
      steps.push({
        values: s,
        pointers: { L: left, R: right },
        window: [left, right],
        aux: [{ label: "max length", value: best }],
        message: `L jumps past the duplicate: L = ${left}. The window is valid again.`,
      });
    }
    seen.set(ch, right);
    const len = right - left + 1;
    if (len > best) {
      best = len;
      bestRange = [left, right];
      steps.push({
        values: s,
        pointers: { L: left, R: right },
        window: [left, right],
        states: Object.fromEntries(
          Array.from({ length: len }, (_, i) => [left + i, "found"]),
        ),
        aux: [{ label: "max length", value: best }],
        message: `R = ${right}: '${ch}' enters the window. New maximum: window of length ${best}!`,
      });
    } else {
      steps.push({
        values: s,
        pointers: { L: left, R: right },
        window: [left, right],
        aux: [{ label: "max length", value: best }],
        message: `R = ${right}: '${ch}' enters the window. Window size: ${len} (max: ${best}).`,
      });
    }
  }

  steps.push({
    values: s,
    pointers: {},
    window: bestRange,
    states: Object.fromEntries(
      Array.from({ length: best }, (_, i) => [bestRange[0] + i, "found"]),
    ),
    aux: [{ label: "max length", value: best }],
    message: `Done! The longest substring without repeating characters has length: ${best} ("${s.slice(bestRange[0], bestRange[1] + 1).join("")}").`,
  });

  return steps;
}

export default {
  id: "sliding-window",
  category: "Array Patterns",
  title: "Sliding Window (Variable)",
  subtitle: "Sliding Window – longest substring without repeating characters",
  badges: ["O(n) in one pass", "Variable-size window"],
  time: "O(n)",
  space: "O(min(n, alphabet))",
  complexity: [
    { operation: "Fixed-size window", time: "O(n)", space: "O(1)" },
    {
      operation: "Variable window (with map)",
      time: "O(n)",
      space: "O(k) window state",
    },
    { operation: "Naive (every subarray)", time: "O(n²)", space: "O(1)" },
  ],
  patterns: ["Fixed Window", "Variable Window", "At Most K"],
  viz: "array",
  description: [
    "The <b>sliding window</b> technique maintains a contiguous subarray (window) using two pointers: <code>L</code> (left edge) and <code>R</code> (right edge). <code>R</code> expands the window at each step, and when the window becomes invalid (here: duplicate character), <code>L</code> advances until it is valid again.",
    "Since both pointers advance at most <code>n</code> times, the total runtime is <b>O(n)</b> — versus the naive O(n²)/O(n³) solution.",
    '<b>When to use?</b> When the problem asks for the "longest/shortest substring/subarray satisfying some condition". A useful trick: an <i>exactly K</i> count problem can be reduced to <i>at most K</i> − <i>at most K−1</i>.',
  ],
  code: {
    javascript: `
function lengthOfLongestSubstring(s) {
  const lastSeen = new Map();
  let left = 0, best = 0;

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    // If the character is already in the window, shrink the window.
    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {
      left = lastSeen.get(ch) + 1;
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
`,
    csharp: `
public int LengthOfLongestSubstring(string s) {
    var lastSeen = new Dictionary<char, int>();
    int left = 0, best = 0;

    for (int right = 0; right < s.Length; right++) {
        char ch = s[right];
        // If the character is already in the window, shrink the window.
        if (lastSeen.TryGetValue(ch, out int idx) && idx >= left) {
            left = idx + 1;
        }
        lastSeen[ch] = right;
        best = Math.Max(best, right - left + 1);
    }
    return best;
}
`,
    go: `
func lengthOfLongestSubstring(s string) int {
    lastSeen := make(map[byte]int)
    left, best := 0, 0

    for right := 0; right < len(s); right++ {
        ch := s[right]
        // If the character is already in the window, shrink the window.
        if idx, ok := lastSeen[ch]; ok && idx >= left {
            left = idx + 1
        }
        lastSeen[ch] = right
        if right-left+1 > best {
            best = right - left + 1
        }
    }
    return best
}
`,
  },
  leetcode: [
    {
      num: 3,
      title: "Longest Substring Without Repeating Characters",
      diff: "medium",
      url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    },
    {
      num: 209,
      title: "Minimum Size Subarray Sum",
      diff: "medium",
      url: "https://leetcode.com/problems/minimum-size-subarray-sum/",
    },
    {
      num: 424,
      title: "Longest Repeating Character Replacement",
      diff: "medium",
      url: "https://leetcode.com/problems/longest-repeating-character-replacement/",
    },
    {
      num: 643,
      title: "Maximum Average Subarray I",
      diff: "easy",
      url: "https://leetcode.com/problems/maximum-average-subarray-i/",
    },
    {
      num: 76,
      title: "Minimum Window Substring",
      diff: "hard",
      url: "https://leetcode.com/problems/minimum-window-substring/",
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
