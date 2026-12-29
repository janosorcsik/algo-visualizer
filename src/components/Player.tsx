import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { AuxChips } from "./visualizers/shared";
import { Band, Button, IconButton } from "./ui";
import Icon from "./Icon";
import { sup } from "../lib/sup";
import { get } from "../lib/get";
import type { StepOf, Topic, Viz, VizProps } from "../types";

// Visualizers are loaded on demand — only the one matching topic.viz is used
// per topic, so lazy loading keeps them out of the initial bundle.
const VIZ: { [V in Viz]: ComponentType<VizProps<V>> } = {
  array: lazy(() => import("./visualizers/ArrayViz")),
  matrix: lazy(() => import("./visualizers/MatrixViz")),
  graph: lazy(() => import("./visualizers/GraphViz")),
  stack: lazy(() => import("./visualizers/StackViz")),
  linkedlist: lazy(() => import("./visualizers/LinkedListViz")),
  intervals: lazy(() => import("./visualizers/IntervalViz")),
  sort: lazy(() => import("./visualizers/SortViz")),
  hash: lazy(() => import("./visualizers/HashViz")),
  bucket: lazy(() => import("./visualizers/BucketViz")),
  registers: lazy(() => import("./visualizers/RegistersViz")),
};

// True when the element sits in a region that scrolls horizontally (the code
// panel): there the arrow keys belong to the scroll, not to the player.
function scrollsSideways(el: HTMLElement) {
  for (
    let node: HTMLElement | null = el;
    node && node !== document.body;
    node = node.parentElement
  ) {
    if (node.scrollWidth > node.clientWidth) {
      const { overflowX } = getComputedStyle(node);
      if (overflowX === "auto" || overflowX === "scroll") return true;
    }
  }
  return false;
}

const SPEEDS = [0.5, 1, 2, 4];

