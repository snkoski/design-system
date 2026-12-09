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
 * Draft looks for Stat (Linear SHA-8), side by side in every theme. Nothing here is decided: each option answers some
 * of the ticket's questions one way, so they can be judged by eye.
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
