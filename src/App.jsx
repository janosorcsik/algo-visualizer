import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { topicsMeta, topicLoaders, groups } from "./data/topics/index.js";
import TopicView from "./components/TopicView.jsx";
import CommandPalette from "./components/CommandPalette.jsx";

function TopicButton({ topic, isActive, onSelect, pillId, activeId }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(topic.id)}
        aria-current={isActive ? "true" : undefined}
        data-active={isActive || undefined}
        className="relative w-full rounded-lg px-3 py-2 text-left text-sm text-neutral-400 transition-[color,background-color,scale] duration-150 ease-out hover:text-neutral-100 not-data-active:hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-96 data-active:font-medium data-active:text-neutral-100"
      >
        {isActive && (
          <m.span
            layoutId={pillId}
            layoutDependency={activeId}
            className="absolute inset-0 rounded-lg bg-white/10"
            transition={{ type: "spring", duration: 0.35, bounce: 0 }}
          />
        )}
        <span className="relative">{topic.title}</span>
      </button>
    </li>
  );
}

function Sidebar({ activeId, onSelect, pillId, onSearch }) {
  return (
    <>
      <header className="px-3">
        <h1 className="font-display text-sm font-semibold tracking-tight text-balance text-neutral-100">
          Algorithm Visualizer
        </h1>
        <p className="mt-0.5 text-xs text-neutral-500">
          Step-by-step algorithm animations
        </p>
      </header>

      <button
        type="button"
        onClick={onSearch}
        className="mt-4 flex w-full items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-left text-sm text-neutral-500 inset-ring inset-ring-white/10 transition-[color,background-color] duration-150 ease-out hover:text-neutral-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <svg
          viewBox="0 0 16 16"
          className="size-3.5 shrink-0 fill-current"
          aria-hidden="true"
        >
          <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a.007.007 0 0 1-.017.016ZM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z" />
        </svg>
        <span className="flex-1">Search…</span>
        <kbd className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[11px]">
          ⌘K
        </kbd>
      </button>

      <nav className="mt-5">
        {groups.map((g, gi) => (
          <section key={g.group} className={gi > 0 ? "mt-10" : ""}>
            <h2 className="px-3 pb-2 text-xs font-semibold tracking-wider text-neutral-600 uppercase">
              {g.group}
            </h2>
            {g.categories.map((c) => (
              <div key={c.category}>
                {/* Skip the subheader when the whole group is one category —
                    it would just repeat the group title. */}
                {g.categories.length > 1 && (
                  <h3 className="px-3 pt-3 pb-1.5 text-xs text-neutral-500">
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

export default function App() {
  const [activeId, setActiveId] = useState(topicsMeta[0].id);
  const [activeTopic, setActiveTopic] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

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
    let cancelled = false;
    setActiveTopic(null); // clear while loading
    topicLoaders[activeId]().then((m) => {
      if (!cancelled) setActiveTopic(m.default);
    });
    return () => { cancelled = true; };
  }, [activeId]);

  // Update document title and scroll position immediately from metadata —
  // no need to wait for the full topic load.
  useEffect(() => {
    const meta = topicsMeta.find((t) => t.id === activeId);
    document.title = `${meta.title} – Algorithm Visualizer`;
    window.scrollTo(0, 0);
  }, [activeId]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <div className="min-h-dvh lg:flex">
      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-white/10 bg-neutral-950/90 px-3 py-2 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          className="flex size-10 items-center justify-center rounded-lg text-neutral-400 transition-[color,background-color,scale] duration-150 ease-out hover:bg-white/5 hover:text-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-96"
        >
          <svg
            viewBox="0 0 16 16"
            className="size-4 fill-current"
            aria-hidden="true"
          >
            <path d="M1 3h14v1.5H1V3Zm0 4.25h14v1.5H1v-1.5Zm0 4.25h14V13H1v-1.5Z" />
          </svg>
        </button>
        <span className="font-display text-sm font-semibold tracking-tight text-neutral-100">
          Algorithm Visualizer
        </span>
      </header>

      <aside className="hidden scrollbar-thin border-r border-white/10 px-3 py-5 lg:sticky lg:top-0 lg:block lg:h-dvh lg:w-72 lg:shrink-0 lg:overflow-y-auto">
        <Sidebar
          activeId={activeId}
          onSelect={setActiveId}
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
              role="dialog"
              aria-modal="true"
              aria-label="Navigation"
              className="fixed inset-y-0 left-0 z-50 w-72 scrollbar-thin overflow-y-auto border-r border-white/10 bg-neutral-950/90 px-3 py-5 backdrop-blur lg:hidden"
              initial={{ transform: "translateX(-100%)" }}
              animate={{ transform: "translateX(0px)" }}
              exit={{ transform: "translateX(-100%)" }}
              transition={{ type: "spring", duration: 0.35, bounce: 0 }}
            >
              <Sidebar
                activeId={activeId}
                onSelect={(id) => {
                  setActiveId(id);
                  setMenuOpen(false);
                }}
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
        onSelect={setActiveId}
        onClose={() => setPaletteOpen(false)}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-(--page-px) py-12 [--page-px:--spacing(4)] lg:[--page-px:--spacing(10)]">
        {activeTopic ? (
          <TopicView key={activeId} topic={activeTopic} />
        ) : (
          // Reserve height while the topic module loads to avoid layout shift.
          <div className="min-h-96" />
        )}
      </main>
    </div>
  );
}
