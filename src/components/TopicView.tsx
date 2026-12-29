import { lazy, Suspense } from "react";
import { LayoutGroup } from "framer-motion";
import Player from "./Player";
import { Band, GUTTER, SectionHeading } from "./ui";
import { cn } from "../lib/cn";
import { sup, supHtml } from "../lib/sup";
import type { Difficulty, Topic } from "../types";

// The syntax highlighter (prism + theme) is the largest piece of the bundle —
// it goes into its own chunk and only loads when actually needed.
const CodeTabs = lazy(() => import("./CodeTabs"));

// Difficulty is a 1–3 meter in gray: the state colors are reserved for the
// visualizations.
const DIFFICULTY: Record<Difficulty, { label: string; level: number }> = {
  easy: { label: "Easy", level: 1 },
  medium: { label: "Medium", level: 2 },
  hard: { label: "Hard", level: 3 },
};

export default function TopicView({ topic }: { topic: Topic }) {
  return (
    <LayoutGroup id={topic.id}>
      <div className="flex flex-col gap-12">
        <section>
          <h1 className="text-3xl font-semibold wrap-anywhere text-foreground">
            {topic.title}
          </h1>
          {topic.subtitle && (
            <p className="mt-2 max-w-prose text-base text-pretty text-foreground-secondary">
              {sup(topic.subtitle)}
            </p>
          )}
          <div className="mt-6">
            <Player topic={topic} />
          </div>
        </section>

        <section>
          <SectionHeading>How it works</SectionHeading>
          <div className="flex max-w-prose flex-col gap-4 text-base/7 text-pretty text-foreground-secondary [&_b]:font-semibold [&_b]:text-foreground [&_code]:rounded-sm [&_code]:bg-fill [&_code]:box-decoration-clone [&_code]:px-1 [&_code]:font-mono [&_code]:text-sm [&_code]:text-foreground">
            {topic.description.map((p, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: supHtml(p) }} />
            ))}
          </div>
        </section>

        <section>
          <SectionHeading>Complexity</SectionHeading>
          <Band className="scrollbar-thin overflow-x-auto">
            <div className={`${GUTTER} inline-block min-w-full align-middle`}>
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-separator text-left text-xs text-foreground-subtle">
                    <th
                      scope="col"
                      className="w-full min-w-48 py-2 pr-4 font-normal"
                    >
                      Operation
                    </th>
                    <th scope="col" className="py-2 pr-4 font-normal">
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
                      <td className="py-3 pr-4 align-baseline text-pretty text-foreground-secondary">
                        {sup(row.operation)}
                      </td>
                      <td className="py-3 pr-4 align-baseline whitespace-nowrap text-foreground tabular-nums">
                        {sup(row.time)}
                      </td>
                      <td className="py-3 align-baseline whitespace-nowrap text-foreground tabular-nums">
                        {sup(row.space)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Band>
        </section>

        <section>
          <SectionHeading>Implementation</SectionHeading>
          <Suspense fallback={<Band className="min-h-50" />}>
            <CodeTabs code={topic.code} />
          </Suspense>
        </section>

        <section>
          <SectionHeading>Practice on LeetCode</SectionHeading>
          <Band
            as="ul"
            className={`${GUTTER} divide-y divide-separator text-sm`}
          >
            {topic.leetcode.map((lc) => {
              const diff = DIFFICULTY[lc.diff];
              return (
                <li key={lc.num} className="flex items-center gap-4">
                  <a
                    href={lc.url}
                    target="_blank"
                    rel="noreferrer"
                    title={lc.title}
                    className="min-w-0 flex-1 truncate py-3 text-foreground underline decoration-foreground/30 underline-offset-2 transition-colors hover:decoration-foreground/60"
                  >
                    {lc.title}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  <span className="flex w-24 shrink-0 items-center gap-2 text-foreground-subtle">
                    <span aria-hidden="true" className="flex gap-0.5">
                      {[1, 2, 3].map((n) => (
                        <span
                          key={n}
                          className={cn(
                            "size-1.5 rounded-full",
                            n <= diff.level
                              ? "bg-foreground-secondary"
                              : "bg-fill-strong",
                          )}
                        />
                      ))}
                    </span>
                    {diff.label}
                  </span>
                </li>
              );
            })}
          </Band>
        </section>
      </div>
    </LayoutGroup>
  );
}
