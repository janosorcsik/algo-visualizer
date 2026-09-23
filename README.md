# Algorithm Visualizer

Step-by-step animations of classic algorithms and data structures: sorting, searching, graphs, trees, dynamic programming, backtracking and more. Each topic shows the complexity, a short explanation, an animation you can play or step through, implementations in JavaScript, C# and Go, and related LeetCode problems.

## Getting started

```sh
npm install
npm run dev       # http://localhost:5173
```

| Script              | What it does                          |
| ------------------- | ------------------------------------- |
| `npm run dev`       | Start the dev server                  |
| `npm run build`     | Production build into `dist/`         |
| `npm run preview`   | Serve the production build            |
| `npm test`          | Validate every topic (Vitest)         |
| `npm run lint`      | Lint with oxlint                      |
| `npm run typecheck` | Type-check the JS/JSX with TypeScript |
| `npm run format`    | Format with Prettier                  |

## Using the app

- Every topic has its own URL, e.g. `/#/dijkstra`, so you can reload, bookmark and share it.
- <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> opens the topic search.
- In the player: <kbd>Space</kbd> or <kbd>K</kbd> plays and pauses, <kbd>←</kbd>/<kbd>→</kbd> step, <kbd>Home</kbd>/<kbd>End</kbd> jump to the first or last step.

## Project structure

```
src/
  App.jsx                   layout, sidebar, hash routing, topic loading
  components/
    TopicView.jsx           one topic page
    Player.jsx              playback controls; picks the visualizer
    CodeTabs.jsx            syntax-highlighted code (lazy-loaded)
    CommandPalette.jsx      ⌘K search
    visualizers/            one component per `viz` type, plus states.js
  data/topics/
    index.js                sidebar metadata + lazy loaders
    <topic>.js              one file per topic
    topics.test.js          checks every topic
  lib/                      small helpers (cn, sup, useModal, …)
```

Topics, visualizers, the code highlighter and the animation engine are all loaded on demand, so the first load stays small.

## Adding a topic

1. Create `src/data/topics/myTopic.js` that default-exports:

   ```js
   export default {
     id: "my-topic",
     category: "Graphs", // must exist in CATEGORY_GROUPS in index.js
     title: "My Topic",
     subtitle: "One-line summary",
     badges: ["O(n)"],
     complexity: [{ operation: "Traversal", time: "O(n)", space: "O(1)" }],
     patterns: ["…"],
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
     generateSteps, // () => Step[]; each step needs a `message` plus the fields its visualizer reads
   };
   ```

2. Register it in `src/data/topics/index.js`: add an entry to `topicsMeta` (with the same `id`, `category` and `title`) and a loader to `topicLoaders`.
3. Run `npm test`. It checks that the topic is registered and has every field. It also checks that each step has the fields its visualizer needs and only uses states the visualizer knows how to draw (see `components/visualizers/states.js`).

`generateSteps` must be deterministic: it runs once per page view and the player steps through the result.