export default function Player<V extends Viz>({ topic }: { topic: Topic<V> }) {
  const steps = useMemo(() => topic.generateSteps(), [topic]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = steps.length - 1;
  const atEnd = index >= last;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setIndex((i) => Math.min(i + 1, last));
    }, 900 / speed);
    return () => clearInterval(timer);
  }, [playing, speed, last]);

  // Autoplay stops by itself on the last step.
  if (playing && atEnd) setPlaying(false);

  const togglePlay = () => {
    if (atEnd && !playing) setIndex(0);
    setPlaying((p) => !p);
  };
  const goTo = (i: number) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(last, i)));
  };

  // Keyboard: K play-pause and ←/→ step from anywhere on the page. Space
  // plays/pauses while nothing or the player has focus, and Home/End jump
  // only while the player has focus, so elsewhere those keys keep scrolling.
  // Skipped while a dialog is open or when the key belongs to a focused
  // control.
  const rootRef = useRef<HTMLDivElement>(null);
  const keyHandler = useRef<(e: KeyboardEvent) => void>(null);
  const handleKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.querySelector('[aria-modal="true"]')) return;
    const el = e.target instanceof HTMLElement ? e.target : null;
    if (
      el &&
      (el.isContentEditable ||
        el.closest("input, textarea, select, [role=tablist], [role=listbox]"))
    ) {
      return;
    }
    const inPlayer = rootRef.current?.contains(el) ?? false;
    const spaceIsOurs =
      !el || el === document.body || (inPlayer && !el.closest("button, a"));
    if ((e.key === " " && spaceIsOurs) || e.key.toLowerCase() === "k") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      if (el && scrollsSideways(el)) return;
      e.preventDefault();
      goTo(e.key === "ArrowLeft" ? index - 1 : index + 1);
    } else if (e.key === "Home" || e.key === "End") {
      if (!inPlayer) return;
      e.preventDefault();
      goTo(e.key === "Home" ? 0 : last);
    }
  };
  useEffect(() => {
    keyHandler.current = handleKey;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyHandler.current?.(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const step = get(steps, index);
  const Viz: ComponentType<VizProps<V>> = VIZ[topic.viz];
  // Every step's chips and message are laid out invisibly in the same grid
  // cell as the visible ones, so each row is always as tall as its tallest
  // content at the current width and the controls below never move while
  // stepping.
  const auxSizers = useMemo(() => {
    const unique = new Map<string, NonNullable<StepOf<V>["aux"]>>();
    for (const s of steps) {
      if (s.aux?.length) unique.set(JSON.stringify(s.aux), s.aux);
    }
    return [...unique].map(([key, aux]) => (
      <div
        key={key}
        aria-hidden="true"
        className="invisible col-start-1 row-start-1"
      >
        <AuxChips aux={aux} />
      </div>
    ));
  }, [steps]);
  const messageSizers = useMemo(
    () =>
      [...new Set(steps.map((s) => s.message))].map((message) => (
        <p
          key={message}
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 max-w-prose text-base"
        >
          {sup(message)}
        </p>
      )),
    [steps],
  );

  // The stage works the same way: every step is drawn invisibly in one cell,
  // so the stage hugs the largest step (no fixed minimum height) and never
  // changes size while stepping. Topics have at most a few dozen steps. The
  // visible step comes first in the DOM so that duplicate SVG marker ids
  // resolve to its copy.
  const vizSizers = useMemo(
    () =>
      steps.map((s, i) => (
        <div
          key={i}
          aria-hidden="true"
          inert
          className="invisible col-start-1 row-start-1 flex items-center justify-center"
        >
          <Viz step={s} steps={steps} topic={topic} />
        </div>
      )),
    [steps, Viz, topic],
  );

  const nextSpeed = get(SPEEDS, (SPEEDS.indexOf(speed) + 1) % SPEEDS.length);

  return (
    <Band ref={rootRef} className="divide-y divide-separator">
      <div className="flex flex-col items-center gap-6 px-4 py-6">
        <div className="w-full scrollbar-thin overflow-x-auto">
          <Suspense fallback={<div className="min-h-24" />}>
            <div className="grid min-w-fit">
              <div className="col-start-1 row-start-1 flex items-center justify-center">
                <Viz step={step} steps={steps} topic={topic} />
              </div>
              {vizSizers}
            </div>
          </Suspense>
        </div>

        {auxSizers.length > 0 && (
          <div className="grid w-full justify-items-center">
            {auxSizers}
            <div className="col-start-1 row-start-1">
              <AuxChips aux={step.aux} />
            </div>
          </div>
        )}
      </div>

      <div className="grid min-h-17 items-center bg-fill px-4 py-3">
        {messageSizers}
        {/* Announce step messages to screen readers when stepping manually;
            during autoplay they would pile up, so the region goes quiet. */}
        <div
          aria-live={playing ? "off" : "polite"}
          aria-atomic="true"
          className="col-start-1 row-start-1"
        >
          <p className="max-w-prose text-base text-foreground">
            {sup(step.message)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-4 py-2">
        <IconButton
          icon="chevron-left"
          label="Previous step (←)"
          aria-keyshortcuts="ArrowLeft"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
        />
        {/* Neutral like the other controls: the animation is the subject, so
            no control on the page outshouts it. */}
        <Button
          onClick={togglePlay}
          title="Play / pause (Space)"
          aria-keyshortcuts="Space K"
          className="pl-3"
        >
          <Icon name={playing ? "pause" : atEnd ? "replay" : "play"} />
          <span className="grid text-left">
            {/* Width stabilizer: the longest label reserves the space. */}
            <span className="invisible col-start-1 row-start-1">Replay</span>
            <span className="col-start-1 row-start-1">
              {playing ? "Pause" : atEnd ? "Replay" : "Play"}
            </span>
          </span>
        </Button>
        <IconButton
          icon="chevron-right"
          label="Next step (→)"
          aria-keyshortcuts="ArrowRight"
          onClick={() => goTo(index + 1)}
          disabled={atEnd}
        />

        <input
          type="range"
          aria-label="Step position"
          min="0"
          max={last}
          value={index}
          aria-valuetext={`Step ${index + 1} of ${steps.length}`}
          onChange={(e) => goTo(Number(e.target.value))}
          className="mx-2 min-w-24 flex-1"
        />

        {/* Sized by the last step's counter, so a second digit doesn't shift
            the controls. */}
        <span
          aria-hidden="true"
          className="grid text-right text-sm text-foreground-subtle tabular-nums"
        >
          <span className="invisible col-start-1 row-start-1">
            {steps.length}/{steps.length}
          </span>
          <span className="col-start-1 row-start-1">
            {index + 1}/{steps.length}
          </span>
        </span>

        {/* Secondary, not plain: next to the step counter it has to look
            pressable, or "1×" reads as just another number. */}
        <Button
          onClick={() => setSpeed(nextSpeed)}
          aria-label={`Playback speed ${speed}×, switch to ${nextSpeed}×`}
          title="Playback speed"
          className="w-14 px-0 tabular-nums"
        >
          {speed}×
        </Button>
      </div>
    </Band>
  );
}
