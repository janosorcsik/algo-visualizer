import { useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { cn } from "../lib/cn.js";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import js from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import csharp from "react-syntax-highlighter/dist/esm/languages/prism/csharp";
import go from "react-syntax-highlighter/dist/esm/languages/prism/go";

SyntaxHighlighter.registerLanguage("javascript", js);
SyntaxHighlighter.registerLanguage("csharp", csharp);
SyntaxHighlighter.registerLanguage("go", go);

const LANGS = [
  { id: "javascript", label: "JavaScript" },
  { id: "csharp", label: "C#" },
  { id: "go", label: "Go" },
];

// The chosen language is remembered across topics and visits.
const STORAGE_KEY = "code-lang";
function storedLang() {
  try {
    const id = localStorage.getItem(STORAGE_KEY);
    if (LANGS.some((l) => l.id === id)) return id;
  } catch {
    // Storage can be unavailable (private mode, blocked cookies).
  }
  return LANGS[0].id;
}

export default function CodeTabs({ code }) {
  const [lang, setLangState] = useState(storedLang);
  const tabRefs = useRef({});
  const setLang = (id) => {
    setLangState(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Not persisted; the tab still switches.
    }
  };

  // WAI-ARIA tabs: arrow keys move between tabs (and select them).
  const onKeyDown = (e) => {
    const i = LANGS.findIndex((l) => l.id === lang);
    let next = null;
    if (e.key === "ArrowRight") next = (i + 1) % LANGS.length;
    else if (e.key === "ArrowLeft")
      next = (i - 1 + LANGS.length) % LANGS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = LANGS.length - 1;
    if (next == null) return;
    e.preventDefault();
    setLang(LANGS[next].id);
    tabRefs.current[LANGS[next].id]?.focus();
  };

  return (
    <div className="-mx-(--page-px) border-y border-separator lg:mx-0">
      <div
        role="tablist"
        aria-label="Implementation language"
        onKeyDown={onKeyDown}
        className="flex gap-1 border-b border-separator px-3 pt-2.5 pb-0"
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
              "relative rounded-t-lg px-3.5 py-2.5 text-sm transition-[color,background-color] duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sys-blue active:bg-fill",
              lang === l.id
                ? "font-medium text-foreground"
                : "text-foreground-subtle hover:text-foreground",
            )}
          >
            {l.label}
            {lang === l.id && (
              <span
                aria-hidden="true"
                className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-foreground"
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
        className="scrollbar-thin overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sys-blue"
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={lang}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{
              opacity: 0,
              transition: { duration: 0.08, ease: "easeOut" },
            }}
            transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
          >
            <SyntaxHighlighter
              language={lang}
              useInlineStyles={false}
              className="w-fit min-w-full p-5 font-mono text-sm leading-relaxed text-foreground-secondary"
            >
              {code[lang].trim()}
            </SyntaxHighlighter>
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
