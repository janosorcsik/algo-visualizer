import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { cn } from "../lib/cn.js";
import { useModal } from "../lib/useModal.js";

const optionId = (id) => `palette-option-${id}`;

// Cmd+K quick-open dialog: fuzzy-ish (substring) search over topic titles and
// categories, with full keyboard support (↑ ↓ Enter Esc).
export default function CommandPalette({ open, topics, onSelect, onClose }) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  const panelRef = useRef(null);
  const listRef = useRef(null);
  useModal(open, panelRef, onClose);

  // Fresh state every time the palette opens — reset during render so there
  // is no stale query visible when the panel animates in.
  if (open && !wasOpen) {
    setWasOpen(true);
    setQuery("");
    setHighlight(0);
  } else if (!open && wasOpen) {
    setWasOpen(false);
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return topics;
    return topics.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q),
    );
  }, [query, topics]);

  // Keep the highlighted row visible while arrowing through a long list.
  useEffect(() => {
    listRef.current?.children[highlight]?.scrollIntoView({ block: "nearest" });
  }, [highlight]);

  const pick = (topic) => {
    if (!topic) return;
    onSelect(topic.id);
    onClose();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(results[highlight]);
    }
  };

  const active = results[highlight];

  return (
    <AnimatePresence>
      {open && (
        <>
          <m.div
            key="palette-backdrop"
            className="fixed inset-0 z-60 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            onClick={onClose}
          />
          <div className="pointer-events-none fixed inset-x-0 top-24 z-60 flex justify-center px-4">
            <m.div
              key="palette-panel"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Search topics"
              className="pointer-events-auto w-full max-w-md overflow-hidden rounded-xl bg-surface/95 shadow-2xl inset-ring inset-ring-separator backdrop-blur"
              initial={{ opacity: 0, transform: "scale(0.97)" }}
              animate={{ opacity: 1, transform: "scale(1)" }}
              exit={{ opacity: 0, transform: "scale(0.97)" }}
              transition={{ duration: 0.15, ease: "easeOut" }}
            >
              {/* The ring sits on the row (inside the rounded panel) instead of the bare input. */}
              <div className="flex items-center gap-2 rounded-t-xl border-b border-separator px-4 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-sys-blue">
                <svg
                  viewBox="0 0 16 16"
                  className="size-4 shrink-0 fill-foreground-subtle"
                  aria-hidden="true"
                >
                  <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a.007.007 0 0 1-.017.016ZM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z" />
                </svg>
                <input
                  autoFocus
                  type="text"
                  role="combobox"
                  aria-expanded={results.length > 0}
                  aria-controls={
                    results.length > 0 ? "palette-listbox" : undefined
                  }
                  aria-autocomplete="list"
                  aria-activedescendant={
                    active ? optionId(active.id) : undefined
                  }
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    // A stale index could point past the end of the shorter list.
                    setHighlight(0);
                  }}
                  onKeyDown={onKeyDown}
                  placeholder="Search topics…"
                  aria-label="Search topics"
                  className="w-full bg-transparent py-3 text-base text-foreground outline-none placeholder:text-foreground-subtle"
                />
                <kbd className="rounded border border-separator px-1.5 py-0.5 text-xs text-foreground-subtle">
                  esc
                </kbd>
              </div>

              {results.length > 0 ? (
                <ul
                  ref={listRef}
                  id="palette-listbox"
                  role="listbox"
                  aria-label="Topics"
                  className="max-h-80 scrollbar-thin overflow-y-auto p-2"
                >
                  {results.map((t, i) => (
                    <li
                      key={t.id}
                      id={optionId(t.id)}
                      role="option"
                      aria-selected={i === highlight}
                      onClick={() => pick(t)}
                      // Only a real pointer movement highlights: a row sliding
                      // under a resting cursor (list scrolls or re-filters)
                      // must not steal the highlight from the keyboard.
                      onMouseMove={(e) => {
                        if (e.movementX !== 0 || e.movementY !== 0) {
                          setHighlight(i);
                        }
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-baseline justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm",
                        i === highlight
                          ? "bg-fill-strong text-foreground"
                          : "text-foreground-secondary",
                      )}
                    >
                      <span className="truncate">{t.title}</span>
                      <span className="shrink-0 text-xs text-foreground-subtle">
                        {t.category}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p
                  role="status"
                  className="px-4 py-6 text-center text-sm text-foreground-subtle"
                >
                  No topics match “{query}”. Try a different title or category.
                </p>
              )}
            </m.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
