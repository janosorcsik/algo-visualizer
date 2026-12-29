// The shape of a topic and of the steps its generateSteps() returns. Each
// visualizer draws one kind of step; `viz` ties a topic to its kind, so a
// topic can only emit fields and states its visualizer knows how to draw.

import type {
  ArrayState,
  BitState,
  BucketItemState,
  GraphEdgeState,
  GraphNodeState,
  HashChipState,
  IntervalBarState,
  ListNodeState,
  MatrixState,
  RegisterState,
  SortState,
  StackInputState,
} from "./components/visualizers/states";

export type Value = number | string;

/** Named positions above a row ("L", "R", "mid"…); null hides a pointer. */
export type Pointers = Record<string, number | null>;

/** An info chip under the visualization ("target 15", "queue [A, B]"…). */
export interface Aux {
  label: string;
  value: Value;
}

interface BaseStep {
  message: string;
  aux?: Aux[];
}

export interface ArrayStep extends BaseStep {
  values: readonly (Value | null)[];
  pointers?: Pointers;
  /** Inclusive [from, to] range drawn as a frame behind the cells. */
  window?: readonly [number, number] | null;
  states?: Record<number, ArrayState>;
}

export interface SortItem {
  /** Stable across steps, so a swap animates instead of remounting. */
  id: Value;
  value: number;
}

export interface SortStep extends BaseStep {
  items: SortItem[];
  states?: Record<number, SortState>;
  pointers?: Pointers;
}

export interface StackStep extends BaseStep {
  input?: readonly Value[];
  /** Index of the input element being read. */
  pos?: number | null;
  stack: readonly Value[];
  states?: Record<number, StackInputState>;
}

export interface HashStep extends BaseStep {
  /** Chain elements per bucket. */
  buckets: readonly (readonly Value[])[];
  activeBucket?: number | null;
  /** Keyed by `${bucket}-${position}`. */
  states?: Record<string, HashChipState>;
  /** Formula shown above the table, e.g. "hash(12) = 12 % 5 = 2". */
  hashLine?: string | null;
}

export interface BucketItem {
  /** Stable across steps, so a chip can fly between rows and buckets. */
  id: string;
  value: Value;
}

export interface Bucket {
  id: string;
  /** Caption, e.g. "0–9". */
  range: string;
  items: BucketItem[];
}

export interface BucketStep extends BaseStep {
  /** null leaves an empty slot where an item was. */
  input: readonly (BucketItem | null)[];
  buckets: readonly Bucket[];
  output: readonly (BucketItem | null)[];
  /** Keyed by item id. */
  states?: Record<string, BucketItemState>;
  activeBucket?: string | null;
}

export interface Interval {
  start: number;
  end: number;
}

export interface IntervalStep extends BaseStep {
  intervals: readonly (Interval & { state?: IntervalBarState })[];
  merged?: readonly Interval[];
}

export type ListArrow = "next" | "reversed" | "none";

export interface LinkedListStep extends BaseStep {
  nodes: readonly Value[];
  /** Arrow i joins node i to node i + 1; the last one points at null. */
  arrows?: readonly ListArrow[];
  pointers?: Pointers;
  states?: Record<number, ListNodeState>;
  /** Defined: reserve a leading "null ←"; true: show it. */
  headNull?: boolean;
}

export interface MatrixStep extends BaseStep {
  grid: readonly (readonly Value[])[];
  /** Keyed by `${row},${col}`. */
  cellState?: Record<string, MatrixState>;
}

/** [from, to] or [from, to, weight]. */
export type Edge = readonly [string, string, number?];

export interface GraphNode {
  x: number;
  y: number;
  /** Text inside the circle; defaults to the node id. */
  label?: Value;
  /** Text next to the circle. */
  sub?: Value;
}

export interface Graph {
  nodes: Record<string, GraphNode>;
  edges: readonly Edge[];
  directed?: boolean;
  /** Node radius (default 20). */
  r?: number;
  width?: number;
  height?: number;
}

export interface GraphStep extends BaseStep {
  nodeState?: Record<string, GraphNodeState>;
  /** Text next to a node, replacing graph.nodes[id].sub. */
  nodeLabels?: Record<string, Value>;
  /** Text inside a node, replacing its label. */
  nodeValues?: Record<string, Value>;
  /** Keyed by `${from}-${to}`. */
  edgeState?: Record<string, GraphEdgeState>;
  /** Replaces graph.edges for this step. */
  edges?: readonly Edge[];
}

export interface Register {
  label: string;
  value: Value;
  state?: RegisterState;
  note?: string;
}

export interface Bits {
  label?: string;
  values: readonly Value[];
  states?: Record<number, BitState>;
  /** A caption under each bit. */
  subs?: readonly string[];
}

export interface RegistersStep extends BaseStep {
  registers: readonly Register[];
  bits?: Bits | null;
  equation?: string | null;
}

export type Difficulty = "easy" | "medium" | "hard";

export interface LeetCodeProblem {
  num: number;
  title: string;
  diff: Difficulty;
  url: string;
}

export const LANGUAGES = ["javascript", "csharp", "go"] as const;
export type Language = (typeof LANGUAGES)[number];

export interface TopicMeta {
  id: string;
  category: string;
  title: string;
}

interface BaseTopic<V extends string, S> extends TopicMeta {
  subtitle: string;
  viz: V;
  complexity: { operation: string; time: string; space: string }[];
  /** HTML paragraphs (b, i, code, sup, sub, br only). */
  description: string[];
  code: Record<Language, string>;
  leetcode: LeetCodeProblem[];
  generateSteps: () => S[];
}

/** Each visualizer: the step it draws and any extra fields its topics carry. */
interface VizMap {
  array: { step: ArrayStep; extra: object };
  sort: { step: SortStep; extra: object };
  stack: { step: StackStep; extra: object };
  hash: { step: HashStep; extra: { /** Default 5. */ buckets?: number } };
  bucket: { step: BucketStep; extra: object };
  intervals: {
    step: IntervalStep;
    extra: {
      /** Axis from–to. */
      range: readonly [number, number];
    };
  };
  linkedlist: { step: LinkedListStep; extra: object };
  matrix: {
    step: MatrixStep;
    extra: {
      /** "values" prints numbers; otherwise 0/1 cells are water/land. */
      matrixMode?: "values";
    };
  };
  graph: { step: GraphStep; extra: { graph: Graph } };
  registers: { step: RegistersStep; extra: object };
}

export type Viz = keyof VizMap;
export type StepOf<V extends Viz> = VizMap[V]["step"];
export type TopicOf<V extends Viz> = BaseTopic<V, StepOf<V>> &
  VizMap[V]["extra"];
/**
 * Indexing the mapped type (rather than writing a plain union) lets a
 * function generic over `V` keep a topic's viz and steps correlated.
 */
export type Topic<V extends Viz = Viz> = { [K in V]: TopicOf<K> }[V];

/** Props every visualizer receives. */
export interface VizProps<V extends Viz> {
  step: StepOf<V>;
  steps: StepOf<V>[];
  topic: TopicOf<V>;
}
