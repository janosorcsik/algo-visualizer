import type { ArrayState } from "../../components/visualizers/states";
import type { ArrayStep, Topic } from "../../types";
const NUMS = [2, 3, 1, 1, 4];

function generateSteps(): ArrayStep[] {
  const steps: ArrayStep[] = [];
  const nums = NUMS;
  const n = nums.length;
  let farthest = 0;

  const doneUpTo = (i: number): Record<number, ArrayState> =>
    Object.fromEntries(Array.from({ length: i }, (_, k) => [k, "done"]));

  steps.push({
    values: nums,
    pointers: {},
    aux: [{ label: "farthest reachable", value: farthest }],
    message:
      "Jump Game: can we reach the last index? Greedy: track the farthest reachable position.",
  });

  for (const [i, jump] of nums.entries()) {
    if (i > farthest) {
      steps.push({
        values: nums,
        pointers: { i },
        states: { ...doneUpTo(i), [i]: "bad" },
        aux: [{ label: "farthest reachable", value: farthest }],
        message: `i = ${i} > ${farthest}: this index is unreachable. The path is broken.`,
      });
      return steps;
    }

    steps.push({
      values: nums,
      pointers: { i },
      states: { ...doneUpTo(i), [i]: "current" },
      aux: [{ label: "farthest reachable", value: farthest }],
      message: `i = ${i} is reachable (${i} ≤ ${farthest}). From here we can jump ${jump}: i + nums[i] = ${i + jump}.`,
    });

    if (i + jump > farthest) {
      farthest = i + jump;
      steps.push({
        values: nums,
        pointers: { i },
        window: [0, Math.min(farthest, n - 1)],
        states: { ...doneUpTo(i), [i]: "current" },
        aux: [{ label: "farthest reachable", value: farthest }],
        message:
          farthest >= n - 1
            ? `New record: ${farthest}. That reaches the last index (${n - 1})!`
            : `New record: farthest reachable = ${farthest}.`,
      });
    } else {
      steps.push({
        values: nums,
        pointers: { i },
        window: [0, Math.min(farthest, n - 1)],
        states: { ...doneUpTo(i), [i]: "current" },
        aux: [{ label: "farthest reachable", value: farthest }],
        message: `${i} + ${jump} = ${i + jump} does not improve the record (${farthest}).`,
      });
    }

    if (farthest >= n - 1) {
      steps.push({
        values: nums,
        pointers: {},
        window: [0, n - 1],
        states: { ...doneUpTo(i + 1), [n - 1]: "found" },
        aux: [{ label: "farthest reachable", value: farthest }],
        message: `Done! farthest ≥ ${n - 1}, so the last index is within reach and we can stop early → answer: TRUE.`,
      });
      return steps;
    }
  }

  return steps;
}

export default {
  id: "greedy-jump",
  category: "Array Patterns",
  title: "Jump Game (Greedy)",
  subtitle: "Greedy strategy – can we reach the last index?",
  complexity: [
    { operation: "Reachability (Jump Game I)", time: "O(n)", space: "O(1)" },
    { operation: "Minimum jumps (Jump Game II)", time: "O(n)", space: "O(1)" },
    { operation: "Naive DP", time: "O(n²)", space: "O(n)" },
  ],
  viz: "array",
  description: [
    "The <b>greedy</b> strategy makes the locally best choice at every step; for problems with the <i>greedy-choice property</i> (like this one), that choice is provably optimal globally as well. For Jump Game it is enough to track a single value: the <code>farthest reachable</code> index.",
    "Going left to right: if <code>i</code> is beyond the farthest reachable point, we are stuck. Otherwise we update: <code>farthest = max(farthest, i + nums[i])</code>. As soon as <code>farthest ≥ n−1</code>, the last index is reachable and we can stop early.",
    '<b>When to use?</b> When the problem asks about "reachability / minimum steps / maximum reach" and maintaining a running extreme value is enough. Jump Game II (LC 45) is the same with layers: the minimum jump count is computed with BFS-like bands.',
  ],
  code: {
    javascript: `
function canJump(nums) {
  let farthest = 0;

  for (let i = 0; i < nums.length; i++) {
    // If we can't even reach i, we are stuck.
    if (i > farthest) return false;
    farthest = Math.max(farthest, i + nums[i]);
    if (farthest >= nums.length - 1) return true; // the end is within reach
  }
  return true;
}
`,
    csharp: `
public bool CanJump(int[] nums) {
    int farthest = 0;

    for (int i = 0; i < nums.Length; i++) {
        // If we can't even reach i, we are stuck.
        if (i > farthest) return false;
        farthest = Math.Max(farthest, i + nums[i]);
        if (farthest >= nums.Length - 1) return true; // the end is within reach
    }
    return true;
}
`,
    go: `
func canJump(nums []int) bool {
    farthest := 0

    for i := 0; i < len(nums); i++ {
        // If we can't even reach i, we are stuck.
        if i > farthest {
            return false
        }
        if i+nums[i] > farthest {
            farthest = i + nums[i]
        }
        if farthest >= len(nums)-1 {
            return true // the end is within reach
        }
    }
    return true
}
`,
  },
  leetcode: [
    {
      num: 55,
      title: "Jump Game",
      diff: "medium",
      url: "https://leetcode.com/problems/jump-game/",
    },
    {
      num: 45,
      title: "Jump Game II",
      diff: "medium",
      url: "https://leetcode.com/problems/jump-game-ii/",
    },
    {
      num: 134,
      title: "Gas Station",
      diff: "medium",
      url: "https://leetcode.com/problems/gas-station/",
    },
    {
      num: 763,
      title: "Partition Labels",
      diff: "medium",
      url: "https://leetcode.com/problems/partition-labels/",
    },
    {
      num: 452,
      title: "Minimum Number of Arrows to Burst Balloons",
      diff: "medium",
      url: "https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/",
    },
    {
      num: 605,
      title: "Can Place Flowers",
      diff: "easy",
      url: "https://leetcode.com/problems/can-place-flowers/",
    },
  ],
  generateSteps,
} satisfies Topic;
