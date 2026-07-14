const INPUT = ["(", "[", "{", "}", "]", ")", "(", ")"];
const PAIRS = { ")": "(", "]": "[", "}": "{" };

function generateSteps() {
  const steps = [];
  const s = INPUT;
  const stack = [];
  const matched = {};

  const snap = (pos, message, extra = {}) => {
    steps.push({
      input: s,
      pos,
      stack: [...stack],
      states: { ...matched, ...extra },
      aux: [{ label: "stack size", value: stack.length }],
      message,
    });
  };

  snap(
    -1,
    "Valid Parentheses: opening bracket → push onto the stack; closing bracket → the top of the stack must be its matching pair.",
  );

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (!PAIRS[ch]) {
      stack.push(ch);
      snap(i, `'${ch}' is an opening bracket → push onto the stack.`);
    } else {
      const top = stack[stack.length - 1];
      if (top === PAIRS[ch]) {
        snap(
          i,
          `'${ch}' is a closing bracket. Top of stack is '${top}' — it’s the matching pair! Pop.`,
        );
        stack.pop();
        matched[i] = "found";
        // find its pair for highlighting
        for (let j = i - 1; j >= 0; j--) {
          if (s[j] === PAIRS[ch] && !matched[j]) {
            matched[j] = "found";
            break;
          }
        }
        snap(i, `Pair closed, stack size: ${stack.length}.`);
      } else {
        snap(
          i,
          `'${ch}' is a closing bracket, but the top of the stack is '${top ?? "empty"}' → invalid!`,
          { [i]: "bad" },
        );
        return steps;
      }
    }
  }

  steps.push({
    input: s,
    pos: -1,
    stack: [...stack],
    states: { ...matched },
    aux: [{ label: "stack size", value: stack.length }],
    message:
      stack.length === 0
        ? "Reached the end of the string and the stack is empty → parentheses are VALID."
        : "Reached the end of the string, but the stack is not empty → invalid.",
  });
  return steps;
}

export default {
  id: "stack-parentheses",
  category: "Stack Patterns",
  title: "Stack – Parentheses Matching",
  subtitle: "Valid Parentheses – LIFO stack in action",
  badges: ["LIFO", "Push / Pop O(1)"],
  time: "O(n)",
  space: "O(n)",
  complexity: [
    { operation: "Push", time: "O(1)", space: "O(1)" },
    { operation: "Pop", time: "O(1)", space: "O(1)" },
    { operation: "Peek / Top", time: "O(1)", space: "O(1)" },
    { operation: "Search", time: "O(n)", space: "O(1)" },
  ],
  patterns: ["Monotonic Stack", "Matching / Nesting", "Iterative DFS"],
  viz: "stack",
  description: [
    'A <b>stack</b> is a LIFO data structure: we always access the last inserted element (<code>push</code>, <code>pop</code>, <code>peek</code> — all O(1)). Perfect for any "most recently opened thing" type of problem.',
    "In parentheses matching, every opening bracket is pushed onto the stack; for a closing bracket, the top of the stack must be <i>exactly its matching pair</i>. The string is valid if the stack is empty at the end.",
    '<b>Useful reformulation:</b> a bracket string can be seen as a "mountain range plot" — opening: up, closing: down. Valid if it never goes below 0 and ends at 0. <b>Related pattern:</b> the <i>monotonic stack</i> (Daily Temperatures, Largest Rectangle) — we keep the stack in sorted order using pops.',
  ],
  code: {
    javascript: `
function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];

  for (const ch of s) {
    if (!(ch in pairs)) {
      stack.push(ch);              // opening → push
    } else if (stack.pop() !== pairs[ch]) {
      return false;                // wrong pair or empty stack
    }
  }
  return stack.length === 0;       // did every opening get closed?
}
`,
    csharp: `
public bool IsValid(string s) {
    var pairs = new Dictionary<char, char> {
        [')'] = '(', [']'] = '[', ['}'] = '{'
    };
    var stack = new Stack<char>();

    foreach (char ch in s) {
        if (!pairs.ContainsKey(ch)) {
            stack.Push(ch);          // opening → push
        } else if (stack.Count == 0 || stack.Pop() != pairs[ch]) {
            return false;            // wrong pair or empty stack
        }
    }
    return stack.Count == 0;         // did every opening get closed?
}
`,
    go: `
func isValid(s string) bool {
    pairs := map[rune]rune{')': '(', ']': '[', '}': '{'}
    stack := []rune{}

    for _, ch := range s {
        open, isCloser := pairs[ch]
        if !isCloser {
            stack = append(stack, ch) // opening → push
            continue
        }
        if len(stack) == 0 || stack[len(stack)-1] != open {
            return false // wrong pair or empty stack
        }
        stack = stack[:len(stack)-1] // pop
    }
    return len(stack) == 0 // did every opening get closed?
}
`,
  },
  leetcode: [
    {
      num: 20,
      title: "Valid Parentheses",
      diff: "easy",
      url: "https://leetcode.com/problems/valid-parentheses/",
    },
    {
      num: 155,
      title: "Min Stack",
      diff: "medium",
      url: "https://leetcode.com/problems/min-stack/",
    },
    {
      num: 739,
      title: "Daily Temperatures (monotonic stack)",
      diff: "medium",
      url: "https://leetcode.com/problems/daily-temperatures/",
    },
    {
      num: 150,
      title: "Evaluate Reverse Polish Notation",
      diff: "medium",
      url: "https://leetcode.com/problems/evaluate-reverse-polish-notation/",
    },
    {
      num: 84,
      title: "Largest Rectangle in Histogram",
      diff: "hard",
      url: "https://leetcode.com/problems/largest-rectangle-in-histogram/",
    },
    {
      num: 32,
      title: "Longest Valid Parentheses",
      diff: "hard",
      url: "https://leetcode.com/problems/longest-valid-parentheses/",
    },
  ],
  generateSteps,
};
