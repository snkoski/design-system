import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleAlert, TriangleAlert } from "lucide-react";
import { Button } from "@/components/Button";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";
import "@/experiments/Mocks/alert-dialog.css";

const meta = {
  title: "Mocks/Alert dialog",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * An open alert dialog drawn in place over a stand-in page, with Dialog's mock stage, backdrop, and box. It isn't a real
 * popup: no portal, focus trap, or Escape. The title is an <h4> here only so the page's heading order holds.
 */
function MockAlertDialog({
  id,
  kind = "delete",
  icon = false,
  size,
  screen,
  error = false,
}: {
  id: string;
  kind?: "delete" | "send";
  icon?: boolean;
  size?: "sm";
  screen?: "phone";
  error?: boolean;
}) {
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const copy =
    kind === "delete"
      ? {
          title: "Delete this project?",
          description: "Website redesign goes, with its 12 invoices and 3 files. You can't undo this.",
          confirm: "Delete project",
        }
      : {
          title: "Send this invoice now?",
          description: "Invoice 1042 goes to Northwind Traders today, not on December 15 as planned.",
          confirm: "Send invoice",
        };
  return (
    <div className="mock-dialog-stage mock-alert-dialog-stage" data-phone={screen === "phone" || undefined}>
      <div className="mock-dialog-stage__page" aria-hidden="true" />
      <div className="mock-dialog__backdrop" aria-hidden="true" />
      <div
        role="alertdialog"
        className="mock-dialog mock-alert-dialog"
        data-size={size}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <div className="mock-alert-dialog__header" data-icon={icon || undefined}>
          {icon && (
            <span className="mock-alert-dialog__icon" aria-hidden="true">
              <TriangleAlert />
            </span>
          )}
          <div className="mock-dialog__heading">
            <h4 id={titleId} className="mock-dialog__title">
              {copy.title}
            </h4>
            <p id={descriptionId} className="mock-dialog__description">
              {copy.description}
            </p>
          </div>
        </div>
        {error && (
          <p className="mock-alert-dialog__error">
            <CircleAlert aria-hidden="true" />
            <span>The project wasn't deleted because the connection dropped. Check you're online and try again.</span>
          </p>
        )}
        <div className="mock-dialog__footer mock-alert-dialog__footer">
          <Button variant="secondary">Cancel</Button>
          {kind === "delete" ? (
            <Button variant="secondary" tone="danger">
              {copy.confirm}
            </Button>
          ) : (
            <Button>{copy.confirm}</Button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Draft looks for Alert dialog (Linear SHA-12), side by side in every theme, two to a row so each dialog has its real
 * width. It shares Dialog's mock: the same surface, radius, shadow, backdrop, and hot dog edge, with no close button,
 * since Cancel is the way out. The destructive button is `secondary` with `tone="danger"`, as roadmap question 4
 * decided.
 *
 * ## Four styling options to choose between
 *
 * These are four different looks for the same component, not four components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Cancel, then delete, bottom right:** Dialog's width, no icon, and the destructive button last in the
 *   row, as forms.md puts the main action. _(answers Q5, Q12, and Q13)_
 * - **Option B. Warning icon, narrower box:** A warning icon beside the title (shadcn's media, Atlassian's danger
 *   icon), in a box sized like shadcn's sm. _(answers Q12 and Q13)_
 * - **Option C. A neutral confirmation:** Not only for deletes. Here the confirm is primary; it could stay secondary,
 *   like Cancel. _(answers Q6)_
 * - **Option D. Phone width, stays open on an error:** At 320px the buttons stack full width, the destructive one on
 *   top. A failed delete keeps the dialog open with the error above the buttons. _(answers Q5 and Q7)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. API shape:** parts like Tabs (`AlertDialog`, `AlertDialogTrigger`, `AlertDialogTitle`, …); props like Card
 *   (`title`, `description`, `confirmLabel`, `onConfirm`, `trigger`); an imperative `useConfirm()` like Primer, closest
 *   to `window.confirm`; or props plus a hook?
 * - **Q2. One dialog per item, or one shared one:** through Base UI's `createHandle()` and `payload` for a list of
 *   rows?
 * - **Q3. First focus:** Cancel wherever it sits (the APG, Carbon, Primer, `accessibility.md`); the first button in the
 *   DOM; or the popup or its title, so nothing is pressed by reflex (Apple)? On touch, Base UI focuses the popup unless
 *   told otherwise.
 * - **Q4. Escape:** keep Base UI's close (as Cancel), or block it as Fluent does?
 * - **Q5. Button order and layout:** Cancel then the destructive button on the right (as `forms.md` puts the main
 *   action last), or the reverse? Stacked full width at 320px, or always in a row? _(Options A and D)_
 * - **Q6. Only destructive?:** Always a `tone="danger"` confirm, or also neutral confirmations ("Leave page", "Send
 *   now")? If neutral, `secondary` or `primary`? _(Option C)_
 * - **Q7. A slow delete:** close at once and let the page show progress or errors, or stay open with the confirm
 *   button's `loading` and an error inside the dialog? Base UI's `Close` closes on click, so staying open means a plain
 *   Button and a controlled dialog. _(Option D)_
 * - **Q8. Focus after the item is gone:** Base UI falls back to `<body>`. Options: the page passes where focus goes (a
 *   ref or a function, like `emptyFocusRef`); the page removes the item in `onOpenChangeComplete(false)` and its list
 *   moves focus (TagList's way); or a required prop when the trigger can disappear.
 * - **Q9. What it shares with Dialog:** a shared `src/internal/dialog.css` and a popup frame, or AlertDialog as a thin
 *   variant of Dialog's component?
 * - **Q10. Title and description:** is the title required (by type), and the description too (MDN says one must exist)?
 *   A `headingLevel` like Card, or always `h2`?
 * - **Q11. Words it supplies:** a default "Cancel" (`cancelLabel` to change it), or every label required?
 * - **Q12. Backdrop:** a new scrim token per theme (hot dog included), or no tint? A warning icon beside the title
 *   (shadcn's Media, Atlassian's danger icon), or none? _(Options A and B)_
 * - **Q13. Width:** one width (for example, the `measure` token clamped to the screen), or sizes like shadcn's `sm` and
 *   `default`? _(Options A and B)_
 * - **Q14. Motion:** fade and pop from `--motion-scale`, or slide by `--motion-distance`, over `--duration-slow`?
 * - **Q15. Hot dog:** a thick `ink` edge and a hard `shadow-lg`, like DatePicker's popup, and does the scrim change?
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <div className="mock-wide">
      <Themes>
        {(theme) => (
          <Options>
            <Option
              title="A. Cancel, then delete, bottom right"
              note="Questions 5, 12, and 13: Dialog's width, no icon, and the destructive button last in the row, as forms.md puts the main action."
            >
              <MockAlertDialog id={`alert-a-${theme}`} />
            </Option>
            <Option
              title="B. Warning icon, narrower box"
              note="Questions 12 and 13: a warning icon beside the title (shadcn's media, Atlassian's danger icon), in a box sized like shadcn's sm."
            >
              <MockAlertDialog id={`alert-b-${theme}`} icon size="sm" />
            </Option>
            <Option
              title="C. A neutral confirmation"
              note="Question 6: not only for deletes. Here the confirm is primary; it could stay secondary, like Cancel."
            >
              <MockAlertDialog id={`alert-c-${theme}`} kind="send" />
            </Option>
            <Option
              title="D. Phone width, stays open on an error"
              note="Questions 5 and 7: at 320px the buttons stack full width, the destructive one on top. A failed delete keeps the dialog open with the error above the buttons."
            >
              <MockAlertDialog id={`alert-d-${theme}`} screen="phone" error />
            </Option>
          </Options>
        )}
      </Themes>
    </div>
  ),
};
