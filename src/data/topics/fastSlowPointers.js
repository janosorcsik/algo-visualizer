const VALUES = [3, 7, 1, 9, 5, 2, 8];

function generateSteps() {
  const steps = [];
  const n = VALUES.length;
  const states = {};
  let slow = 0;
  let fast = 0;
  let iter = 0;

  const snap = (message) => {
    steps.push({
      nodes: [...VALUES],
      arrows: Array(n - 1).fill("next"),
      pointers: { slow, fast },
      states: { ...states },
      aux: [{ label: "steps", value: iter }],
      message,
    });
  };

  states[slow] = "curr";
  snap(
    "Two pointers start from the head: slow moves +1, fast moves +2 nodes per round.",
  );

  // Classic condition: while (fast && fast.next) – on array: fast < n - 1
  while (fast < n - 1) {
    delete states[slow];
    slow += 1;
    fast = Math.min(fast + 2, n - 1);
    iter += 1;
    states[slow] = "curr";
    snap(
      `Round ${iter}: slow → ${VALUES[slow]} (idx ${slow}), fast → ${VALUES[fast]} (idx ${fast}).`,
    );
  }

  snap(
    "fast has reached the end of the list (fast.next = null), so the loop stops.",
  );

  states[slow] = "found";
  snap(
    `slow is at the middle element: ${VALUES[slow]} (idx ${slow}). Single pass, O(1) space.`,
  );
  return steps;
}

export default {
  id: "fast-slow-pointers",
  category: "Linked Lists",
  title: "Fast & Slow Pointers",
  subtitle: "Middle of the Linked List – finding the middle in a single pass",
  badges: ["slow +1 / fast +2", "Floyd’s Cycle Detection"],
  complexity: [
    { operation: "Cycle detection", time: "O(n)", space: "O(1)" },
    { operation: "Cycle start", time: "O(n)", space: "O(1)" },
    { operation: "Find middle element", time: "O(n)", space: "O(1)" },
  ],
  patterns: ["Fast & Slow Pointers", "Floyd’s Cycle Detection"],
  viz: "linkedlist",
  description: [
    "The <b>fast/slow pointer</b> technique runs two pointers over the same list at different speeds: <code>slow</code> moves one step and <code>fast</code> moves two steps per round. By the time <code>fast</code> reaches the end of the list, <code>slow</code> is exactly at the <b>middle</b> — without counting the length or making a second pass.",
    'The other main use case is <b>cycle detection (Floyd, "tortoise and hare")</b>: if the list has a loop, the fast pointer never reaches the end but instead <b>catches up</b> to the slow one. If they meet → there is a cycle; if <code>fast</code> reaches <code>null</code> → there is none.',
    'Why are they guaranteed to meet? Inside the cycle, <code>fast</code> reduces the distance between them by <b>1 per round</b> (2 − 1 = 1), so it cannot "jump over" <code>slow</code>. Bonus (LC 142): after they meet, two pointers started from the head and the meeting point will converge exactly at the <b>start of the cycle</b>.',
  ],
  code: {
    javascript: `
function middleNode(head) {
  let slow = head;
  let fast = head;

  // while fast can take two steps
  while (fast !== null && fast.next !== null) {
    slow = slow.next;      // +1 step
    fast = fast.next.next; // +2 steps
  }
  return slow; // the middle of the list
}

// Cycle detection (Floyd): if slow === fast somewhere, there is a cycle.
`,
    csharp: `
public ListNode MiddleNode(ListNode head) {
    ListNode slow = head;
    ListNode fast = head;

    // while fast can take two steps
    while (fast != null && fast.next != null) {
        slow = slow.next;      // +1 step
        fast = fast.next.next; // +2 steps
    }
    return slow; // the middle of the list
}
`,
    go: `
type ListNode struct {
    Val  int
    Next *ListNode
}

func middleNode(head *ListNode) *ListNode {
    slow, fast := head, head

    // while fast can take two steps
    for fast != nil && fast.Next != nil {
        slow = slow.Next      // +1 step
        fast = fast.Next.Next // +2 steps
    }
    return slow // the middle of the list
}
`,
  },
  leetcode: [
    {
      num: 876,
      title: "Middle of the Linked List",
      diff: "easy",
      url: "https://leetcode.com/problems/middle-of-the-linked-list/",
    },
    {
      num: 141,
      title: "Linked List Cycle",
      diff: "easy",
      url: "https://leetcode.com/problems/linked-list-cycle/",
    },
    {
      num: 142,
      title: "Linked List Cycle II",
      diff: "medium",
      url: "https://leetcode.com/problems/linked-list-cycle-ii/",
    },
    {
      num: 234,
      title: "Palindrome Linked List",
      diff: "easy",
      url: "https://leetcode.com/problems/palindrome-linked-list/",
    },
    {
      num: 287,
      title: "Find the Duplicate Number",
      diff: "medium",
      url: "https://leetcode.com/problems/find-the-duplicate-number/",
    },
    {
      num: 202,
      title: "Happy Number",
      diff: "easy",
      url: "https://leetcode.com/problems/happy-number/",
    },
  ],
  generateSteps,
};
