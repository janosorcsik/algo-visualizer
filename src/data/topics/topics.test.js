import { describe, expect, test } from "vitest";
import { topicsMeta, topicLoaders, groups } from "./index.js";
import * as S from "../../components/visualizers/states.js";

// Every topic module in this folder (helpers excluded).
/** @type {Record<string, { default: any }>} */
const modules = import.meta.glob(
  ["./*.js", "!./index.js", "!./graphCommon.js", "!./*.test.js"],
  {
    eager: true,
  },
);
const topics = Object.values(modules).map((m) => m.default);

const keys = (...maps) => new Set(maps.flatMap((m) => Object.keys(m)));

// For each visualizer: which step fields it needs, and every state value a
// step emits (so a typo like "found" vs "done" can't silently render unstyled).
const VIZ = {
  array: {
    required: ["values"],
    states: (s) => Object.values(s.states ?? {}),
    allowed: keys(S.ARRAY_STATE),
  },
  sort: {
    required: ["items"],
    states: (s) => Object.values(s.states ?? {}),
    allowed: keys(S.SORT_STATE),
  },
  stack: {
    required: ["input", "stack"],
    states: (s) => Object.values(s.states ?? {}),
    allowed: keys(S.STACK_INPUT_STATE),
  },
  hash: {
    required: ["buckets"],
    states: (s) => Object.values(s.states ?? {}),
    allowed: keys(S.HASH_CHIP_STATE),
  },
  bucket: {
    required: ["input", "buckets", "output"],
    states: (s) => Object.values(s.states ?? {}),
    allowed: keys(S.BUCKET_ITEM_STATE),
  },
  intervals: {
    required: ["intervals"],
    states: (s) => s.intervals.map((iv) => iv.state),
    allowed: keys(S.INTERVAL_BAR_STATE),
  },
  linkedlist: {
    required: ["nodes"],
    states: (s) => Object.values(s.states ?? {}),
    allowed: keys(S.LIST_NODE_STATE),
  },
  matrix: {
    required: ["grid"],
    states: (s) => Object.values(s.cellState ?? {}),
    allowed: keys(S.MATRIX_STATE),
  },
  graph: {
    required: [],
    states: (s) => [
      ...Object.values(s.nodeState ?? {}),
      ...Object.values(s.edgeState ?? {}),
    ],
    allowed: new Set([
      ...keys(S.GRAPH_NODE_FILL, S.GRAPH_EDGE_STROKE),
      "hidden",
    ]),
  },
  registers: {
    required: ["registers"],
    states: (s) => [
      ...s.registers.map((r) => r.state),
      ...Object.values(s.bits?.states ?? {}),
    ],
    allowed: keys(S.REGISTER_STATE, S.BIT_STATE),
  },
};

describe("topic registry", () => {
  test("every topic file is registered exactly once", () => {
    const fileIds = topics.map((t) => t.id).sort();
    const metaIds = topicsMeta.map((t) => t.id).sort();
    expect(metaIds).toEqual(fileIds);
    expect(Object.keys(topicLoaders).sort()).toEqual(fileIds);
    expect(new Set(metaIds).size).toBe(metaIds.length);
  });

  test.each(topicsMeta.map((m) => [m.id, m]))(
    "%s: loader and metadata match the file",
    async (id, meta) => {
      const topic = (await topicLoaders[id]()).default;
      expect(topic.id).toBe(id);
      expect(topic.title).toBe(meta.title);
      expect(topic.category).toBe(meta.category);
    },
  );

  test("every category belongs to a sidebar group", () => {
    for (const g of groups) expect(g.group).toBeTruthy();
  });
});

describe.each(topics.map((t) => [t.id, t]))("%s", (_id, topic) => {
  test("has the full topic shape", () => {
    expect(topic.title).toBeTruthy();
    expect(Object.keys(VIZ)).toContain(topic.viz);

    expect(topic.complexity.length).toBeGreaterThan(0);
    for (const row of topic.complexity) {
      expect(row.operation).toBeTruthy();
      expect(row.time).toBeTruthy();
      expect(row.space).toBeTruthy();
    }

    expect(topic.description.length).toBeGreaterThan(0);
    for (const html of topic.description) {
      // Descriptions are injected as HTML — stray "&" or "<" would break it.
      expect(html).not.toMatch(/&(?![a-z]+;|#\d+;)/);
      expect(html).not.toMatch(/<(?!\/?(b|i|code|sup|sub|br)\b)/);
    }

    for (const lang of ["javascript", "csharp", "go"]) {
      expect(topic.code[lang]?.trim()).toBeTruthy();
    }
  });

  test("LeetCode entries are well-formed and unique", () => {
    expect(topic.leetcode.length).toBeGreaterThan(0);
    const nums = topic.leetcode.map((lc) => lc.num);
    expect(new Set(nums).size).toBe(nums.length);
    for (const lc of topic.leetcode) {
      expect(Number.isInteger(lc.num)).toBe(true);
      expect(["easy", "medium", "hard"]).toContain(lc.diff);
      expect(lc.url).toMatch(
        /^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/,
      );
      expect(lc.title).toBeTruthy();
    }
  });

  test("steps are deterministic and drawable", () => {
    const steps = topic.generateSteps();
    expect(steps.length).toBeGreaterThan(1);
    expect(topic.generateSteps()).toEqual(steps);

    const viz = VIZ[topic.viz];
    steps.forEach((step, i) => {
      const where = `step ${i}`;
      expect(typeof step.message, where).toBe("string");
      expect(step.message.length, where).toBeGreaterThan(0);
      for (const field of viz.required) {
        expect(step[field], `${where}.${field}`).toBeDefined();
      }
      for (const state of viz.states(step)) {
        if (state == null) continue;
        expect(viz.allowed, `${where}: unknown state "${state}"`).toContain(
          state,
        );
      }
      const labels = (step.aux ?? []).map((a) => a.label);
      expect(new Set(labels).size, `${where}: duplicate aux label`).toBe(
        labels.length,
      );
    });

    if (topic.viz === "graph") {
      const nodes = topic.graph.nodes;
      for (const step of steps) {
        for (const [a, b] of step.edges ?? topic.graph.edges) {
          expect(nodes[a], `edge ${a}-${b}`).toBeDefined();
          expect(nodes[b], `edge ${a}-${b}`).toBeDefined();
        }
      }
    }

    if (topic.viz === "sort") {
      const values = steps.at(-1).items.map((it) => it.value);
      expect(values).toEqual([...values].sort((a, b) => a - b));
    }
  });
});
