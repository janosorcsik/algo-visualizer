import { useState } from "react";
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

export default function CodeTabs({ code }) {
  const [lang, setLang] = useState("javascript");

  return (
    <div className="-mx-(--page-px) border-y border-white/10 lg:mx-0">
      <div className="flex gap-1 border-b border-white/10 px-3 pt-2.5 pb-0">
        {LANGS.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => setLang(l.id)}
            className={cn(
              "relative rounded-t-lg px-3.5 py-2.5 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white",
              lang === l.id
                ? "font-medium text-neutral-100"
                : "text-neutral-500 hover:text-neutral-100",
            )}
          >
            {l.label}
            {lang === l.id && (
              <m.span
                layoutId="code-tab"
                layoutDependency={lang}
                className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-white"
                transition={{ type: "spring", duration: 0.3, bounce: 0 }}
              />
            )}
          </button>
        ))}
      </div>
      <div className="scrollbar-thin overflow-x-auto">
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
              className="w-fit min-w-full p-5 font-mono text-xs leading-relaxed text-neutral-300"
            >
              {code[lang].trim()}
            </SyntaxHighlighter>
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
