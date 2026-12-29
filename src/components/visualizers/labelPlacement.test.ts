import { describe, expect, test } from "vitest";
import { placeSublabels, sublabelAttrs } from "./labelPlacement";
import type { Graph } from "../../types";

const R = 20;
const step = (nodeLabels: Record<string, string>) => ({ nodeLabels });

describe("placeSublabels", () => {
  test("puts the label below a node when nothing is in the way", () => {
    const graph: Graph = { nodes: { A: { x: 100, y: 100 } }, edges: [] };
    expect(placeSublabels(graph, [step({ A: "7" })], R)).toEqual({
      A: "below",
    });
  });

  test("moves the label off an edge that leaves the node straight down", () => {
    const graph: Graph = {
      nodes: { A: { x: 100, y: 60 }, B: { x: 100, y: 260 } },
      edges: [["A", "B"]],
    };
    expect(placeSublabels(graph, [step({ A: "3", B: "8" })], R)).toEqual({
      A: "above",
      B: "below",
    });
  });

  test("takes edges that only exist in some steps into account", () => {
    const graph: Graph = {
      nodes: { A: { x: 100, y: 60 }, B: { x: 100, y: 260 } },
      edges: [],
    };
    const steps = [step({ A: "3" }), { edges: [["A", "B"] as const] }];
    expect(placeSublabels(graph, steps, R)["A"]).toBe("above");
  });

  test("skips nodes that never show a label", () => {
    const graph: Graph = {
      nodes: { A: { x: 100, y: 100, sub: "root" }, B: { x: 300, y: 100 } },
      edges: [],
    };
    expect(placeSublabels(graph, [], R)).toEqual({ A: "below" });
  });
});

test("sublabelAttrs defaults to the position below the node", () => {
  expect(sublabelAttrs({ x: 10, y: 20 }, R, undefined)).toEqual({
    x: 10,
    y: 56,
    textAnchor: "middle",
  });
});
