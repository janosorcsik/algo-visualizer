// Unicode superscripts (², ³, ⁿ…) render from fallback fonts in Mona Sans /
// Geist Mono, which looks off. Render them as real <sup> digits instead so
// every glyph comes from the same font.
//
// The × (multiply) glyph is also handled here: Mona Sans draws it small — its
// arm tips end level with the crossbar of "4", so "4×" reads as one stroke.
// Wrapping it in .times enlarges it from its optical center (see styles.css).
const SUP_CHARS = { "¹": "1", "²": "2", "³": "3", ⁿ: "n" };
const TOKEN_RE = /([¹²³ⁿ]+|×)/;
const toAscii = (run) => [...run].map((c) => SUP_CHARS[c]).join("");

// Plain-text version: returns children for JSX (strings + styled elements).
export function sup(text) {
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
    return TOKEN_RE.test(part) ? <sup key={i}>{toAscii(part)}</sup> : part;
  });
}

// HTML-string version for dangerouslySetInnerHTML content.
export function supHtml(html) {
  return html
    .replace(/[¹²³ⁿ]+/g, (run) => `<sup>${toAscii(run)}</sup>`)
    .replaceAll("×", '<span class="times">×</span>');
}
