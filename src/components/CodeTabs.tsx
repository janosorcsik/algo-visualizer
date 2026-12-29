import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "../lib/cn";
import { get } from "../lib/get";
import { Band } from "./ui";
import type { Language } from "../types";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import js from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import csharp from "react-syntax-highlighter/dist/esm/languages/prism/csharp";
import go from "react-syntax-highlighter/dist/esm/languages/prism/go";

SyntaxHighlighter.registerLanguage("javascript", js);
SyntaxHighlighter.registerLanguage("csharp", csharp);
SyntaxHighlighter.registerLanguage("go", go);

const LANGS: { id: Language; label: string }[] = [
  { id: "javascript", label: "JavaScript" },
  { id: "csharp", label: "C#" },
  { id: "go", label: "Go" },
];

// The chosen language is remembered across topics and visits.
const STORAGE_KEY = "code-lang";
function storedLang(): Language {
  try {
    const id = localStorage.getItem(STORAGE_KEY);
    const stored = LANGS.find((l) => l.id === id);
    if (stored) return stored.id;
  } catch {
    // Storage can be unavailable (private mode, blocked cookies).
  }
  return get(LANGS, 0).id;
}

export default function CodeTabs({ code }: { code: Record<Language, string> }) {
  const [lang, setLangState] = useState(storedLang);
  const tabRefs = useRef<Partial<Record<Language, HTMLButtonElement | null>>>(
    {},
  );
  const setLang = (id: Language) => {
    setLangState(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Not persisted; the tab still switches.
    }
  };

  // WAI-ARIA tabs: arrow keys move between tabs (and select them).
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = LANGS.findIndex((l) => l.id === lang);
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (i + 1) % LANGS.length;
    else if (e.key === "ArrowLeft")
      next = (i - 1 + LANGS.length) % LANGS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = LANGS.length - 1;
    if (next == null) return;
    e.preventDefault();
    const { id } = get(LANGS, next);
    setLang(id);
    tabRefs.current[id]?.focus();
  };

  return (
    <Band>
      <div
        role="tablist"
        aria-label="Implementation language"
        onKeyDown={onKeyDown}
        className="flex gap-1 border-b border-separator px-1"
      >
        {LANGS.map((l) => (
          <button
            key={l.id}
            ref={(el) => {
              tabRefs.current[l.id] = el;
            }}
            type="button"
            role="tab"
            id={`code-tab-${l.id}`}
            aria-selected={lang === l.id}
            aria-controls="code-panel"
            tabIndex={lang === l.id ? 0 : -1}
            onClick={() => setLang(l.id)}
            className={cn(
              "relative h-11 px-3 text-sm transition-colors focus-visible:-outline-offset-2",
              lang === l.id
                ? "text-foreground"
                : "text-foreground-subtle hover:text-foreground",
            )}
          >
            {l.label}
            {lang === l.id && (
              <span
                aria-hidden="true"
                className="absolute inset-x-3 -bottom-px h-0.5 bg-foreground"
              />
            )}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="code-panel"
        aria-labelledby={`code-tab-${lang}`}
        tabIndex={0}
        className="scrollbar-thin overflow-x-auto focus-visible:-outline-offset-2"
      >
        {/* Switching language swaps the code instantly: a fade would only
            delay what was just asked for. */}
        <SyntaxHighlighter
          language={lang}
          useInlineStyles={false}
          className="w-fit min-w-full p-4 font-mono text-sm/6 text-foreground"
        >
          {code[lang].trim()}
        </SyntaxHighlighter>
      </div>
    </Band>
  );
}
