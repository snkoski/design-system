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
 * Draft looks for Toast (Linear SHA-23), side by side in every theme. Each toast is drawn in place over a stand-in app
 * page: nothing appears, announces, times out, or swipes away. In hot dog every toast gets Card's thick ink edge and
 * hard shadow (question 13).
 *
 * ## Four styling options to choose between
 *
 * These are four different looks for the same component, not four components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Bottom right, a title, Undo, and close:** One toast in the bottom right corner, a plain-text title and
 *   a line under it, one secondary action, and a close button that’s always shown. _(answers Q4, Q6, Q10, and Q16)_
 * - **Option B. Bottom center, one line, no close:** Material’s snackbar, one line of words with no title, an Undo at
 *   the end, and no close button, in the action color so it stands apart from the page’s cards. _(answers Q4, Q6, Q10,
 *   and Q16)_
 * - **Option C. Top right, tone icons, three stacked:** Top right, newest on top, each tone with its own icon, and
 *   every toast in the stack shown in full. _(answers Q7, Q9, and Q10)_
 * - **Option D. A phone, full width, the stack collapsed:** On a phone, full width less a margin, at the bottom, with
 *   older toasts as edges behind the newest one (Base UI’s collapsed stack), and the action on the same line. _(answers
 *   Q9 and Q10)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. API shape:** one `<Toaster />` and a `useToast()` hook, also exporting a module-level manager for code
 *   outside React and Astro islands? Or the Base UI parts exported as separate components, like Tabs?
 * - **Q2. Timeout:** Base UI's 5 seconds, longer (7, as in Fluent, or 10), or never? And can a page set it, with 5
 *   seconds as the floor `accessibility.md` sets?
 * - **Q3. WCAG 2.2.1:** should the guidance require that a toast is never the only record (Material's inline feedback,
 *   Polaris's "action also on the page"), or that it never auto-dismisses?
 * - **Q4. Actions:** none, or one? Does a toast with an action stay until dismissed (Material), get at least 10 seconds
 *   (Polaris), or keep the normal timeout? Does pressing it close the toast, which Base UI doesn't do? _(Options A and
 *   B)_
 * - **Q5. Reaching it by keyboard:** keep F6, which overrides the browser's own F6 while a toast shows; change it to
 *   another key (Alt+T, Alt+G); or rely only on Tab reaching the toasts after the page? Where is the key documented?
 * - **Q6. Close button:** always shown, shown on hover and focus only, or left out? And should Base UI's `aria-hidden`
 *   while collapsed stay? _(Options A and B)_
 * - **Q7. Tones:** all four Q6 tones, each with an icon? Through `data-tone` (as Badge), or Base UI's `type` and its
 *   `data-type` (`promise()` sets `type` to `"success"` and `"error"`, not `"danger"`)? _(Option C)_
 * - **Q8. Politeness:** polite always, as `accessibility.md` says, or Base UI's `priority: "high"` (`role="alert"`) for
 *   `danger`? If high is allowed, does its alert, which arrives together with its text, need the empty-region-first
 *   treatment?
 * - **Q9. Several at once:** one at a time, a stack with a limit (3, or 4 as in Fluent), and collapsed (Base UI's
 *   `data-behind`) or always expanded? A collapsed stack's height changes would have to avoid animating `height`.
 *   _(Options C and D)_
 * - **Q10. Position:** bottom center, bottom right, or top right? On phones: full width with side margins? Above
 *   `env(safe-area-inset-bottom)` (no component uses it yet)? A way to clear a bottom bar or a FAB (a token, a CSS
 *   variable, or the page's job)? _(Options A, B, C, and D)_
 * - **Q11. Stacking:** a `z-index` token now (settling the revisit.md entry), or wait for Dialog's decision?
 * - **Q12. Swipe:** keep down and right, limit it to one direction, or turn it off? Under reduced motion, does a swipe
 *   or exit still slide?
 * - **Q13. Hot dog:** hard shadow and thick ink edge like Card, or `shadow-md` like a popover?
 * - **Q14. Loading and promise toasts:** include them with Spinner inside, or leave them out (a loading toast never
 *   times out)?
 * - **Q15. Anchored toasts:** (`Toast.Positioner`): in scope or not?
 * - **Q16. Title and content:** is a title required, plain text only, or rich content? What heading level? _(Options A
 *   and B)_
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
