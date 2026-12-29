import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { cn } from "../lib/cn";
import { useModal } from "../lib/useModal";
import Icon from "./Icon";
import { Kbd } from "./ui";
import type { TopicMeta } from "../types";

const optionId = (id: string) => `palette-option-${id}`;

// Cmd+K quick-open dialog: fuzzy-ish (substring) search over topic titles and
// categories, with full keyboard support (↑ ↓ Enter Esc).
interface CommandPaletteProps {
  open: boolean;
  topics: readonly TopicMeta[];
  onSelect: (id: string) => void;
  onClose: () => void;
}

export default function CommandPalette({
  open,
  topics,
  onSelect,
  onClose,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  useModal(open, panelRef, onClose);

  // Fresh state every time the palette opens — reset during render so there
  // is no stale query visible when the panel opens.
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

  const pick = (topic: TopicMeta | undefined) => {
    if (!topic) return;
    onSelect(topic.id);
    onClose();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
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
    // Opened from the keyboard many times a day, so it appears instantly.
    open && (
      <>
        <div className="fixed inset-0 z-60 bg-scrim" onClick={onClose} />
        <div className="pointer-events-none fixed inset-x-0 top-24 z-60 flex justify-center px-4">
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Search topics"
            className="pointer-events-auto w-full max-w-md overflow-hidden rounded-lg bg-surface shadow-2xl inset-ring inset-ring-separator"
          >
            <div className="flex h-12 items-center gap-2 border-b border-separator px-4">
              <Icon name="search" className="shrink-0 text-foreground-subtle" />
              <input
                autoFocus
                type="text"
                role="combobox"
                aria-expanded={results.length > 0}
                aria-controls={
                  results.length > 0 ? "palette-listbox" : undefined
                }
                aria-autocomplete="list"
                aria-activedescendant={active ? optionId(active.id) : undefined}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  // A stale index could point past the end of the shorter list.
                  setHighlight(0);
                }}
                onKeyDown={onKeyDown}
                placeholder="Search topics…"
                aria-label="Search topics"
                className="h-full w-full bg-transparent text-base text-foreground outline-none placeholder:text-foreground-subtle"
              />
              <Kbd>esc</Kbd>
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
                      "flex h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-sm px-3 text-left text-sm",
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
          </div>
        </div>
      </>
    )
  );
}
