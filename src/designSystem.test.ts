import { describe, expect, it } from "vitest";

// The @theme in styles.css is closed: Tailwind's default palette, radii,
// sizes and weights are reset, so an off-system class compiles to nothing and
// fails silently. This test turns that silence into a failure. See DESIGN.md.
const sources: Record<string, string> = import.meta.glob(
  ["./**/*.{ts,tsx}", "!./**/*.test.*", "!./**/*.d.ts"],
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
);

type Rule = [pattern: RegExp, why: string, allowedIn?: RegExp];

const BANNED: Rule[] = [
  [
    /\b(?:bg|text|fill|stroke|border|ring|outline|decoration|divide)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d/,
    "raw palette color; use a semantic token (accent, warning, success, danger, fill…)",
  ],
  [/\b(?:bg|text)-(?:black|white)\b/, "use scrim / foreground-inverted"],
  [
    /\bfont-(?:thin|light|medium|bold|extrabold|black)\b/,
    "weights are 400 or 600",
  ],
  [/\btext-(?:lg|xl|2xl|4xl|5xl)\b/, "type sizes are xs, sm, base, 3xl"],
  [/\brounded-(?:xl|2xl|3xl)\b/, "radii are xs, sm, md, lg, full"],
  [/(?:^|[\s"'`])rounded(?=[\s"'`])/, "bare `rounded`; pick sm, md or lg"],
  [/\b(?:bg|text|fill|stroke|border)-\[#/, "arbitrary hex color"],
  [/#[0-9a-f]{6}\b/i, "hex color in a component; add a token instead"],
  [/focus-visible:outline-(?:\d|accent)/, "the focus ring is global"],
  [/from ["']clsx["']/, "use cn() from lib/cn", /lib\/cn\.ts$/],
  [
    /<svg[^>]*viewBox/,
    "use <Icon>; only drawing surfaces render their own SVG",
    /(?:Icon|shared|GraphViz|SortViz|LinkedListViz)\.tsx$/,
  ],
];

describe("design system", () => {
  for (const [file, source] of Object.entries(sources)) {
    if (file.startsWith("./data/")) continue;
    it(`${file} only uses system tokens`, () => {
      const problems: string[] = [];
      for (const [pattern, why, allowedIn] of BANNED) {
        if (allowedIn?.test(file)) continue;
        const match = source.match(pattern);
        if (match) problems.push(`${match[0].trim()}: ${why}`);
      }
      expect(problems).toEqual([]);
    });
  }
});
