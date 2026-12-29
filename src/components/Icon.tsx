import { cn } from "../lib/cn";

// One icon set: 16×16 grid, 1.5 stroke, round joins, currentColor. Glyphs
// that read as solid shapes (play, pause) are filled with the same color.
// Two sizes only: 16 (inline with text-sm) and 20 (standalone in a 44px
// button).
const PATHS = {
  search: (
    <>
      <circle cx="7" cy="7" r="4.75" />
      <path d="m10.5 10.5 3.75 3.75" />
    </>
  ),
  menu: <path d="M2.5 4h11M2.5 8h11M2.5 12h11" />,
  close: <path d="m3.5 3.5 9 9m0-9-9 9" />,
  "chevron-left": <path d="M10 3 5 8l5 5" />,
  "chevron-right": <path d="m6 3 5 5-5 5" />,
  // Nudged right of center: a triangle's visual weight sits left of its box.
  play: <path d="M5 3.2v9.6L12.5 8z" fill="currentColor" />,
  pause: <path d="M4.5 3.5h2v9h-2zM9.5 3.5h2v9h-2z" fill="currentColor" />,
  replay: (
    <>
      <path d="M3 8a5 5 0 1 0 1.5-3.6" />
      <path d="M3 2.5v2.75h2.75" />
    </>
  ),
};

export type IconName = keyof typeof PATHS;

export default function Icon({
  name,
  size = 16,
  className,
}: {
  name: IconName;
  size?: 16 | 20;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("shrink-0", className)}
    >
      {PATHS[name]}
    </svg>
  );
}
