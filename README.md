# Algorithm Visualizer

An interactive study aid for classic algorithms and data structures. It is built for interview prep and for anyone who learns better by watching an algorithm run than by reading about it.

It covers 61 topics, including sorting, searching, two pointers, sliding windows, stacks, linked lists, hashing, trees, heaps, graphs, dynamic programming, backtracking and bit manipulation. Each topic page has:

- **An animation** you can play, pause or step through. Every step explains what just happened.
- **A short explanation** of the idea, with time and space complexity.
- **Implementations** in JavaScript, C# and Go.
- **Related LeetCode problems** to practice on.

It is a static single-page app built with React, TypeScript, Tailwind CSS and Vite. It has no backend.

## Getting started

```sh
npm install
npm run dev       # http://localhost:5173
```

| Script                 | What it does                        |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Start the dev server                |
| `npm run build`        | Type-check, then build into `dist/` |
| `npm run preview`      | Serve the production build          |
| `npm test`             | Validate every topic (Vitest)       |
| `npm run lint`         | Lint with oxlint (type-aware)       |
| `npm run typecheck`    | Type-check with TypeScript          |
| `npm run format`       | Format with oxfmt                   |
| `npm run format:check` | Check formatting without writing    |

## Using the app

- Every topic has its own URL, e.g. `/#/dijkstra`, so you can reload, bookmark and share it.
- <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> opens the topic search.
- In the player: <kbd>Space</kbd> or <kbd>K</kbd> plays and pauses, <kbd>←</kbd>/<kbd>→</kbd> step, <kbd>Home</kbd>/<kbd>End</kbd> jump to the first or last step.

## Project structure

```
src/
  App.tsx                   layout, sidebar, hash routing, topic loading
  components/
    TopicView.tsx           one topic page
    Player.tsx              playback controls; picks the visualizer
    CodeTabs.tsx            syntax-highlighted code (lazy-loaded)
    CommandPalette.tsx      ⌘K search
    visualizers/            one component per `viz` type, plus states.ts
  data/topics/
    index.ts                sidebar metadata + lazy loaders
    <topic>.ts              one file per topic
    topics.test.ts          checks every topic
  lib/                      small helpers (cn, sup, useModal, …)
  types.ts                  topic, step and visualizer types
```

Topics, visualizers, the code highlighter and the animation engine are all loaded on demand, so the first load stays small.

## Adding a topic

1. Create `src/data/topics/myTopic.ts` that default-exports a `Topic`:

   ```ts
   import type { ArrayStep, Topic } from "../../types";

   function generateSteps(): ArrayStep[] {
     // …
   }

   export default {
     id: "my-topic",
     category: "Graphs", // must exist in CATEGORY_GROUPS in index.ts
     title: "My Topic",
     subtitle: "One-line summary",
     complexity: [{ operation: "Traversal", time: "O(n)", space: "O(1)" }],
     viz: "array", // array | sort | matrix | graph | stack | linkedlist | intervals | hash | bucket | registers
     description: ["HTML paragraph with <b>bold</b> and <code>code</code>."],
     code: { javascript: `…`, csharp: `…`, go: `…` },
     leetcode: [
       {
         num: 1,
         title: "Two Sum",
         diff: "easy",
         url: "https://leetcode.com/problems/two-sum/",
       },
     ],
     generateSteps, // each step needs a `message` plus the fields its visualizer reads
   } satisfies Topic;
   ```

2. Register it in `src/data/topics/index.ts`: add an entry to `topicsMeta` (with the same `id`, `category` and `title`) and a loader to `topicLoaders`.
3. Run `npm run typecheck` and `npm test`. `satisfies Topic` makes the compiler check every field, that each step has the fields its visualizer reads, and that it only uses states the visualizer knows how to draw (see `components/visualizers/states.ts`). The tests check that the topic is registered, its content is well-formed, and its steps are deterministic.

`generateSteps` must be deterministic: it runs once per page view and the player steps through the result.
