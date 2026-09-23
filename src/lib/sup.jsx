// Unicode superscripts (², ³, ⁿ…) and subscripts (₂…) render from fallback
// fonts in Mona Sans / Geist Mono, which looks off. Render them as real
// <sup>/<sub> characters instead so every glyph comes from the same font.
//
// The × (multiply) glyph is also handled here: Mona Sans draws it small — its
// arm tips end level with the crossbar of "4", so "4×" reads as one stroke.
// Wrapping it in .times enlarges it from its optical center (see styles.css).
const SUP_CHARS = {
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
const SUB_CHARS = {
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
const TOKEN_RE = new RegExp(`(${SUP_CLASS}+|${SUB_CLASS}+|×)`);

const toAscii = (run, map) => [...run].map((c) => map[c]).join("");

// Plain-text version: returns children for JSX (strings + styled elements).
export function sup(text) {
  if (text == null) return text;
  const parts = String(text).split(TOKEN_RE);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    if (part === "×") {
      return (
        <span key={i} className="times">
          ×
        </span>
      );
    }
    if (SUP_RUN.test(part))
      return <sup key={i}>{toAscii(part, SUP_CHARS)}</sup>;
    if (SUB_RUN.test(part))
      return <sub key={i}>{toAscii(part, SUB_CHARS)}</sub>;
    return part;
  });
}

// HTML-string version for dangerouslySetInnerHTML content.
export function supHtml(html) {
  return html
    .replace(
      new RegExp(`${SUP_CLASS}+`, "g"),
      (run) => `<sup>${toAscii(run, SUP_CHARS)}</sup>`,
    )
    .replace(
      new RegExp(`${SUB_CLASS}+`, "g"),
      (run) => `<sub>${toAscii(run, SUB_CHARS)}</sub>`,
    )
    .replaceAll("×", '<span class="times">×</span>');
}
