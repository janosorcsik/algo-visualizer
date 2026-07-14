import { lazy, Suspense } from "react";
import { LayoutGroup, m } from "framer-motion";
import Player from "./Player.jsx";
import { cn } from "../lib/cn.js";
import { sup, supHtml } from "../lib/sup.jsx";

// The syntax highlighter (prism + theme) is the largest piece of the bundle —
// it goes into its own chunk and only loads when actually needed.
const CodeTabs = lazy(() => import("./CodeTabs.jsx"));

const DIFF = {
  easy: ["easy", "text-emerald-300 bg-emerald-600/15"],
  medium: ["medium", "text-amber-300 bg-amber-400/15"],
  hard: ["hard", "text-rose-300 bg-rose-500/15"],
};

/** @type {import("framer-motion").Variants} */
const sectionVariants = {
  hidden: { opacity: 0, transform: "translateY(8px)" },
  show: (i) => ({
    opacity: 1,
    transform: "translateY(0px)",
    transition: { duration: 0.3, ease: [0.23, 1, 0.32, 1], delay: i * 0.06 },
  }),
};

function Section({ i, children, className = "" }) {
  return (
    <m.section
      custom={i}
      initial="hidden"
      animate="show"
      variants={sectionVariants}
      className={className}
    >
      {children}
    </m.section>
  );
}

function Item({ i, children, className = "" }) {
  return (
    <m.div
      custom={i}
      initial="hidden"
      animate="show"
      variants={sectionVariants}
      className={className}
    >
      {children}
    </m.div>
  );
}

export default function TopicView({ topic }) {
  return (
    <LayoutGroup id={topic.id}>
      <div className="flex flex-col gap-10">
        <section>
          <Item i={0}>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-3xl font-bold tracking-tight text-balance text-white">
                {topic.title}
              </h2>
              {topic.badges?.map((b) => (
                <span
                  key={b}
                  className="rounded-md bg-blue-600/15 px-2 py-0.5 text-xs text-blue-300 lowercase"
                >
                  {sup(b)}
                </span>
              ))}
            </div>
            {topic.subtitle && (
              <p className="mt-1.5 text-base text-pretty text-neutral-400">
                {sup(topic.subtitle)}
              </p>
            )}
          </Item>

          <Item i={0.7}>
            {topic.complexity?.length ? (
              <div className="-mx-(--page-px) mt-5 scrollbar-thin overflow-x-auto lg:mx-0">
                <div className="inline-block min-w-full border-y border-white/10 px-(--page-px) align-middle lg:px-0">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-xs text-neutral-500 lowercase">
                        <th className="w-full min-w-48 py-2 pr-4 font-normal">
                          Operation
                        </th>
                        <th className="py-2 pr-3 font-normal">Time</th>
                        <th className="py-2 font-normal">Space</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {topic.complexity.map((row) => (
                        <tr key={row.operation}>
                          <td className="py-2 pr-4 align-baseline text-pretty text-neutral-300">
                            {sup(row.operation)}
                          </td>
                          <td className="py-2 pr-3 align-baseline font-mono text-xs whitespace-nowrap text-blue-300 tabular-nums">
                            {sup(row.time)}
                          </td>
                          <td className="py-2 align-baseline font-mono text-xs whitespace-nowrap text-violet-300 tabular-nums">
                            {sup(row.space)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <dl className="-mx-(--page-px) mt-5 divide-y divide-white/10 border-y border-white/10 px-(--page-px) text-sm lg:mx-0 lg:px-0">
                <div className="flex items-baseline">
                  <dt className="w-28 shrink-0 py-2.5 text-xs text-neutral-500 lowercase">
                    Time
                  </dt>
                  <dd className="py-2.5 font-mono text-xs text-blue-300 tabular-nums">
                    {sup(topic.time)}
                  </dd>
                </div>
                <div className="flex items-baseline">
                  <dt className="w-28 shrink-0 py-2.5 text-xs text-neutral-500 lowercase">
                    Space
                  </dt>
                  <dd className="py-2.5 font-mono text-xs text-violet-300 tabular-nums">
                    {sup(topic.space)}
                  </dd>
                </div>
              </dl>
            )}
          </Item>

          <Item i={1.3}>
            <div className="mt-5 flex max-w-prose flex-col gap-4 text-base leading-7 text-pretty text-neutral-300 [&_b]:font-semibold [&_b]:text-white [&_code]:rounded [&_code]:bg-white/10 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_code]:text-orange-300">
              {topic.description.map((p, i) => (
                <p key={i} dangerouslySetInnerHTML={{ __html: supHtml(p) }} />
              ))}
            </div>
          </Item>
        </section>

        <Section i={1}>
          <h3 className="mb-3 text-xs text-neutral-500 lowercase">Animation</h3>
          <Player topic={topic} />
        </Section>

        <Section i={2}>
          <h3 className="mb-3 text-xs text-neutral-500 lowercase">
            Implementation
          </h3>
          <Suspense
            fallback={
              <div className="-mx-(--page-px) min-h-50 border-y border-white/10 lg:mx-0" />
            }
          >
            <CodeTabs code={topic.code} />
          </Suspense>
        </Section>

        <Section i={3}>
          <h3 className="mb-3 text-xs text-neutral-500 lowercase">
            Related LeetCode problems
          </h3>
          {topic.patterns?.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {topic.patterns.map((p) => (
                <span
                  key={p}
                  className="rounded-md bg-violet-600/15 px-2 py-0.5 text-xs text-violet-300 lowercase"
                >
                  {p}
                </span>
              ))}
            </div>
          )}
          <div className="-mx-(--page-px) border-y border-white/10 px-(--page-px) lg:mx-0 lg:px-0">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-white/10">
                {topic.leetcode.map((lc) => {
                  const [label, cls] = DIFF[lc.diff];
                  return (
                    <tr key={lc.num}>
                      <td className="w-12 py-2.5 align-baseline font-mono text-xs text-neutral-400 tabular-nums">
                        {lc.num}.
                      </td>
                      <td className="py-2.5 pr-2 align-baseline">
                        <a
                          href={lc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="relative text-neutral-100 underline decoration-white/30 underline-offset-2 transition-colors duration-150 before:absolute before:-inset-x-1 before:-inset-y-2.5 hover:decoration-white/60"
                        >
                          {lc.title}
                        </a>
                      </td>
                      <td className="w-24 py-2.5 text-right align-baseline">
                        <span
                          className={cn("rounded-md px-2 py-0.5 text-xs", cls)}
                        >
                          {label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
    </LayoutGroup>
  );
}
