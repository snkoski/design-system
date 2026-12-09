import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Badge } from "@/components/Badge";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";

const meta = {
  title: "Mocks/Stat",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const stats = [
  {
    label: "Visitors",
    value: "12,480",
    change: { up: true, text: "Up 8% since last week", badge: "Up 8%" },
  },
  {
    label: "Sign-ups",
    value: "342",
    change: { up: true, text: "Up 21 since last week", badge: "Up 21" },
  },
  {
    label: "Cancellations",
    value: "17",
    change: { up: false, text: "Down 3 since last week", badge: "Down 3" },
  },
];

/** The stats as a description list: each label a <dt>, each figure a <dd>, grouped in a <div>. */
function Stats({ order, look, change }: { order?: "figure-first"; look?: "tile"; change?: "line" | "badge" }) {
  return (
    <dl className="mock-stats" data-order={order} data-look={look}>
      {stats.map((stat) => (
        <div key={stat.label} className="mock-stat">
          <dt className="mock-stat__label">{stat.label}</dt>
          <dd className="mock-stat__value">{stat.value}</dd>
          {change === "line" && (
            <dd className="mock-stat__change">
              {stat.change.up ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />}
              {stat.change.text}
            </dd>
          )}
          {change === "badge" && (
            <dd className="mock-stat__change">
              <Badge size="sm" icon={stat.change.up ? <ArrowUp /> : <ArrowDown />}>
                {stat.change.badge}
              </Badge>
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}

/**
 * Draft looks for Stat (Linear SHA-8), side by side in every theme.
 *
 * ## Three styling options to choose between
 *
 * These are three different looks for the same component, not three components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Plain, label above:** Label first, plain text the page places. _(answers Q3 and Q8)_
 * - **Option B. Figure first, with a change line:** The figure leads; the change is words and an arrow in ink-muted,
 *   not a color. _(answers Q3 and Q6)_
 * - **Option C. Tiles, with a change badge:** Each stat in Card's box; the change is a neutral Badge. _(answers Q6 and
 *   Q8)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. Element:** a `<dl>` (`<dt>` label, `<dd>` figure), a `<div>` with `<p>`s, a `role="group"` named by its
 *   label, or a heading for the label?
 * - **Q2. One or several:** a single `Stat`, or also a group (`StatGroup` as one `<dl>`, or a `<ul role="list">` of
 *   stats, as Card's lists do)?
 * - **Q3. Order:** label above the figure, or the figure first (with a `<dl>`, only by CSS order, so reading and visual
 *   order differ)? _(Options A and B)_
 * - **Q4. The figure's size:** is the figure a heading for CLAUDE.md's sizing rule? A fluid heading token (scales with
 *   the window), a fixed new token, author-picked sizes (`sm`, `md`, `lg`, as Primer Brand and Atlassian), or
 *   container-sized (`cqi`)?
 * - **Q5. The value:** a preformatted string or node, or a number with `format` and `locale` like NumberField? Allow
 *   compact "13K", given `voice.md`'s rule?
 * - **Q6. A change:** none at first, a `change` prop drawn like a Badge, or a slot? If built, is direction ("Up",
 *   "Down") separate from tone, since up isn't always good? _(Options B and C)_
 * - **Q7. Context:** a unit, and a description line ("Since Nov 1")?
 * - **Q8. A box or plain text:** its own tile (Card's look and hot dog treatment), or text the page puts in a Card?
 *   _(Options A and C)_
 * - **Q9. Links:** can a stat, or its figure, be a link (as GOV.UK's), or never?
 * - **Q10. Loading and updates:** a loading state, or the page's job? Announce a changed figure with a live region, or
 *   not, as Badge?
 * - **Q11. Motion:** does the figure ever count up or animate on change, or never?
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <Themes>
      {() => (
        <Options>
          <Option title="A. Plain, label above" note="Questions 3 and 8: label first, plain text the page places.">
            <Stats />
          </Option>
          <Option
            title="B. Figure first, with a change line"
            note="Questions 3 and 6: the figure leads; the change is words and an arrow in ink-muted, not a color."
          >
            <Stats order="figure-first" change="line" />
          </Option>
          <Option
            title="C. Tiles, with a change badge"
            note="Questions 6 and 8: each stat in Card's box; the change is a neutral Badge."
          >
            <Stats look="tile" change="badge" />
          </Option>
        </Options>
      )}
    </Themes>
  ),
};
