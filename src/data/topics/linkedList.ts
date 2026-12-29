import type { LinkedListStep, ListArrow, Pointers, Topic } from "../../types";
import type { ListNodeState } from "../../components/visualizers/states";
const VALUES = [1, 2, 3, 4, 5];

function generateSteps(): LinkedListStep[] {
  const steps: LinkedListStep[] = [];
  const n = VALUES.length;
  // arrows[i]: node i's link to node i+1 (or to the trailing null for the last
  // node): 'next' | 'reversed' | 'none'
  const arrows = Array<ListArrow>(n).fill("next");
  const states: Record<number, ListNodeState> = {};
  // True once the first node points back at null (drawn as a leading "null ←").
  let headNull = false;

  const snap = (pointers: Pointers, message: string) => {
    steps.push({
      nodes: VALUES,
      arrows: [...arrows],
      headNull,
      pointers: { ...pointers },
      states: { ...states },
      aux: [],
      message,
    });
  };

  let prev: number | null = null;
  let curr = 0;

  snap(
    { curr: 0 },
    "Reversing a linked list with three pointers: prev (initially null), curr and next. Goal: reverse every arrow.",
  );

  while (curr < n) {
    const next = curr + 1 < n ? curr + 1 : null;
    const nextVal = next !== null ? VALUES[next] : "null";
    states[curr] = "curr";
    snap(
      { prev, curr, next },
      `next = curr.next (${nextVal}). Save it so we don't lose the rest of the list.`,
    );

    // curr.next = prev: the old forward link is gone, the new one points back.
    arrows[curr] = "none";
    if (curr > 0) {
      arrows[curr - 1] = "reversed";
      snap(
        { prev, curr, next },
        `curr.next = prev → node ${VALUES[curr]} no longer points at ${nextVal}; its pointer is reversed to point at ${VALUES[prev!]}.`,
      );
    } else {
      headNull = true;
      snap(
        { prev, curr, next },
        `curr.next = prev (null) → node ${VALUES[curr]} no longer points at ${nextVal} and becomes the new tail.`,
      );
    }

    states[curr] = "done";
    prev = curr;
    curr = next !== null ? next : n;
    snap(
      { prev, curr: curr < n ? curr : null },
      curr < n
        ? `Moving forward: prev = ${VALUES[prev]}, curr = ${VALUES[curr]}.`
        : `curr = null → reached the end of the list.`,
    );
  }

  snap(
    { prev },
    `Done! The new head is node ${VALUES[prev!]} and every arrow has been reversed: ${[...VALUES].reverse().join(" → ")}.`,
  );
  return steps;
}

export default {
  id: "linked-list-reverse",
  category: "Linked Lists",
  title: "Reverse Linked List",
  subtitle: "Iterative reversal with three pointers",
  complexity: [
    { operation: "Reverse the list (iterative)", time: "O(n)", space: "O(1)" },
    { operation: "Access by index", time: "O(n)", space: "O(1)" },
    { operation: "Insert at head", time: "O(1)", space: "O(1)" },
    { operation: "Delete (given previous node)", time: "O(1)", space: "O(1)" },
    { operation: "Search", time: "O(n)", space: "O(1)" },
  ],
  viz: "linkedlist",
  description: [
    "A <b>linked list</b> consists of nodes that each store a value and a <code>next</code> pointer. The classic reversal trick uses three pointers: <code>prev</code>, <code>curr</code> and <code>next</code>. At each step we reverse <code>curr.next</code> to point at <code>prev</code>, but first we save the continuation in <code>next</code>; otherwise we lose the rest of the list.",
    "<b>Dummy node trick:</b> in many list problems, a fake head node (<code>dummy.next = head</code>) eliminates many null checks. Just remember that at the end the real head is <code>dummy.next</code>!",
    "<b>Partial reversal</b> (LC 92) recipe: 1) find the section boundaries, 2) cut it out, 3) reverse it, 4) stitch it back. Related pattern: fast/slow pointers (Floyd's cycle detection, middle of the list).",
  ],
  code: {
    javascript: `
function reverseList(head) {
  let prev = null;
  let curr = head;

  while (curr !== null) {
    const next = curr.next; // 1. save the continuation
    curr.next = prev;       // 2. reverse the pointer
    prev = curr;            // 3. move forward
    curr = next;
  }
  return prev; // the new head
}
`,
    csharp: `
public ListNode? ReverseList(ListNode? head) {
    ListNode? prev = null;
    ListNode? curr = head;

    while (curr != null) {
        ListNode? next = curr.next; // 1. save the continuation
        curr.next = prev;           // 2. reverse the pointer
        prev = curr;                // 3. move forward
        curr = next;
    }
    return prev; // the new head
}
`,
    go: `
type ListNode struct {
    Val  int
    Next *ListNode
}

func reverseList(head *ListNode) *ListNode {
    var prev *ListNode
    curr := head

    for curr != nil {
        next := curr.Next // 1. save the continuation
        curr.Next = prev  // 2. reverse the pointer
        prev = curr       // 3. move forward
        curr = next
    }
    return prev // the new head
}
`,
  },
  leetcode: [
    {
      num: 206,
      title: "Reverse Linked List",
      diff: "easy",
      url: "https://leetcode.com/problems/reverse-linked-list/",
    },
    {
      num: 92,
      title: "Reverse Linked List II",
      diff: "medium",
      url: "https://leetcode.com/problems/reverse-linked-list-ii/",
    },
    {
      num: 143,
      title: "Reorder List",
      diff: "medium",
      url: "https://leetcode.com/problems/reorder-list/",
    },
    {
      num: 21,
      title: "Merge Two Sorted Lists",
      diff: "easy",
      url: "https://leetcode.com/problems/merge-two-sorted-lists/",
    },
    {
      num: 19,
      title: "Remove Nth Node From End of List",
      diff: "medium",
      url: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
    },
    {
      num: 25,
      title: "Reverse Nodes in k-Group",
      diff: "hard",
      url: "https://leetcode.com/problems/reverse-nodes-in-k-group/",
    },
  ],
  generateSteps,
} satisfies Topic;
