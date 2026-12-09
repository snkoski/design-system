import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { CircleCheck, Download, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/Button";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";
import "@/experiments/Mocks/toast.css";

const meta = {
  title: "Mocks/Toast",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** A stand-in app page, with the toasts placed over it. Not a live region: nothing here appears or times out. */
function Stage({
  place,
  phone,
  children,
}: {
  place: "bottom-end" | "bottom-center" | "top-end" | "bottom";
  phone?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className="mock-toast-stage"
      data-screen={phone ? "phone" : undefined}
      data-pointer={phone ? "coarse" : undefined}
    >
      <div className="mock-toast-stage__page" aria-hidden="true">
        <div />
        <div />
        <div />
        <div />
      </div>
      <div className="mock-toast-region" data-place={place}>
        {children}
      </div>
    </div>
  );
}

function Close() {
  return (
    <Button className="mock-toast__close" variant="ghost" size="sm" iconOnly aria-label="Close">
      <X />
    </Button>
  );
}

function Toast({
  title,
  description,
  icon,
  tone,
  action,
  close = true,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  tone?: "success" | "warning";
  action?: string;
  close?: boolean;
}) {
  return (
    <div className="mock-toast">
      {icon && (
        <span className="mock-toast__icon" data-tone={tone} aria-hidden="true">
          {icon}
        </span>
      )}
      <div className="mock-toast__body">
        <p className="mock-toast__title">{title}</p>
        {description && <p className="mock-toast__description">{description}</p>}
        {action && (
          <div className="mock-toast__actions">
            <Button variant="secondary" size="sm">
              {action}
            </Button>
          </div>
        )}
      </div>
      {close && <Close />}
    </div>
  );
}

/**
 * Draft looks for Toast (Linear SHA-23), side by side in every theme. Each toast is drawn in place over a stand-in
 * app page: nothing appears, announces, times out, or swipes away. In hot dog every toast gets Card's thick ink edge
 * and hard shadow (question 13). Nothing here is decided.
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <div className="mock-wide">
      <Themes>
        {() => (
          <Options>
            <Option
              title="A. Bottom right, a title, Undo, and close"
              note="Questions 4, 6, 10, and 16: one toast in the bottom right corner, a plain-text title and a line under it, one secondary action, and a close button that’s always shown."
            >
              <Stage place="bottom-end">
                <Toast
                  title="Project archived"
                  description="Website redesign is in Archived projects now."
                  action="Undo archive"
                />
              </Stage>
            </Option>
            <Option
              title="B. Bottom center, one line, no close"
              note="Questions 4, 6, 10, and 16: Material’s snackbar, one line of words with no title, an Undo at the end, and no close button, in the action color so it stands apart from the page’s cards."
            >
              <Stage place="bottom-center">
                <div className="mock-toast" data-look="inverse" data-layout="line">
                  <div className="mock-toast__body">
                    <p className="mock-toast__description">Invoice INV-1042 deleted</p>
                  </div>
                  <button type="button" className="mock-toast__inverse-action">
                    Undo
                  </button>
                </div>
              </Stage>
            </Option>
            <Option
              title="C. Top right, tone icons, three stacked"
              note="Questions 7, 9, and 10: top right, newest on top, each tone with its own icon, and every toast in the stack shown in full."
            >
              <Stage place="top-end">
                <Toast
                  title="Invoice INV-1042 sent"
                  description="Ana Torres gets it by email."
                  icon={<CircleCheck />}
                  tone="success"
                />
                <Toast title="Export ready" description="24 invoices, in your downloads." icon={<Download />} />
                <Toast
                  title="Syncing is slow"
                  description="Your changes are saved, but others may not see them for a minute."
                  icon={<TriangleAlert />}
                  tone="warning"
                />
              </Stage>
            </Option>
            <Option
              title="D. A phone, full width, the stack collapsed"
              note="Questions 9 and 10: on a phone, full width less a margin, at the bottom, with older toasts as edges behind the newest one (Base UI’s collapsed stack), and the action on the same line."
            >
              <Stage place="bottom" phone>
                <div className="mock-toast-stack">
                  <div className="mock-toast" data-behind="2" aria-hidden="true" />
                  <div className="mock-toast" data-behind="1" aria-hidden="true" />
                  <div className="mock-toast" data-layout="line">
                    <span className="mock-toast__icon" data-tone="success" aria-hidden="true">
                      <CircleCheck />
                    </span>
                    <div className="mock-toast__body">
                      <p className="mock-toast__title">Project archived</p>
                    </div>
                    <Button variant="secondary" size="sm">
                      Undo
                    </Button>
                  </div>
                </div>
              </Stage>
            </Option>
          </Options>
        )}
      </Themes>
    </div>
  ),
};
