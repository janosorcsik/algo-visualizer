# Design system

One rule underneath all the others: **the same thing always looks the same.**
If two elements mean the same thing, they share a class; if they look
different, they mean different things. Nobody should have to learn the
interface twice.

The theme in `src/styles.css` is closed. Tailwind's default colors, radii,
type sizes and weights are reset, so anything not listed here compiles to
nothing. `src/designSystem.test.ts` fails the build when an off-system class
appears.

## Type

System font (SF on Apple platforms). Two weights, four sizes.

| Token       | Size / line | Use                                            |
| ----------- | ----------- | ---------------------------------------------- |
| `text-3xl`  | 34 / 40     | Page title, register values. Nothing else.     |
| `text-base` | 17 / 22     | Body copy, section headings, step messages     |
| `text-sm`   | 15 / 20     | Controls, navigation, tables, code, cells      |
| `text-xs`   | 13 / 18     | Captions, indices, legends, chips, dense cells |

- `font-normal` (400) for everything; `font-semibold` (600) for headings,
  the selected item, and primary buttons. Hierarchy comes from size and color
  before weight.
- Numbers that change are `tabular-nums`.

## Color

Every color names a role. There are no raw palette colors.

| Token                                   | Role                                  |
| --------------------------------------- | ------------------------------------- |
| `background`, `surface`                 | Page, raised panels (drawer, palette) |
| `foreground` / `-secondary` / `-subtle` | Primary, secondary, tertiary text     |
| `fill`, `fill-strong`                   | Resting / selected backgrounds        |
| `separator`                             | Every border and divider              |
| `accent`                                | The one thing to press, and focus     |
| `warning`                               | **Now**: the element being worked on  |
| `success`                               | **Done / found**                      |
| `danger`                                | **Rejected / conflict**               |
| `scrim`                                 | Behind modals                         |
| `*-opaque`                              | SVG fills that must hide what's under |

The state colors are the visual language of the whole product. Orange always
means "now", green always means "finished", red always means "no". Use them
for nothing else: LeetCode difficulty is a gray 1–3 dot meter, and syntax
highlighting is monochrome (gray levels and weight). Blue (`accent`) only ever
means "you can act on this".

## Space

A 4px base. The values in use, and what they're for:

| Step | px    | Use                                                   |
| ---- | ----- | ----------------------------------------------------- |
| 2    | 8     | Between cells, between icon and label, caption to row |
| 3    | 12    | Row padding in lists and tables                       |
| 4    | 16    | Inside panels; mobile page gutter (`--gutter`)        |
| 6    | 24    | Between groups in a visualization; viz to its chips   |
| 8–12 | 32–48 | Between page sections                                 |

`--gutter` is the page edge: 16px on small screens, 40px from `lg`.

## Shape

| Token          | px  | Use                                                       |
| -------------- | --- | --------------------------------------------------------- |
| `rounded-xs`   | 3   | Legend swatches                                           |
| `rounded-sm`   | 6   | Chips, kbd, inline code, dense cells, rows inside a panel |
| `rounded-md`   | 10  | Buttons, nav items, cells                                 |
| `rounded-lg`   | 14  | Floating panels (command palette)                         |
| `rounded-full` | —   | Graph nodes, dots                                         |

Edges are drawn three ways, and each means something:

- `border-separator`: structure (page bands, dividers, headers).
- `inset-ring inset-ring-separator`: a resting control or cell.
- `inset-ring-2` in a state color: the element is in that state.
- A dashed 2px outline: waiting (queued cells, frontier graph nodes). Dashes
  mean nothing else.

Nested corners are concentric: inner radius = outer radius − padding (the
palette is `rounded-lg` with `p-2`, so its rows are `rounded-sm`). No drop
shadows except the floating palette.

## Bands

Player, code, complexity and LeetCode list all use `<Band>` from
`components/ui.tsx`: full-bleed with a top and bottom separator on mobile,
aligned with the text column on desktop. Content inside a band that should
line up with body text uses `GUTTER`.

## Controls

From `components/ui.tsx`. Every hit target is at least 44px tall.

- `Button variant="primary"`: accent fill. At most one per view, and only
  where the page asks for a decision (error recovery). The player's Play is
  secondary: the animation is the subject, not the controls.
- `Button` (secondary): `fill` with a separator ring.
- `Button variant="plain"`: text only, fill on hover. Toolbars.
- `IconButton`: 44×44, always has `label` (becomes `aria-label` and tooltip).
- `Kbd`: keyboard hints.

Focus is a single global 2px `accent` outline (`:focus-visible` in
`styles.css`). Don't add per-element focus styles; inside clipped containers
use `focus-visible:-outline-offset-2` to pull it inward.

## Icons

`<Icon name size>` from `components/Icon.tsx`: 16×16 grid, 1.5px stroke,
round caps, `currentColor`. Sizes are 16 (inline with text) and 20 (in an
`IconButton`). The set is closed: search, menu, close, chevron-left,
chevron-right, play, pause, replay. Add a glyph there, never inline.

## Visualizers

Built from `visualizers/shared.tsx` and `visualizers/grid.ts`:

- A cell is 44px (`CELL`), or 36px when dense (`DENSE`, matrices and hash
  chips). Cells sit `GAP` (8px) apart, except in the
  matrix grid, whose dense cells sit 4px apart so it reads as one surface.
- `Group` puts a `Caption` 8px above its contents. Groups sit 24px apart.
- `Pointers` draws the pointer chips (L, R, slow, fast…) above a row.
- Cell colors come only from `STATE` in `states.ts`: `default`, `marked`,
  `queued`, `current`, `moving`, `done`, `found`, `bad`, `discarded`. Neutral
  looks differ by form, not by shades of gray: resting = outlined, `marked`
  (seen) = solid gray, `queued` (waiting) = dashed. `moving` (two elements
  trading places) is the "now" color at full strength. Every visualizer's
  state map is built from these.
- Motion: `SPRING` for movement, `EXIT` (150ms ease-out) for anything
  leaving or fading.

## Motion budget

Nothing animates that the user triggers many times a day from the keyboard:
the command palette appears instantly, and switching code language swaps the
code instantly. Motion is for the visualizations and the mobile drawer.
