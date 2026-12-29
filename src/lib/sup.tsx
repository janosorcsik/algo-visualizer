import type { ReactNode } from "react";

// Unicode superscripts (², ³, ⁿ…) and subscripts (₂…) render from fallback
// fonts in many system fonts, which looks off. Render them as real
// <sup>/<sub> characters instead so every glyph comes from the same font.
const SUP_CHARS: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁺": "+",
  "⁻": "−",
  ⁿ: "n",
};
const SUB_CHARS: Record<string, string> = {
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
};
const SUP_CLASS = "[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ]";
const SUB_CLASS = "[₀₁₂₃₄₅₆₇₈₉]";
const SUP_RUN = new RegExp(`^${SUP_CLASS}+$`);
const SUB_RUN = new RegExp(`^${SUB_CLASS}+$`);
// Exponents with no Unicode superscript form are written as x^(…).
const CARET = "\\^\\(([^()]*)\\)";
const CARET_RUN = new RegExp(`^${CARET}$`);
const TOKEN_RE = new RegExp(`(${SUP_CLASS}+|${SUB_CLASS}+|\\^\\([^()]*\\))`);

const toAscii = (run: string, map: Record<string, string>) =>
  [...run].map((c) => map[c]).join("");

// Plain-text version: returns children for JSX (strings + styled elements).
export function sup<T extends string | number | null | undefined>(
  text: T,
): T | ReactNode[] {
  if (text == null) return text;
  const parts = String(text).split(TOKEN_RE);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    if (SUP_RUN.test(part))
      return <sup key={i}>{toAscii(part, SUP_CHARS)}</sup>;
    if (SUB_RUN.test(part))
      return <sub key={i}>{toAscii(part, SUB_CHARS)}</sub>;
    const caret = CARET_RUN.exec(part);
    if (caret) return <sup key={i}>{caret[1]}</sup>;
    return part;
  });
}

// HTML-string version for dangerouslySetInnerHTML content.
export function supHtml(html: string) {
  return html
    .replace(
      new RegExp(`${SUP_CLASS}+`, "g"),
      (run) => `<sup>${toAscii(run, SUP_CHARS)}</sup>`,
    )
    .replace(
      new RegExp(`${SUB_CLASS}+`, "g"),
      (run) => `<sub>${toAscii(run, SUB_CHARS)}</sub>`,
    )
    .replace(new RegExp(CARET, "g"), "<sup>$1</sup>");
}
