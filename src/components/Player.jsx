import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AuxChips } from "./visualizers/shared.jsx";
import { sup } from "../lib/sup.jsx";

// Visualizers are loaded on demand — only the one matching topic.viz is used
// per topic, so lazy loading keeps them out of the initial bundle.
const VIZ = {
  array: lazy(() => import("./visualizers/ArrayViz.jsx")),
  matrix: lazy(() => import("./visualizers/MatrixViz.jsx")),
  graph: lazy(() => import("./visualizers/GraphViz.jsx")),
  stack: lazy(() => import("./visualizers/StackViz.jsx")),
  linkedlist: lazy(() => import("./visualizers/LinkedListViz.jsx")),
  intervals: lazy(() => import("./visualizers/IntervalViz.jsx")),
  sort: lazy(() => import("./visualizers/SortViz.jsx")),
  hash: lazy(() => import("./visualizers/HashViz.jsx")),
  bucket: lazy(() => import("./visualizers/BucketViz.jsx")),
  registers: lazy(() => import("./visualizers/RegistersViz.jsx")),
};

// True when the element sits in a region that scrolls horizontally (the code
// panel): there the arrow keys belong to the scroll, not to the player.
function scrollsSideways(el) {
  for (
    let node = el;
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

function IconBtn({ children, label, shortcut, onClick, disabled }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-keyshortcuts={shortcut}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex size-11 items-center justify-center rounded-lg text-foreground-subtle transition-[color,background-color] duration-150 ease-out not-disabled:hover:bg-fill not-disabled:hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sys-blue disabled:opacity-35"
    >
      {children}
    </button>
  );
}

export default function Player({ topic }) {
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
  const goTo = (i) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(last, i)));
  };

  // Keyboard: K play-pause and ←/→ step from anywhere on the page. Space
  // plays/pauses while nothing or the player has focus, and Home/End jump
  // only while the player has focus, so elsewhere those keys keep scrolling.
  // Skipped while a dialog is open or when the key belongs to a focused
  // control.
  const rootRef = useRef(null);
  const keyHandler = useRef(null);
  const handleKey = (e) => {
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
    const inPlayer = rootRef.current?.contains(el);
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
    const onKey = (e) => keyHandler.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const step = steps[index];
  const Viz = VIZ[topic.viz];
  // Every step's chips and message are laid out invisibly in the same grid
  // cell as the visible ones, so each row is always as tall as its tallest
  // content at the current width and the controls below never move while
  // stepping.
  const auxSizers = useMemo(() => {
    const unique = new Map();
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
          className="invisible col-start-1 row-start-1 max-w-prose text-base leading-snug"
        >
          {sup(message)}
        </p>
      )),
    [steps],
  );

  return (
    <div
      ref={rootRef}
      className="-mx-(--page-px) divide-y divide-separator border-y border-separator lg:mx-0"
    >
      <div>
        <div className="scrollbar-thin overflow-x-auto">
          <div className="flex min-h-75 min-w-fit items-center justify-center px-4 py-8">
            <Suspense fallback={null}>
              <Viz step={step} steps={steps} topic={topic} />
            </Suspense>
          </div>
        </div>

        {auxSizers.length > 0 && (
          <div className="grid min-h-11.5 items-center px-4 pb-3">
            {auxSizers}
            <div className="col-start-1 row-start-1">
              <AuxChips aux={step.aux} />
            </div>
          </div>
        )}
      </div>

      <div className="flex min-h-17 items-center gap-3 bg-fill px-5 py-2.5">
        {/* Sized by the last step's counter, so a second digit doesn't narrow
            (and re-wrap) the message next to it. */}
        <span className="grid shrink-0 text-sm text-foreground-subtle tabular-nums">
          <span
            aria-hidden="true"
            className="invisible col-start-1 row-start-1"
          >
            {steps.length}/{steps.length}
          </span>
          <span className="col-start-1 row-start-1">
            <span className="sr-only">Step </span>
            {index + 1}
            <span aria-hidden="true">/</span>
            <span className="sr-only"> of </span>
            {steps.length}
          </span>
        </span>
        <div className="grid items-center">
          {messageSizers}
          {/* Announce step messages to screen readers when stepping manually;
              during autoplay they would pile up, so the region goes quiet. */}
          <div
            aria-live={playing ? "off" : "polite"}
            aria-atomic="true"
            className="col-start-1 row-start-1"
          >
            <p className="max-w-prose text-base leading-snug text-foreground">
              {sup(step.message)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-4 py-3">
        <IconBtn
          label="Jump to start (Home)"
          shortcut="Home"
          onClick={() => goTo(0)}
          disabled={index === 0}
        >
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="currentColor"
          >
            <path d="M2 1.5h1.8v11H2zM12 2.2v9.6a.6.6 0 0 1-.95.49L4.6 7.49a.6.6 0 0 1 0-.98l6.45-4.8a.6.6 0 0 1 .95.49Z" />
          </svg>
        </IconBtn>
        <IconBtn
          label="Previous step (←)"
          shortcut="ArrowLeft"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
        >
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="currentColor"
          >
            <path d="M10.5 2.2v9.6a.6.6 0 0 1-.95.49L3.1 7.49a.6.6 0 0 1 0-.98l6.45-4.8a.6.6 0 0 1 .95.49Z" />
          </svg>
        </IconBtn>

        <button
          type="button"
          onClick={togglePlay}
          title="Play / pause (Space)"
          aria-keyshortcuts="Space K"
          className="flex h-11 items-center gap-2 rounded-lg bg-sys-blue pr-4 pl-3.5 text-sm font-semibold text-foreground-inverted transition-colors duration-150 hover:bg-sys-blue/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sys-blue"
        >
          <span className="flex size-3 items-center justify-center">
            {playing ? (
              <svg
                aria-hidden="true"
                width="11"
                height="12"
                viewBox="0 0 11 12"
                fill="currentColor"
              >
                <path d="M1 .5h3v11H1zM7 .5h3v11H7z" />
              </svg>
            ) : (
              // Triangle nudged 1px right for optical centering.
              <svg
                aria-hidden="true"
                width="11"
                height="12"
                viewBox="0 0 11 12"
                fill="currentColor"
                className="translate-x-px"
              >
                <path d="M10.3 5.48a.6.6 0 0 1 0 1.04l-8.4 4.9A.6.6 0 0 1 1 10.9V1.1A.6.6 0 0 1 1.9.58Z" />
              </svg>
            )}
          </span>
          <span className="relative">
            {/* Width stabilizer: the longest label reserves the space. */}
            <span className="invisible">Replay</span>
            <span className="absolute inset-0 text-left">
              {playing ? "Pause" : atEnd ? "Replay" : "Play"}
            </span>
          </span>
        </button>

        <IconBtn
          label="Next step (→)"
          shortcut="ArrowRight"
          onClick={() => goTo(index + 1)}
          disabled={atEnd}
        >
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="currentColor"
          >
            <path d="M3.5 2.2v9.6a.6.6 0 0 0 .95.49l6.45-4.8a.6.6 0 0 0 0-.98L4.45 1.71a.6.6 0 0 0-.95.49Z" />
          </svg>
        </IconBtn>
        <IconBtn
          label="Jump to end (End)"
          shortcut="End"
          onClick={() => goTo(last)}
          disabled={atEnd}
        >
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="currentColor"
          >
            <path d="M10.2 1.5H12v11h-1.8zM2 2.2v9.6a.6.6 0 0 0 .95.49l6.45-4.8a.6.6 0 0 0 0-.98L2.95 1.71A.6.6 0 0 0 2 2.2Z" />
          </svg>
        </IconBtn>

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

        <div
          role="group"
          aria-label="Playback speed"
          className="flex rounded-lg bg-fill p-0.5"
        >
          {[0.5, 1, 2, 4].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              aria-pressed={speed === s}
              aria-label={`${s}× speed`}
              data-active={speed === s || undefined}
              className="relative rounded-md px-3 py-3 text-sm text-foreground-subtle tabular-nums transition-[color] duration-150 ease-out before:absolute before:inset-x-0 before:-inset-y-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sys-blue data-active:bg-background data-active:text-foreground dark:data-active:bg-fill-strong"
            >
              <span className="relative">{s}×</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
