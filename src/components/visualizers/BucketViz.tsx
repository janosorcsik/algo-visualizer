import { m } from "framer-motion";
import { SPRING } from "./motion";
import { cn } from "../../lib/cn";
import { Group, Legend } from "./shared";
import { GAP, cellClass } from "./grid";
import { BUCKET_ITEM_STATE, legend, type BucketItemState } from "./states";
import type { BucketItem, BucketStep, VizProps } from "../../types";

// Shared layoutId per element id lets a chip "fly" between the input row,
// its bucket, and the output row as it moves across sections.
function Chip({
  item,
  state,
}: {
  item: BucketItem;
  state: BucketItemState | undefined;
}) {
  return (
    <m.div
      layoutId={item.id}
      transition={SPRING}
      className={cellClass(state && BUCKET_ITEM_STATE[state])}
    >
      {item.value}
    </m.div>
  );
}

// Fixed-size slot: keeps row geometry stable while chips move away.
type States = NonNullable<BucketStep["states"]>;

function Slot({ item, states }: { item: BucketItem | null; states: States }) {
  return item ? (
    <Chip item={item} state={states[item.id]} />
  ) : (
    <div className="size-11 rounded-md inset-ring inset-ring-separator" />
  );
}

function Row({
  items,
  states,
  prefix,
}: {
  items: readonly (BucketItem | null)[];
  states: States;
  prefix: string;
}) {
  return (
    <div className="flex" style={{ gap: GAP }}>
      {items.map((item, i) => (
        <Slot key={item?.id ?? `${prefix}-${i}`} item={item} states={states} />
      ))}
    </div>
  );
}

export default function BucketViz({ step }: VizProps<"bucket">) {
  const { input, buckets, output, states = {}, activeBucket = null } = step;

  return (
    <div className="flex flex-col items-center gap-6">
      <Group label="Input">
        <Row items={input} states={states} prefix="in" />
      </Group>

      <div className="flex items-end gap-3">
        {buckets.map((b) => (
          <Group key={b.id} label={b.range} className="flex-col-reverse">
            {/* flex-col-reverse: items stack upward from the bucket floor.
                min-h fits the fullest bucket (4 chips: 4×44 + 3×4 gap + 2×4
                padding + 1 border = 197px) so the layout never jumps as chips
                land. */}
            <div
              className={cn(
                "flex min-h-50 w-14 flex-col-reverse items-center gap-1 rounded-b-md border-x border-b p-1 transition-colors duration-200",
                b.id === activeBucket
                  ? "border-warning/60 bg-warning/5"
                  : "border-separator bg-fill/50",
              )}
            >
              {b.items.map((item) => (
                <Chip key={item.id} item={item} state={states[item.id]} />
              ))}
            </div>
          </Group>
        ))}
      </div>

      <Group label="Output" className="flex-col-reverse">
        <Row items={output} states={states} prefix="out" />
      </Group>

      <Legend
        items={legend([
          ["current", "current"],
          ["compared", "marked"],
          ["sorted", "done"],
        ])}
      />
    </div>
  );
}
