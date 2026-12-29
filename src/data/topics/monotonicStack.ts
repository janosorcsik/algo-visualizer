import type { StackStep, Topic } from "../../types";
import type { StackInputState } from "../../components/visualizers/states";
import { get } from "../../lib/get";
const TEMPS = [73, 74, 75, 71, 69, 72, 76, 73];

function generateSteps(): StackStep[] {
  const steps: StackStep[] = [];
  const temps = TEMPS;
  const n = temps.length;
  const answer = new Array<number>(n).fill(0);
  const stack: number[] = []; // stores indices
  const resolved: Record<number, StackInputState> = {}; // input index -> state

  const snap = (pos: number, message: string) => {
    steps.push({
      input: temps,
      pos,
      stack: stack.map((idx) => `${idx}:${temps[idx]}`),
      states: { ...resolved },
      aux: [
        { label: "answer", value: `[${answer.join(",")}]` },
        { label: "stack size", value: stack.length },
      ],
      message,
    });
  };

  snap(
    -1,
    "Daily Temperatures: how many days until a warmer day? The stack holds indices with non-increasing temperatures.",
  );

  for (let i = 0; i < n; i++) {
    while (
      stack.length > 0 &&
      get(temps, get(stack, stack.length - 1)) < get(temps, i)
    ) {
      const j = stack.pop()!;
      answer[j] = i - j;
      resolved[j] = "done";
      snap(
        i,
        `${temps[i]} > ${temps[j]} (index ${j}) → pop! answer[${j}] = ${i} − ${j} = ${i - j}.`,
      );
    }
    stack.push(i);
    snap(
      i,
      stack.length === 1
        ? `Stack is empty → push ${i}:${temps[i]}; it is now the only (and warmest) element.`
        : `${temps[i]} ≤ ${get(temps, get(stack, stack.length - 2))} → push ${i}:${temps[i]}, the stack remains non-increasing.`,
    );
  }

  for (const j of stack) resolved[j] = "done";
  snap(
    -1,
    `Done! Indices still in the stack never get a warmer day → 0. Answer: [${answer.join(",")}].`,
  );

  return steps;
}

export default {
  id: "monotonic-stack",
  category: "Stacks & Queues",
  title: "Monotonic Stack",
  subtitle: "Daily Temperatures: finding the next greater element",
  complexity: [
    { operation: "Next greater element", time: "O(n)", space: "O(n)" },
    { operation: "Naive pairwise search", time: "O(n²)", space: "O(1)" },
  ],
  viz: "stack",
  description: [
    'A <b>monotonic stack</b> is a stack whose elements are always sorted (here: non-increasing temperatures, because equal values stay on the stack). If a new element would violate the ordering, we <code>pop</code> until order is restored. At each pop, <i>the new element</i> is exactly the "next greater" of the popped element.',
    "We store <b>indices</b> in the stack because the answer needs a distance: <code>answer[j] = i − j</code>. Since each index enters and leaves at most once, the runtime is O(n) despite the inner while loop.",
    '<b>When to use?</b> For "next/previous greater or smaller element" problems: largest rectangle in histogram (84), trapping rain water (42), online stock span (901). With an increasing stack you get the "next smaller" instead.',
  ],
  code: {
    javascript: `
function dailyTemperatures(temps) {
  const answer = new Array(temps.length).fill(0);
  const stack = []; // indices, with non-increasing temperatures

  for (let i = 0; i < temps.length; i++) {
    // Resolve all colder days now: i is their "warmer day".
    while (stack.length > 0 && temps[stack[stack.length - 1]] < temps[i]) {
      const j = stack.pop();
      answer[j] = i - j;
    }
    stack.push(i);
  }
  return answer; // remaining ones stay 0
}
`,
    csharp: `
public int[] DailyTemperatures(int[] temps) {
    var answer = new int[temps.Length];
    var stack = new Stack<int>(); // indices, with non-increasing temperatures

    for (int i = 0; i < temps.Length; i++) {
        // Resolve all colder days now: i is their "warmer day".
        while (stack.Count > 0 && temps[stack.Peek()] < temps[i]) {
            int j = stack.Pop();
            answer[j] = i - j;
        }
        stack.Push(i);
    }
    return answer; // remaining ones stay 0
}
`,
    go: `
func dailyTemperatures(temps []int) []int {
    answer := make([]int, len(temps))
    stack := []int{} // indices, with non-increasing temperatures

    for i := 0; i < len(temps); i++ {
        // Resolve all colder days now: i is their "warmer day".
        for len(stack) > 0 && temps[stack[len(stack)-1]] < temps[i] {
            j := stack[len(stack)-1]
            stack = stack[:len(stack)-1]
            answer[j] = i - j
        }
        stack = append(stack, i)
    }
    return answer // remaining ones stay 0
}
`,
  },
  leetcode: [
    {
      num: 739,
      title: "Daily Temperatures",
      diff: "medium",
      url: "https://leetcode.com/problems/daily-temperatures/",
    },
    {
      num: 496,
      title: "Next Greater Element I",
      diff: "easy",
      url: "https://leetcode.com/problems/next-greater-element-i/",
    },
    {
      num: 84,
      title: "Largest Rectangle in Histogram",
      diff: "hard",
      url: "https://leetcode.com/problems/largest-rectangle-in-histogram/",
    },
    {
      num: 42,
      title: "Trapping Rain Water",
      diff: "hard",
      url: "https://leetcode.com/problems/trapping-rain-water/",
    },
    {
      num: 901,
      title: "Online Stock Span",
      diff: "medium",
      url: "https://leetcode.com/problems/online-stock-span/",
    },
    {
      num: 907,
      title: "Sum of Subarray Minimums",
      diff: "medium",
      url: "https://leetcode.com/problems/sum-of-subarray-minimums/",
    },
  ],
  generateSteps,
} satisfies Topic;
