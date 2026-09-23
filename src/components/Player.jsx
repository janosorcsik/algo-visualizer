import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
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

function IconBtn({ children, label, onClick, disabled }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex size-10 items-center justify-center rounded-lg text-neutral-500 transition-[color,background-color,scale] duration-150 ease-out not-disabled:hover:bg-white/5 not-disabled:hover:text-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white not-disabled:active:scale-96 disabled:opacity-35"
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
  useEffect(() => {
    if (playing && atEnd) setPlaying(false);
  }, [playing, atEnd]);

  const togglePlay = () => {
    if (atEnd && !playing) setIndex(0);
    setPlaying((p) => !p);
  };
  const goTo = (i) => {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(last, i)));
  };

  // Keyboard: Space/K play-pause, ←/→ step, Home/End jump. Skipped while a
  // dialog is open or when the key belongs to a focused control.
  const keyHandler = useRef(null);
  const handleKey = (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.querySelector('[aria-modal="true"]')) return;
    const t = e.target;
    if (
      t instanceof HTMLElement &&
      (t.isContentEditable ||
        t.closest("input, textarea, select, [role=tablist], [role=listbox]"))
    ) {
      return;
    }
    const onButton = t instanceof HTMLElement && t.closest("button, a");
    if ((e.key === " " && !onButton) || e.key === "k") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(index + 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(last);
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
  // If any step has aux data, reserve the row for every step so the stage doesn't jump.
  const hasAux = useMemo(() => steps.some((s) => s.aux?.length), [steps]);

  return (
    <div className="-mx-(--page-px) divide-y divide-white/10 border-y border-white/10 lg:mx-0">
      <div>
        <div className="scrollbar-thin overflow-x-auto">
          <div className="flex min-h-75 min-w-fit items-center justify-center px-4 py-8">
            <Suspense fallback={null}>
              <Viz step={step} steps={steps} topic={topic} />
            </Suspense>
          </div>
        </div>

        {hasAux && (
          <div className="flex min-h-11.5 items-center justify-center px-4 pb-3">
            <AuxChips aux={step.aux} />
          </div>
        )}
      </div>

      {/* min-h reserves two lines of text-sm/snug so the controls below
          don't jump when a step message wraps. */}
      <div className="flex min-h-15 items-center gap-3 bg-white/5 px-5 py-2.5">
        <span
          aria-label={`Step ${index + 1} of ${steps.length}`}
          className="shrink-0 rounded-md bg-white/10 px-2 py-0.5 font-mono text-xs text-neutral-400 tabular-nums"
        >
          {index + 1}/{steps.length}
        </span>
        {/* Announce step messages to screen readers when stepping manually;
            during autoplay they would pile up, so the region goes quiet. */}
        <div aria-live={playing ? "off" : "polite"} aria-atomic="true">
          <AnimatePresence mode="wait" initial={false}>
            <m.p
              key={index}
              initial={{ opacity: 0, transform: "translateY(3px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              exit={{
                opacity: 0,
                transition: { duration: 0.08, ease: "easeOut" },
              }}
              transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
              className="text-sm leading-snug text-neutral-100"
            >
              {sup(step.message)}
            </m.p>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-4 py-3">
        <IconBtn
          label="Jump to start (Home)"
          onClick={() => goTo(0)}
          disabled={index === 0}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <path d="M2 1.5h1.8v11H2zM12 2.2v9.6a.6.6 0 0 1-.95.49L4.6 7.49a.6.6 0 0 1 0-.98l6.45-4.8a.6.6 0 0 1 .95.49Z" />
          </svg>
        </IconBtn>
        <IconBtn
          label="Previous step (←)"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <path d="M10.5 2.2v9.6a.6.6 0 0 1-.95.49L3.1 7.49a.6.6 0 0 1 0-.98l6.45-4.8a.6.6 0 0 1 .95.49Z" />
          </svg>
        </IconBtn>

        <button
          type="button"
          onClick={togglePlay}
          title="Play / pause (Space)"
          className="flex h-10 items-center gap-2 rounded-lg bg-white pr-4 pl-3.5 text-sm font-semibold text-neutral-950 transition-[background-color,scale] duration-150 hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-96"
        >
          <span className="relative flex size-3 items-center justify-center">
            <AnimatePresence mode="popLayout" initial={false}>
              <m.span
                key={playing ? "pause" : "play"}
                initial={{
                  opacity: 0,
                  transform: "scale(0.25)",
                  filter: "blur(4px)",
                }}
                animate={{
                  opacity: 1,
                  transform: "scale(1)",
                  filter: "blur(0px)",
                }}
                exit={{
                  opacity: 0,
                  transform: "scale(0.25)",
                  filter: "blur(4px)",
                }}
                transition={{ type: "spring", duration: 0.3, bounce: 0 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                {playing ? (
                  <svg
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
                    width="11"
                    height="12"
                    viewBox="0 0 11 12"
                    fill="currentColor"
                    className="translate-x-px"
                  >
                    <path d="M10.3 5.48a.6.6 0 0 1 0 1.04l-8.4 4.9A.6.6 0 0 1 1 10.9V1.1A.6.6 0 0 1 1.9.58Z" />
                  </svg>
                )}
              </m.span>
            </AnimatePresence>
          </span>
          <span className="relative">
            {/* Width stabilizer: the longest label reserves the space. */}
            <span className="invisible">Replay</span>
            <AnimatePresence mode="popLayout" initial={false}>
              <m.span
                key={playing ? "Pause" : atEnd ? "Replay" : "Play"}
                initial={{ opacity: 0, transform: "translateY(3px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                exit={{
                  opacity: 0,
                  transform: "translateY(-3px)",
                  transition: { duration: 0.08, ease: "easeOut" },
                }}
                transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
                className="absolute inset-0 text-left"
              >
                {playing ? "Pause" : atEnd ? "Replay" : "Play"}
              </m.span>
            </AnimatePresence>
          </span>
        </button>

        <IconBtn
          label="Next step (→)"
          onClick={() => goTo(index + 1)}
          disabled={atEnd}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <path d="M3.5 2.2v9.6a.6.6 0 0 0 .95.49l6.45-4.8a.6.6 0 0 0 0-.98L4.45 1.71a.6.6 0 0 0-.95.49Z" />
          </svg>
        </IconBtn>
        <IconBtn
          label="Jump to end (End)"
          onClick={() => goTo(last)}
          disabled={atEnd}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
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
          className="flex rounded-lg bg-white/5 p-0.5"
        >
          {[0.5, 1, 2, 4].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              aria-pressed={speed === s}
              aria-label={`${s}× speed`}
              data-active={speed === s || undefined}
              className="relative rounded-md px-3 py-2.5 font-mono text-xs text-neutral-500 tabular-nums transition-[color,scale] duration-150 ease-out before:absolute before:inset-x-0 before:-inset-y-1 hover:text-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-96 data-active:text-neutral-100"
            >
              {speed === s && (
                <m.span
                  layoutId="speed-active"
                  layoutDependency={speed}
                  className="absolute inset-0 rounded-md bg-white/10"
                  transition={{ type: "spring", duration: 0.3, bounce: 0 }}
                />
              )}
              <span className="relative">
                {s}
                <span className="times">×</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
