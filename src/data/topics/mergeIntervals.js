const INTERVALS = [
  [1, 3],
  [2, 6],
  [8, 10],
  [9, 12],
  [15, 18],
];

function generateSteps() {
  const steps = [];
  const merged = [];
  const states = {}; // interval index -> state

  const snap = (message, aux = []) => {
    steps.push({
      intervals: INTERVALS.map(([start, end], idx) => ({
        start,
        end,
        state: states[idx] ?? "default",
      })),
      merged: merged.map(([start, end]) => ({ start, end })),
      aux: [{ label: "merged count", value: merged.length }, ...aux],
      message,
    });
  };

  snap(
    "Goal: merge overlapping intervals. The input is already sorted by start point.",
  );

  for (let i = 0; i < INTERVALS.length; i++) {
    const [start, end] = INTERVALS[i];
    states[i] = "current";

    if (merged.length === 0) {
      snap(
        `First interval [${start},${end}] — added to the result; nothing to compare it with yet.`,
      );
      merged.push([start, end]);
      states[i] = "done";
      snap(`Result so far: [${start},${end}].`);
      continue;
    }

    const last = merged[merged.length - 1];
    snap(
      `Current: [${start},${end}]. Last merged: [${last[0]},${last[1]}]. Do they overlap?`,
      [{ label: "condition", value: `${start} ≤ ${last[1]}?` }],
    );

    if (start <= last[1]) {
      const oldEnd = last[1];
      last[1] = Math.max(last[1], end);
      states[i] = "merged";
      snap(
        `Yes, ${start} ≤ ${oldEnd} → overlap! Merging: end ${oldEnd} → ${last[1]}.`,
      );
      states[i] = "done";
    } else {
      snap(
        `No, ${start} > ${last[1]} → no overlap. Adding it as a new, separate interval.`,
      );
      merged.push([start, end]);
      states[i] = "done";
      snap(`Result extended: [${start},${end}] stands on its own.`);
    }
  }

  snap(
    `Done! ${INTERVALS.length} intervals reduced to ${merged.length}: ${merged
      .map(([s, e]) => `[${s},${e}]`)
      .join(" ")}.`,
  );

  return steps;
}

export default {
  id: "merge-intervals",
  category: "Array Patterns",
  title: "Merge Intervals",
  subtitle: "Merge Intervals – merging overlapping segments after sorting",
  badges: ["Sort + one pass", "Interval pattern"],
  time: "O(n log n)",
  space: "O(n)",
  complexity: [
    { operation: "Sort by start point", time: "O(n log n)", space: "O(log n)" },
    { operation: "Merge pass", time: "O(n)", space: "O(n)" },
    { operation: "Total", time: "O(n log n)", space: "O(n)" },
  ],
  patterns: ["Sort + Sweep", "Intervals"],
  viz: "intervals",
  range: [0, 18],
  description: [
    "The first and most important step of <b>interval merging</b> is <b>sorting by start point</b> — this ensures any overlap can only occur with the immediately preceding (last merged) interval. The example input is already sorted.",
    "Then a single pass: if the current interval’s start is <code>≤</code> the last merged interval’s end, they <b>overlap</b> → extend the end (<code>max</code>). Otherwise, the current interval is added as a new, separate entry.",
    '<b>When to use?</b> Calendar/availability, scheduling, "how many rooms are needed" problems. Related patterns: sweep line with event points (253) and intersection of two sorted interval lists with two pointers (986).',
  ],
  code: {
    javascript: `
function merge(intervals) {
  // Sort by start point – without this the pattern doesn't work!
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [];

  for (const [start, end] of intervals) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) {
      // Overlap: extend the end.
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}
`,
    csharp: `
public int[][] Merge(int[][] intervals) {
    // Sort by start point - without this the pattern doesn't work!
    Array.Sort(intervals, (a, b) => a[0].CompareTo(b[0]));
    var merged = new List<int[]>();

    foreach (var interval in intervals) {
        if (merged.Count > 0 && interval[0] <= merged[^1][1]) {
            // Overlap: extend the end.
            merged[^1][1] = Math.Max(merged[^1][1], interval[1]);
        } else {
            merged.Add(interval);
        }
    }
    return merged.ToArray();
}
`,
    go: `
func merge(intervals [][]int) [][]int {
    // Sort by start point - without this the pattern doesn't work!
    sort.Slice(intervals, func(i, j int) bool {
        return intervals[i][0] < intervals[j][0]
    })
    merged := [][]int{}

    for _, iv := range intervals {
        n := len(merged)
        if n > 0 && iv[0] <= merged[n-1][1] {
            // Overlap: extend the end.
            if iv[1] > merged[n-1][1] {
                merged[n-1][1] = iv[1]
            }
        } else {
            merged = append(merged, iv)
        }
    }
    return merged
}
`,
  },
  leetcode: [
    {
      num: 56,
      title: "Merge Intervals",
      diff: "medium",
      url: "https://leetcode.com/problems/merge-intervals/",
    },
    {
      num: 57,
      title: "Insert Interval",
      diff: "medium",
      url: "https://leetcode.com/problems/insert-interval/",
    },
    {
      num: 435,
      title: "Non-overlapping Intervals",
      diff: "medium",
      url: "https://leetcode.com/problems/non-overlapping-intervals/",
    },
    {
      num: 252,
      title: "Meeting Rooms (premium)",
      diff: "easy",
      url: "https://leetcode.com/problems/meeting-rooms/",
    },
    {
      num: 253,
      title: "Meeting Rooms II (premium)",
      diff: "medium",
      url: "https://leetcode.com/problems/meeting-rooms-ii/",
    },
    {
      num: 986,
      title: "Interval List Intersections",
      diff: "medium",
      url: "https://leetcode.com/problems/interval-list-intersections/",
    },
  ],
  generateSteps,
};
