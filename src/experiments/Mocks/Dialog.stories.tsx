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
 * Draft looks for Dialog (Linear SHA-9), side by side in every theme. The backdrop is gray-950 at 50% (char-950 in
 * hot dog), a stand-in for question 7's token. Nothing here is decided.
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
