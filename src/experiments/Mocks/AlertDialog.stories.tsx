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
 * decided. Nothing here is decided.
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
