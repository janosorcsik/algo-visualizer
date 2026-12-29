import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { topicsMeta, topicLoaders, groups } from "./data/topics/index";
import type { Topic, TopicMeta } from "./types";
import TopicView from "./components/TopicView";
import CommandPalette from "./components/CommandPalette";
import ErrorBoundary from "./components/ErrorBoundary";
import ErrorNotice from "./components/ErrorNotice";
import { useModal } from "./lib/useModal";
import { get, lookup } from "./lib/get";
import Icon from "./components/Icon";
import { IconButton, Kbd } from "./components/ui";

// The active topic lives in the URL hash (#/dijkstra) so it survives a
// reload, can be shared, and works with the browser's back button.
const topicHref = (id: string) => `#/${id}`;
function idFromHash() {
  let id = "";
  try {
    id = decodeURIComponent(window.location.hash.replace(/^#\/?/, ""));
  } catch {
    // A malformed percent-escape is just another unknown topic.
  }
  // hasOwn: a plain lookup would also accept inherited keys ("constructor").
  return Object.hasOwn(topicLoaders, id) ? id : get(topicsMeta, 0).id;
}
// An unknown hash shows the first topic; make the URL agree with the page.
function normalizeHash(id: string) {
  const { hash } = window.location;
  if (hash && hash !== topicHref(id)) {
    window.history.replaceState(null, "", topicHref(id));
  }
}

const SHORTCUT_HINT = /Mac|iPhone|iPad/.test(navigator.platform)
  ? "⌘K"
  : "Ctrl K";

interface TopicButtonProps {
  topic: TopicMeta;
  isActive: boolean;
  onSelect?: (id: string) => void;
}

function TopicButton({ topic, isActive, onSelect }: TopicButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  // Keep the active topic visible in the long list (deep links, palette,
  // back/forward).
  useEffect(() => {
    if (isActive) ref.current?.scrollIntoView({ block: "nearest" });
  }, [isActive]);

  return (
    <li>
      <a
        ref={ref}
        href={topicHref(topic.id)}
        onClick={() => onSelect?.(topic.id)}
        aria-current={isActive ? "page" : undefined}
        data-active={isActive || undefined}
        className="block w-full scroll-my-12 truncate rounded-md px-3 py-3 text-sm text-foreground-secondary transition-colors hover:text-foreground not-data-active:hover:bg-fill data-active:bg-fill-strong data-active:text-foreground lg:pointer-fine:py-2"
        title={topic.title}
      >
        {topic.title}
      </a>
    </li>
  );
}

interface SidebarProps {
  activeId: string;
  onSelect?: (id: string) => void;
  onSearch: () => void;
  onClose?: () => void;
}

function Sidebar({ activeId, onSelect, onSearch, onClose }: SidebarProps) {
  return (
    <>
      <div className="flex h-11 items-center justify-between">
        <p className="px-3 text-sm font-semibold text-foreground">
          Algorithm Visualizer
        </p>
        {onClose && (
          <IconButton icon="close" label="Close menu" onClick={onClose} />
        )}
      </div>

      <button
        type="button"
        onClick={onSearch}
        className="mt-2 flex h-11 w-full items-center gap-2 rounded-md bg-fill px-3 text-left text-sm text-foreground-subtle inset-ring inset-ring-separator transition-colors hover:text-foreground-secondary active:bg-fill-strong"
      >
        <Icon name="search" />
        <span className="flex-1">Search topics</span>
        {/* No keyboard to press it on with a touch screen. */}
        <Kbd className="pointer-coarse:hidden">{SHORTCUT_HINT}</Kbd>
      </button>

      <nav className="mt-6">
        {groups.map((g, gi) => (
          <section key={g.group} className={gi > 0 ? "mt-8" : ""}>
            <h2 className="px-3 pb-2 text-sm font-semibold text-foreground">
              {g.group}
            </h2>
            {g.categories.map((c) => (
              <div key={c.category}>
                {/* Skip the subheader when the whole group is one category —
                    it would just repeat the group title. */}
                {g.categories.length > 1 && (
                  <h3 className="px-3 pt-3 pb-1 text-xs text-foreground-subtle">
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

const renderCrash = () => (
  <ErrorNotice message="Something went wrong while showing this topic." />
);

export default function App() {
  const [activeId, setActiveId] = useState(idFromHash);
  const [activeTopic, setActiveTopic] = useState<Topic | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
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
  const drawerRef = useRef<HTMLElement>(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useModal(menuOpen, drawerRef, closeMenu);

  // The drawer only exists below the lg breakpoint. Close it when the
  // viewport grows past that, or it would stay "open" while hidden.
  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onChange = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, [menuOpen]);

  // The hash is the source of truth: links and the palette write to it, and
  // this listener (also fired by back/forward) updates the state.
  useEffect(() => {
    const onHash = () => {
      const id = idFromHash();
      normalizeHash(id);
      setActiveId(id);
    };
    normalizeHash(idFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const selectTopic = useCallback((id: string) => {
    window.location.hash = topicHref(id);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for the command palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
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
    lookup(topicLoaders, activeId)()
      .then((mod) => {
        if (!cancelled) setActiveTopic(mod.default);
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error);
      });
    return () => {
      cancelled = true;
    };
    // `retry` is read nowhere: bumping it is how "Try again" re-runs the load.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [activeId, retry]);

  // Update document title and scroll position immediately from metadata —
  // no need to wait for the full topic load.
  useEffect(() => {
    const meta = topicsMeta.find((t) => t.id === activeId);
    document.title = meta
      ? `${meta.title} – Algorithm Visualizer`
      : "Algorithm Visualizer";
    window.scrollTo(0, 0);
  }, [activeId]);

  return (
    <div className="min-h-dvh lg:flex">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-70 focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-foreground-inverted"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-separator bg-surface/90 px-2 py-1 backdrop-blur lg:hidden">
        <IconButton
          icon="menu"
          label="Open menu"
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-controls="nav-drawer"
        />
        <span className="text-sm font-semibold text-foreground">
          Algorithm Visualizer
        </span>
      </header>

      <aside className="hidden scrollbar-thin border-r border-separator px-3 py-6 lg:sticky lg:top-0 lg:block lg:h-dvh lg:w-72 lg:shrink-0 lg:overflow-y-auto">
        <Sidebar activeId={activeId} onSearch={() => setPaletteOpen(true)} />
      </aside>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <>
            <m.div
              key="backdrop"
              className="fixed inset-0 z-40 bg-scrim lg:hidden"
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
              className="fixed inset-y-0 left-0 z-50 w-72 scrollbar-thin overflow-y-auto border-r border-separator bg-surface px-3 py-6 lg:hidden"
              initial={{ transform: "translateX(-100%)" }}
              animate={{ transform: "translateX(0px)" }}
              exit={{ transform: "translateX(-100%)" }}
              transition={{ type: "spring", duration: 0.35, bounce: 0 }}
            >
              <Sidebar
                activeId={activeId}
                onSelect={closeMenu}
                onClose={closeMenu}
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

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-3xl flex-1 px-(--gutter) py-12 outline-none"
      >
        {loadError ? (
          <ErrorNotice
            message="This topic failed to load. Check your connection, or reload the page if the app was just updated."
            onRetry={() => setRetry((n) => n + 1)}
          />
        ) : activeTopic ? (
          <ErrorBoundary key={activeId} fallback={renderCrash}>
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
