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
 * hairline edge, `radius-md`, and `shadow-md`, with hot dog's thick ink edge and hard shadow.
 *
 * ## Four styling options to choose between
 *
 * These are four different looks for the same component, not four components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. No arrow, no title, below the trigger:** Like DatePicker's popup, start-aligned 8px below. Named by
 *   aria-label; Escape, an outside click, or the trigger closes it. _(answers Q4, Q5, Q7, and Q8)_
 * - **Option B. Arrow, title, and close button:** An arrow points at the trigger (Apple, Primer), a visible title names
 *   it, and an × closes it. _(answers Q4, Q5, and Q7)_
 * - **Option C. Phone width, still anchored:** The trigger is at the end of a bar, so the box lines up with its end and
 *   never grows past the screen. _(answers Q8, Q9, and Q13)_
 * - **Option D. Phone width, a sheet from the bottom:** Below the small breakpoint it becomes a full-width sheet over a
 *   backdrop, with a title and ×, as Apple and Primer do. _(answers Q9)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. Shape:** separate parts (Popover, PopoverTrigger, PopoverContent, and maybe PopoverTitle, as shadcn and Tabs
 *   do), one component with `trigger` or `label` props and children (as Collapsible does), or both?
 * - **Q2. Trigger:** always the system's Button, with its `variant`, `size`, and icon props passed through; any button
 *   element through `render`; or Button with icon-only allowed (a required `aria-label`)?
 * - **Q3. Modal:** never modal (use Dialog), a `modal` prop with `true` and `"trap-focus"`, or only `"trap-focus"`?
 * - **Q4. Close button:** always a × in the corner, optional, only when modal, or none (Escape, an outside click, and
 *   the trigger close it)? _(Options A and B)_
 * - **Q5. Name:** a required `title`, which names it through `aria-labelledby`; a title or an `aria-label`, enforced in
 *   the types; or optional? A `headingLevel` prop, or Base UI's `h2`? _(Options A and B)_
 * - **Q6. Initial focus:** Base UI's default (the first tabbable element, or the popup on touch), the popup or its
 *   title always, or an `initialFocus` prop passed through?
 * - **Q7. Arrow:** none (like DatePicker and shadcn), always, or a prop? If it has one, how does it meet hot dog's hard
 *   shadow and forced colors? _(Options A and B)_
 * - **Q8. Placement:** `side` and `align` props, or fixed (bottom, start)? Offsets fixed to tokens, as DatePicker does?
 *   _(Options A and C)_
 * - **Q9. At 320px:** stay anchored with `max-width: var(--available-width)`, or turn into a full-width sheet on small
 *   screens (Apple, Primer), which overlaps Drawer? _(Options C and D)_
 * - **Q10. Open on hover:** (an infotip): allow `openOnHover`, which brings in WCAG 1.4.13 and overlaps Tooltip, or
 *   click only?
 * - **Q11. Shared look:** move DatePicker's popup CSS into `src/internal/` (such as `popup.css`), and move DatePicker
 *   onto it now (in its own commit) or later? Or leave DatePicker alone?
 * - **Q12. Stacking:** settle the revisit entry now with stacking tokens, or keep "no `z-index`" until Dialog or
 *   AppShell?
 * - **Q13. Width:** natural width up to a max-width token, size steps (Primer), or none? _(Option C)_
 * - **Q14. Motion:** slide from the trigger's side by `--motion-distance` (DatePicker), or a pop from
 *   `--transform-origin` with `--motion-scale`? And should `motion.md`'s `scale(0.98)` example change to match?
 * - **Q15. Native `popover`:** confirm Base UI over the native attribute, or record why not in `industry.md` either
 *   way.
 * - **Q16. Order:** build Popover before Dialog, which is first on the roadmap, or wait?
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
