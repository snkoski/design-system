import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, Pencil } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/tooltip.css";

const meta = {
  title: "Mocks/Tooltip",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A tooltip drawn open, in the page flow next to its trigger. It isn't a real popup: no portal, hover, or delay, and no
 * role, since a static copy can't be linked to its trigger. The trigger keeps its own aria-label.
 */
function MockTooltip({
  look,
  side,
  arrow = false,
  children,
}: {
  look: "inverse" | "card";
  side: "top" | "bottom";
  arrow?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="mock-tooltip" data-look={look} data-side={side} data-arrow={arrow || undefined}>
      {arrow && <span className="mock-tooltip__arrow" aria-hidden="true" />}
      {children}
    </div>
  );
}

/**
 * Draft looks for Tooltip (Linear SHA-18), side by side in every theme. The trigger is a real icon-only Button whose
 * aria-label matches the tooltip's words, as Base UI asks. In hot dog each tip gets the thick ink edge and hard shadow.
 * Nothing here is decided.
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <Themes>
      {() => (
        <Options>
          <Option
            title="A. Inverse chip above, no arrow"
            note="Questions 7 and 8: the action fill with on-action words, small type, radius-sm, and Base UI's default side, top."
          >
            <div className="mock-tooltip-stage" data-side="top">
              <MockTooltip look="inverse" side="top">
                Rename project
              </MockTooltip>
              <Button variant="secondary" iconOnly aria-label="Rename project">
                <Pencil />
              </Button>
            </div>
          </Option>
          <Option
            title="B. Inverse chip below, with an arrow"
            note="Questions 7 and 8: the same chip under the trigger, Atlassian's default side, with an arrow pointing up at it."
          >
            <div className="mock-tooltip-stage" data-side="bottom">
              <Button variant="secondary" iconOnly aria-label="Rename project">
                <Pencil />
              </Button>
              <MockTooltip look="inverse" side="bottom" arrow>
                Rename project
              </MockTooltip>
            </div>
          </Option>
          <Option
            title="C. Surface card, with a shortcut"
            note="Questions 7 and 10: DatePicker's popup look (surface, hairline edge, shadow-md) in body type, with a slot for the keyboard shortcut."
          >
            <div className="mock-tooltip-stage" data-side="top">
              <MockTooltip look="card" side="top">
                <span>Duplicate project</span>
                <kbd className="mock-tooltip__shortcut">Ctrl D</kbd>
              </MockTooltip>
              <Button variant="secondary" iconOnly aria-label="Duplicate project">
                <Copy />
              </Button>
            </div>
          </Option>
          <Option
            title="D. On a relative date"
            note="Question 3: plain text as the trigger, marked by a dotted underline, showing the full date voice.md asks for. It would need a tab stop."
          >
            <div className="mock-tooltip-stage" data-side="top">
              <MockTooltip look="inverse" side="top" arrow>
                December 7, 2026, 3:40 PM
              </MockTooltip>
              <p className="mock-tooltip-stage__text">
                Edited <span className="mock-tooltip__date">2 days ago</span> by Priya
              </p>
            </div>
          </Option>
        </Options>
      )}
    </Themes>
  ),
};
