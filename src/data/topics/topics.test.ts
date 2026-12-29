import { describe, expect, test } from "vitest";
import { topicsMeta, topicLoaders, groups } from "./index";
import { LANGUAGES, type Topic } from "../../types";
import { lookup } from "../../lib/get";

// Every topic module in this folder (helpers excluded). Each file ends in
// `satisfies Topic`, so the compiler already checks step fields and state
// names; these tests cover what types can't (content and step behavior).
const modules: Record<string, { default: Topic }> = import.meta.glob(
  ["./*.ts", "!./index.ts", "!./graphCommon.ts", "!./*.test.ts"],
  { eager: true },
);
const topics = Object.values(modules).map((m) => m.default);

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
      const topic = (await lookup(topicLoaders, id)()).default;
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

    for (const lang of LANGUAGES) {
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

    steps.forEach((step, i) => {
      const where = `step ${i}`;
      expect(step.message.length, where).toBeGreaterThan(0);
      const labels = (step.aux ?? []).map((a) => a.label);
      expect(new Set(labels).size, `${where}: duplicate aux label`).toBe(
        labels.length,
      );
    });

    if (topic.viz === "graph") {
      const nodes = topic.graph.nodes;
      for (const step of topic.generateSteps()) {
        for (const [a, b] of step.edges ?? topic.graph.edges) {
          expect(nodes[a], `edge ${a}-${b}`).toBeDefined();
          expect(nodes[b], `edge ${a}-${b}`).toBeDefined();
        }
      }
    }

    if (topic.viz === "sort") {
      const values =
        topic
          .generateSteps()
          .at(-1)
          ?.items.map((it) => it.value) ?? [];
      expect(values).toEqual([...values].sort((a, b) => a - b));
    }
  });
});
