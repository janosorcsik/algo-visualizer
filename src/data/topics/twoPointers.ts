import type { ArrayState } from "../../components/visualizers/states";
import type { ArrayStep, Topic } from "../../types";
import { get } from "../../lib/get";
const INPUT = [1, 3, 4, 6, 8, 11, 13];
const TARGET = 15;

function generateSteps(): ArrayStep[] {
  const steps: ArrayStep[] = [];
  const a = INPUT;
  let l = 0;
  let r = a.length - 1;

  steps.push({
    values: a,
    pointers: { L: l, R: r },
    aux: [{ label: "target", value: TARGET }],
    message: `Searching a sorted array for two numbers that sum to ${TARGET}. Pointers start at both ends.`,
  });

  while (l < r) {
    const sum = get(a, l) + get(a, r);
    const discarded: Record<number, ArrayState> = {};
    for (let i = 0; i < l; i++) discarded[i] = "discarded";
    for (let i = r + 1; i < a.length; i++) discarded[i] = "discarded";

    if (sum === TARGET) {
      steps.push({
        values: a,
        pointers: { L: l, R: r },
        states: { ...discarded, [l]: "found", [r]: "found" },
        aux: [
          { label: "sum", value: `${a[l]} + ${a[r]} = ${sum}` },
          { label: "target", value: TARGET },
        ],
        message: `Found! ${a[l]} + ${a[r]} = ${TARGET}. Indices: [${l}, ${r}].`,
      });
      return steps;
    }

    if (sum < TARGET) {
      steps.push({
        values: a,
        pointers: { L: l, R: r },
        states: { ...discarded, [l]: "current", [r]: "current" },
        aux: [
          { label: "sum", value: `${a[l]} + ${a[r]} = ${sum}` },
          { label: "target", value: TARGET },
        ],
        message: `${a[l]} + ${a[r]} = ${sum} < ${TARGET}, too small → L moves right. (${a[l]} is eliminated along with all its possible pairs.)`,
      });
      l++;
    } else {
      steps.push({
        values: a,
        pointers: { L: l, R: r },
        states: { ...discarded, [l]: "current", [r]: "current" },
        aux: [
          { label: "sum", value: `${a[l]} + ${a[r]} = ${sum}` },
          { label: "target", value: TARGET },
        ],
        message: `${a[l]} + ${a[r]} = ${sum} > ${TARGET}, too large → R moves left. (${a[r]} is eliminated along with all its possible pairs.)`,
      });
      r--;
    }
  }

  steps.push({
    values: a,
    pointers: {},
    message: "Pointers met, no valid pair found.",
  });
  return steps;
}

export default {
  id: "two-pointers",
  category: "Array Patterns",
  title: "Two Pointers",
  subtitle:
    "Two Sum in a sorted array, with one pointer moving in from each end",
  complexity: [
    { operation: "Pair sum (sorted array)", time: "O(n)", space: "O(1)" },
    { operation: "Container with most water", time: "O(n)", space: "O(1)" },
    {
      operation: "Triple sum (two pointers + loop)",
      time: "O(n²)",
      space: "O(1)",
    },
  ],
  viz: "array",
  description: [
    "The <b>two pointers</b> technique uses two indices that typically move inward from both ends of the array. In a sorted array, after each comparison we can definitively rule out one pointer's current element: if the sum is too small, the left element cannot form a valid pair with anything (everything to the right of the right pointer is already eliminated); if too large, the right element is eliminated.",
    "This way the search space shrinks with each step, and we find the answer in <b>O(n)</b> time with O(1) extra space. No hash map needed.",
    "<b>When to use?</b> Searching for pairs/triples in a sorted array, palindrome checking, container problems, in-place array manipulation.",
  ],
  code: {
    javascript: `
function twoSumSorted(numbers, target) {
  let left = 0, right = numbers.length - 1;

  while (left < right) {
    const sum = numbers[left] + numbers[right];
    // LeetCode 167 expects 1-based indices: return [left + 1, right + 1].
    if (sum === target) return [left, right];
    if (sum < target) left++;   // too small → left element eliminated
    else right--;               // too large → right element eliminated
  }
  return [-1, -1];
}
`,
    csharp: `
public int[] TwoSumSorted(int[] numbers, int target) {
    int left = 0, right = numbers.Length - 1;

    while (left < right) {
        int sum = numbers[left] + numbers[right];
        // LeetCode 167 expects 1-based indices: return new[] { left + 1, right + 1 };
        if (sum == target) return new[] { left, right };
        if (sum < target) left++;   // too small → left element eliminated
        else right--;               // too large → right element eliminated
    }
    return new[] { -1, -1 };
}
`,
    go: `
func twoSumSorted(numbers []int, target int) []int {
    left, right := 0, len(numbers)-1

    for left < right {
        sum := numbers[left] + numbers[right]
        switch {
        case sum == target:
            // LeetCode 167 expects 1-based indices: left + 1, right + 1.
            return []int{left, right}
        case sum < target:
            left++ // too small → left element eliminated
        default:
            right-- // too large → right element eliminated
        }
    }
    return []int{-1, -1}
}
`,
  },
  leetcode: [
    {
      num: 167,
      title: "Two Sum II - Input Array Is Sorted",
      diff: "medium",
      url: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
    },
    {
      num: 125,
      title: "Valid Palindrome",
      diff: "easy",
      url: "https://leetcode.com/problems/valid-palindrome/",
    },
    {
      num: 11,
      title: "Container With Most Water",
      diff: "medium",
      url: "https://leetcode.com/problems/container-with-most-water/",
    },
    {
      num: 15,
      title: "3Sum",
      diff: "medium",
      url: "https://leetcode.com/problems/3sum/",
    },
    {
      num: 283,
      title: "Move Zeroes",
      diff: "easy",
      url: "https://leetcode.com/problems/move-zeroes/",
    },
    {
      num: 42,
      title: "Trapping Rain Water",
      diff: "hard",
      url: "https://leetcode.com/problems/trapping-rain-water/",
    },
  ],
  generateSteps,
} satisfies Topic;
