import { lazy, Suspense } from "react";
import { LayoutGroup } from "framer-motion";
import Player from "./Player.jsx";
import { sup, supHtml } from "../lib/sup.jsx";

// The syntax highlighter (prism + theme) is the largest piece of the bundle —
// it goes into its own chunk and only loads when actually needed.
const CodeTabs = lazy(() => import("./CodeTabs.jsx"));

export default function TopicView({ topic }) {
  return (
    <LayoutGroup id={topic.id}>
      <div className="flex flex-col gap-10">
        <section>
          <h1 className="min-w-0 font-display text-3xl font-bold tracking-tight text-balance wrap-anywhere text-foreground">
            {topic.title}
          </h1>
          {topic.subtitle && (
            <p className="mt-1.5 max-w-prose text-base text-pretty text-foreground-secondary">
              {sup(topic.subtitle)}
            </p>
          )}
          <div className="mt-5">
            <Player topic={topic} />
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold text-foreground">
            How it works
          </h2>
          <div className="-mx-(--page-px) scrollbar-thin overflow-x-auto lg:mx-0">
            <div className="inline-block min-w-full border-y border-separator px-(--page-px) align-middle lg:px-0">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-separator text-left text-xs text-foreground-subtle">
                    <th
                      scope="col"
                      className="w-full min-w-48 py-2 pr-4 font-normal"
                    >
                      Operation
                    </th>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      Time
                    </th>
                    <th scope="col" className="py-2 font-normal">
                      Space
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-separator">
                  {topic.complexity.map((row) => (
                    <tr key={row.operation}>
                      <td className="py-2 pr-4 align-baseline text-pretty text-foreground-secondary">
                        {sup(row.operation)}
                      </td>
                      <td className="py-2 pr-3 align-baseline whitespace-nowrap text-foreground tabular-nums">
                        {sup(row.time)}
                      </td>
                      <td className="py-2 align-baseline whitespace-nowrap text-foreground tabular-nums">
                        {sup(row.space)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-5 flex max-w-prose flex-col gap-4 text-base leading-7 text-pretty text-foreground-secondary [&_b]:font-semibold [&_b]:text-foreground [&_code]:rounded [&_code]:bg-fill-strong [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_code]:text-code-string">
            {topic.description.map((p, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: supHtml(p) }} />
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold text-foreground">
            Implementation
          </h2>
          <Suspense
            fallback={
              <div className="-mx-(--page-px) min-h-50 border-y border-separator lg:mx-0" />
            }
          >
            <CodeTabs code={topic.code} />
          </Suspense>
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold text-foreground">
            Related LeetCode problems
          </h2>
          <div className="-mx-(--page-px) border-y border-separator px-(--page-px) lg:mx-0 lg:px-0">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-separator">
                {topic.leetcode.map((lc) => (
                  <tr key={lc.num}>
                    <td className="w-16 py-2.5 pr-2 align-baseline whitespace-nowrap text-foreground-secondary tabular-nums">
                      {lc.num}.
                    </td>
                    {/* max-w-0 lets the auto-layout cell shrink so the title can truncate. */}
                    <td className="w-full max-w-0 py-2.5 pr-2 align-baseline">
                      <a
                        href={lc.url}
                        target="_blank"
                        rel="noreferrer"
                        title={lc.title}
                        className="relative block rounded-sm text-foreground underline decoration-ink/30 underline-offset-2 transition-[text-decoration-color] duration-150 before:absolute before:-inset-x-1 before:-inset-y-2.5 hover:decoration-ink/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sys-blue active:text-foreground-secondary"
                      >
                        <span className="block truncate">{lc.title}</span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </td>
                    <td className="w-24 py-2.5 text-right align-baseline text-foreground-subtle">
                      {lc.diff}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </LayoutGroup>
  );
}
