import type { Meta, StoryObj } from "@storybook/react-vite";
import { X } from "lucide-react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";

const meta = {
  title: "Mocks/Dialog",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * An open dialog drawn in place over a stand-in page, so several can sit side by side. It isn't a real popup: no
 * portal, focus trap, or backdrop click. The title is an <h4> here only so the page's heading order holds.
 */
function MockDialog({ id, close, screen }: { id: string; close: boolean; screen?: "phone" }) {
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  return (
    <div className="mock-dialog-stage" data-screen={screen}>
      <div className="mock-dialog-stage__page" aria-hidden="true" />
      <div className="mock-dialog__backdrop" aria-hidden="true" />
      <div role="dialog" className="mock-dialog" aria-labelledby={titleId} aria-describedby={descriptionId}>
        <div className="mock-dialog__header">
          <div className="mock-dialog__heading">
            <h4 id={titleId} className="mock-dialog__title">
              Rename project
            </h4>
            <p id={descriptionId} className="mock-dialog__description">
              The new name shows everywhere the project is listed.
            </p>
          </div>
          {close && (
            <Button className="mock-dialog__close" variant="ghost" size="sm" iconOnly aria-label="Close">
              <X />
            </Button>
          )}
        </div>
        <Input label="Project name" name={`${id}-name`} defaultValue="Website redesign" />
        <div className="mock-dialog__footer">
          <Button variant="secondary">Cancel</Button>
          <Button>Rename project</Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Draft looks for Dialog (Linear SHA-9), side by side in every theme. The backdrop is gray-950 at 50% (char-950 in hot
 * dog), a stand-in for question 7's token.
 *
 * ## Three styling options to choose between
 *
 * These are three different looks for the same component, not three components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Close button, actions bottom right:** An × at the top, Cancel and the main action at the end of the
 *   footer. _(answers Q3 and Q13)_
 * - **Option B. No close button:** Cancel in the footer is the only way out besides Escape. _(answers Q3)_
 * - **Option C. Phone width, full screen:** Below the small breakpoint it fills the screen and the buttons stack, main
 *   action first. _(answers Q10)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. API shape:** props like Card (`title`, `description`, children, `footer`, `trigger`), or exported parts like
 *   Tabs (`Dialog`, `DialogTrigger`, `DialogContent`, `DialogTitle`, …), or props with an escape hatch?
 * - **Q2. Initial focus:** Base UI's default (the first tabbable element, or the popup on touch), the title or popup
 *   always, or a prop for the page to choose?
 * - **Q3. Close button:** always shown, optional (`showCloseButton`), or none (Cancel in the footer only)? Where does
 *   it sit in the DOM, given it takes initial focus if it comes first? Is its name fixed ("Close") or passed in?
 *   _(Options A and B)_
 * - **Q4. Backdrop click:** closes it, never closes it, or a prop (`disablePointerDismissal`)? Does the system offer
 *   anything for unsaved changes (`cancel()` and a nested confirm), or leave it to the page?
 * - **Q5. Nested dialogs:** supported and styled (`data-nested-dialog-open`), allowed but unstyled, or discouraged in
 *   the docs?
 * - **Q6. Modality:** modal only, or also `modal={false}` or `'trap-focus'` (Fluent's non-modal)?
 * - **Q7. Backdrop token:**
 * - **Q8. Stacking:** settle `revisit.md`'s stacking tokens now (which names and values, and whether DatePicker's popup
 *   gets one), or give Dialog none and keep it open?
 * - **Q9. Sizes:** which widths (sm, md, lg?), as `data-size` with rem tokens? Is there a max height with an inside or
 *   outside scroll?
 * - **Q10. Phones:** full-screen below `breakpoint-sm`, a bottom sheet, or the same centered box with margins? Is that
 *   always the case, or a prop? Do footer buttons stack full width there (shadcn's `flex-col-reverse`)? _(Option C)_
 * - **Q11. Scrolling:** does the body scroll with the title and footer pinned (Material, Fluent), or does the whole
 *   popup scroll in the Viewport? Is a ScrollArea used, or native overflow?
 * - **Q12. Title heading level:** Base UI's `h2`, a `headingLevel` prop, or h1 (Atlassian)? Is the type style
 *   `heading-sm`?
 * - **Q13. Footer:** a `footer` slot laid out by the component (bottom right, primary last), or the page's own markup?
 *   _(Option A)_
 * - **Q14. Motion:** fade plus a `--motion-distance` rise, or a `--motion-scale` pop? What does the backdrop fade over?
 * - **Q15. Hot dog:** a thick ink edge plus the `shadow-lg` hard offset, like Card? What color is the backdrop on
 *   mustard?
 * - **Q16. AlertDialog sharing:** design the shared CSS and backdrop now in `src/internal/` for AlertDialog and Drawer,
 *   or keep it in Dialog's folder until AlertDialog is built?
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <Themes>
      {(theme) => (
        <Options>
          <Option
            title="A. Close button, actions bottom right"
            note="Questions 3 and 13: an × at the top, Cancel and the main action at the end of the footer."
          >
            <MockDialog id={`a-${theme}`} close />
          </Option>
          <Option
            title="B. No close button"
            note="Question 3: Cancel in the footer is the only way out besides Escape."
          >
            <MockDialog id={`b-${theme}`} close={false} />
          </Option>
          <Option
            title="C. Phone width, full screen"
            note="Question 10: below the small breakpoint it fills the screen and the buttons stack, main action first."
          >
            <MockDialog id={`c-${theme}`} close screen="phone" />
          </Option>
        </Options>
      )}
    </Themes>
  ),
};
