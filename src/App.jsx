import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { topicsMeta, topicLoaders, groups } from "./data/topics/index.js";
import TopicView from "./components/TopicView.jsx";
import CommandPalette from "./components/CommandPalette.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { useModal } from "./lib/useModal.js";

// The active topic lives in the URL hash (#/dijkstra) so it survives a
// reload, can be shared, and works with the browser's back button.
const topicHref = (id) => `#/${id}`;
function idFromHash() {
  const id = decodeURIComponent(window.location.hash.replace(/^#\/?/, ""));
  return topicLoaders[id] ? id : topicsMeta[0].id;
}

function TopicButton({ topic, isActive, onSelect, pillId, activeId }) {
  return (
    <li>
      <a
        href={topicHref(topic.id)}
        onClick={() => onSelect?.(topic.id)}
        aria-current={isActive ? "page" : undefined}
        data-active={isActive || undefined}
        className="relative block w-full rounded-lg px-3 py-2 text-left text-sm text-foreground-muted transition-[color,background-color,scale] duration-150 ease-out hover:text-foreground not-data-active:hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground data-active:font-medium data-active:text-foreground motion-safe:active:scale-96"
      >
        {isActive && (
          <m.span
            layoutId={pillId}
            layoutDependency={activeId}
            className="absolute inset-0 rounded-lg bg-white/10"
            transition={{ type: "spring", duration: 0.35, bounce: 0 }}
          />
        )}
        <span className="relative block truncate" title={topic.title}>
          {topic.title}
        </span>
      </a>
    </li>
  );
}

function Sidebar({ activeId, onSelect = undefined, pillId, onSearch }) {
  return (
    <>
      <header className="px-3">
        <h1 className="font-display text-sm font-semibold tracking-tight text-balance text-foreground">
          Algorithm Visualizer
        </h1>
        <p className="mt-0.5 text-xs text-foreground-subtle">
          Step-by-step algorithm animations
        </p>
      </header>

      <button
        type="button"
        onClick={onSearch}
        className="mt-4 flex w-full items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-left text-sm text-foreground-subtle inset-ring inset-ring-white/10 transition-[color,background-color] duration-150 ease-out hover:text-foreground-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground active:bg-white/10"
      >
        <svg
          viewBox="0 0 16 16"
          className="size-3.5 shrink-0 fill-current"
          aria-hidden="true"
        >
          <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a.007.007 0 0 1-.017.016ZM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z" />
        </svg>
        <span className="flex-1">Search…</span>
        <kbd className="rounded border border-white/10 px-1.5 py-0.5 text-[11px]">
          ⌘K
        </kbd>
      </button>

      <nav className="mt-5">
        {groups.map((g, gi) => (
          <section key={g.group} className={gi > 0 ? "mt-10" : ""}>
            <h2 className="px-3 pb-2 text-sm font-semibold text-foreground">
              {g.group}
            </h2>
            {g.categories.map((c) => (
              <div key={c.category}>
                {/* Skip the subheader when the whole group is one category —
                    it would just repeat the group title. */}
                {g.categories.length > 1 && (
                  <h3 className="px-3 pt-3 pb-1.5 text-xs text-foreground-subtle">
                    {c.category}
                  </h3>
                )}
                <ul>
                  {c.topics.map((t) => (
                    <TopicButton
                      key={t.id}
                      topic={t}
                      isActive={t.id === activeId}
                      onSelect={onSelect}
                      pillId={pillId}
                      activeId={activeId}
                    />
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </nav>
    </>
  );
}

function ErrorNotice({ message, onRetry = undefined }) {
  return (
    <div
      role="alert"
      className="flex min-h-96 flex-col items-center justify-center gap-4 text-center"
    >
      <p className="max-w-sm text-sm text-pretty text-foreground-muted">
        {message}
      </p>
      <div className="flex gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-foreground-inverted transition-[background-color,scale] duration-150 hover:bg-foreground-inverted-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-safe:active:scale-96"
          >
            Try again
          </button>
        )}
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg bg-white/5 px-4 py-2 text-sm text-foreground-secondary inset-ring inset-ring-white/10 transition-[color,background-color,scale] duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-safe:active:scale-96"
        >
          Reload page
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [activeId, setActiveId] = useState(idFromHash);
  const [activeTopic, setActiveTopic] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [retry, setRetry] = useState(0);
  const [loadKey, setLoadKey] = useState(() => `${idFromHash()}:0`);

  // When the topic or retry counter changes, reset loading state during render
  // rather than synchronously inside the effect.
  const nextLoadKey = `${activeId}:${retry}`;
  if (nextLoadKey !== loadKey) {
    setLoadKey(nextLoadKey);
    setActiveTopic(null);
    setLoadError(null);
  }
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const drawerRef = useRef(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useModal(menuOpen, drawerRef, closeMenu);

  // The hash is the source of truth: links and the palette write to it, and
  // this listener (also fired by back/forward) updates the state.
  useEffect(() => {
    const onHash = () => setActiveId(idFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const selectTopic = useCallback((id) => {
    window.location.hash = topicHref(id);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for the command palette.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Load the full topic data on demand whenever the active id changes.
  useEffect(() => {
    // A slower, older load must not overwrite the topic picked after it.
    let cancelled = false;
    topicLoaders[activeId]()
      .then((m) => {
        if (!cancelled) setActiveTopic(m.default);
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error);
      });
    return () => {
      cancelled = true;
    };
  }, [activeId, retry]);

  // Update document title and scroll position immediately from metadata —
  // no need to wait for the full topic load.
  useEffect(() => {
    const meta = topicsMeta.find((t) => t.id === activeId);
    document.title = `${meta.title} – Algorithm Visualizer`;
    window.scrollTo(0, 0);
  }, [activeId]);

  return (
    <div className="min-h-dvh lg:flex">
      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-white/10 bg-surface/90 px-3 py-2 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="nav-drawer"
          className="flex size-10 items-center justify-center rounded-lg text-foreground-muted transition-[color,background-color,scale] duration-150 ease-out hover:bg-white/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-safe:active:scale-96"
        >
          <svg
            viewBox="0 0 16 16"
            className="size-4 fill-current"
            aria-hidden="true"
          >
            <path d="M1 3h14v1.5H1V3Zm0 4.25h14v1.5H1v-1.5Zm0 4.25h14V13H1v-1.5Z" />
          </svg>
        </button>
        <span className="font-display text-sm font-semibold tracking-tight text-foreground">
          Algorithm Visualizer
        </span>
      </header>

      <aside className="hidden scrollbar-thin border-r border-white/10 px-3 py-5 lg:sticky lg:top-0 lg:block lg:h-dvh lg:w-72 lg:shrink-0 lg:overflow-y-auto">
        <Sidebar
          activeId={activeId}
          pillId="nav-active"
          onSearch={() => setPaletteOpen(true)}
        />
      </aside>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <>
            <m.div
              key="backdrop"
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
            />
            <m.aside
              key="drawer"
              ref={drawerRef}
              id="nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation"
              className="fixed inset-y-0 left-0 z-50 w-72 scrollbar-thin overflow-y-auto border-r border-white/10 bg-surface/90 px-3 py-5 backdrop-blur lg:hidden"
              initial={{ transform: "translateX(-100%)" }}
              animate={{ transform: "translateX(0px)" }}
              exit={{ transform: "translateX(-100%)" }}
              transition={{ type: "spring", duration: 0.35, bounce: 0 }}
            >
              <Sidebar
                activeId={activeId}
                onSelect={closeMenu}
                pillId="nav-active-drawer"
                onSearch={() => {
                  setMenuOpen(false);
                  setPaletteOpen(true);
                }}
              />
            </m.aside>
          </>
        )}
      </AnimatePresence>

      <CommandPalette
        open={paletteOpen}
        topics={topicsMeta}
        onSelect={selectTopic}
        onClose={() => setPaletteOpen(false)}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-(--page-px) py-12 [--page-px:--spacing(4)] lg:[--page-px:--spacing(10)]">
        {loadError ? (
          <ErrorNotice
            message="This topic failed to load. Check your connection, or reload the page if the app was just updated."
            onRetry={() => setRetry((n) => n + 1)}
          />
        ) : activeTopic ? (
          <ErrorBoundary
            key={activeId}
            fallback={() => (
              <ErrorNotice message="Something went wrong while showing this topic." />
            )}
          >
            <TopicView topic={activeTopic} />
          </ErrorBoundary>
        ) : (
          // Reserve height while the topic module loads to avoid layout shift.
          <div className="min-h-96" />
        )}
      </main>
    </div>
  );
}
