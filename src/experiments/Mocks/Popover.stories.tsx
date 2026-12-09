import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListFilter, X } from "lucide-react";
import { Button } from "@/components/Button";
import { Checkbox } from "@/components/Checkbox";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";
import "@/experiments/Mocks/popover.css";

const meta = {
  title: "Mocks/Popover",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The popover's content: invoice filters that apply as they change. */
function Filters({ id }: { id: string }) {
  return (
    <div className="mock-popover__options">
      <Checkbox name={`${id}-status`} value="paid" defaultChecked>
        Paid
      </Checkbox>
      <Checkbox name={`${id}-status`} value="due" defaultChecked>
        Due
      </Checkbox>
      <Checkbox name={`${id}-status`} value="overdue">
        Overdue
      </Checkbox>
    </div>
  );
}

/**
 * An open popover drawn in place, in the page flow under its trigger. It isn't a real popup: no portal, positioning,
 * or outside click. The title is an <h4> here only so the page's heading order holds.
 */
function MockPopover({
  id,
  name,
  title = false,
  close = false,
  arrow = false,
  align = "start",
  phone = false,
}: {
  id: string;
  name: string;
  title?: boolean;
  close?: boolean;
  arrow?: boolean;
  align?: "start" | "end";
  phone?: boolean;
}) {
  const titleId = `${id}-title`;
  return (
    <div className="mock-popover-stage" data-align={align} data-phone={phone || undefined}>
      <div className="mock-popover-stage__bar">
        {phone && <span className="mock-popover-stage__heading">Invoices</span>}
        <Button variant="secondary" iconStart={<ListFilter />}>
          Filter
        </Button>
      </div>
      <div
        role="dialog"
        className="mock-popover"
        data-arrow={arrow || undefined}
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : name}
      >
        {arrow && <span className="mock-popover__arrow" aria-hidden="true" />}
        {(title || close) && (
          <div className="mock-popover__header">
            {title && (
              <h4 id={titleId} className="mock-popover__title">
                Filter invoices
              </h4>
            )}
            {close && (
              <Button className="mock-popover__close" variant="ghost" size="sm" iconOnly aria-label="Close filters">
                <X />
              </Button>
            )}
          </div>
        )}
        <Filters id={id} />
      </div>
    </div>
  );
}

/** The phone option: the same filters as a sheet from the bottom, over Dialog's mock backdrop. */
function MockSheet({ id }: { id: string }) {
  const titleId = `${id}-title`;
  return (
    <div className="mock-dialog-stage mock-popover-sheet-stage">
      <div className="mock-dialog-stage__page" aria-hidden="true" />
      <div className="mock-dialog__backdrop" aria-hidden="true" />
      <div role="dialog" className="mock-popover mock-popover-sheet" aria-labelledby={titleId}>
        <div className="mock-popover__header">
          <h4 id={titleId} className="mock-popover__title">
            Filter invoices
          </h4>
          <Button className="mock-popover__close" variant="ghost" size="sm" iconOnly aria-label="Close filters">
            <X />
          </Button>
        </div>
        <Filters id={id} />
      </div>
    </div>
  );
}

/**
 * Draft looks for Popover (Linear SHA-17), side by side in every theme. The box is DatePicker's popup: `surface`, a
 * hairline edge, `radius-md`, and `shadow-md`, with hot dog's thick ink edge and hard shadow. Nothing here is decided.
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <Themes>
      {(theme) => (
        <Options>
          <Option
            title="A. No arrow, no title, below the trigger"
            note="Questions 4, 5, 7, and 8: like DatePicker's popup, start-aligned 8px below. Named by aria-label; Escape, an outside click, or the trigger closes it."
          >
            <MockPopover id={`popover-a-${theme}`} name={`Invoice filters, popover A, ${theme}`} />
          </Option>
          <Option
            title="B. Arrow, title, and close button"
            note="Questions 4, 5, and 7: an arrow points at the trigger (Apple, Primer), a visible title names it, and an × closes it."
          >
            <MockPopover id={`popover-b-${theme}`} name="" title close arrow />
          </Option>
          <Option
            title="C. Phone width, still anchored"
            note="Questions 8, 9, and 13: the trigger is at the end of a bar, so the box lines up with its end and never grows past the screen."
          >
            <MockPopover id={`popover-c-${theme}`} name={`Invoice filters, popover C, ${theme}`} align="end" phone />
          </Option>
          <Option
            title="D. Phone width, a sheet from the bottom"
            note="Question 9: below the small breakpoint it becomes a full-width sheet over a backdrop, with a title and ×, as Apple and Primer do."
          >
            <MockSheet id={`popover-d-${theme}`} />
          </Option>
        </Options>
      )}
    </Themes>
  ),
};
