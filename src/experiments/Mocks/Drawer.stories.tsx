import type { Meta, StoryObj } from "@storybook/react-vite";
import { FolderKanban, LogOut, Receipt, Settings, Users, X } from "lucide-react";
import { Button } from "@/components/Button";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";
import "@/experiments/Mocks/drawer.css";

const meta = {
  title: "Mocks/Drawer",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const links = [
  { label: "Projects", icon: <FolderKanban />, current: true },
  { label: "Invoices", icon: <Receipt /> },
  { label: "Team", icon: <Users /> },
  { label: "Settings", icon: <Settings /> },
];

/**
 * An open navigation drawer drawn in place over a phone-sized stand-in page, with Dialog's mock stage and backdrop. It
 * isn't a real popup: no portal, focus trap, swipe, or Escape. The title is an <h4> here only so the page's heading
 * order holds.
 */
function MockDrawer({
  id,
  name,
  side = "start",
  look = "flush",
  title = "visible",
}: {
  id: string;
  name: string;
  side?: "start" | "end";
  look?: "flush" | "full" | "floating";
  title?: "visible" | "hidden";
}) {
  const titleId = `${id}-title`;
  return (
    <div className="mock-dialog-stage mock-drawer-stage" data-side={side} data-look={look}>
      <div className="mock-dialog-stage__page" aria-hidden="true" />
      {look !== "full" && <div className="mock-dialog__backdrop" aria-hidden="true" />}
      <div role="dialog" className="mock-drawer" aria-labelledby={titleId}>
        <div className="mock-drawer__header" data-title={title}>
          <h4 id={titleId} className={title === "hidden" ? "mock-drawer__title visually-hidden" : "mock-drawer__title"}>
            Menu
          </h4>
          <Button className="mock-drawer__close" variant="ghost" size="sm" iconOnly aria-label="Close menu">
            <X />
          </Button>
        </div>
        <nav className="mock-drawer__nav" aria-label={name}>
          <ul>
            {links.map(({ label, icon, current }) => (
              <li key={label}>
                <a href="#" aria-current={current ? "page" : undefined}>
                  <span className="mock-drawer__icon" aria-hidden="true">
                    {icon}
                  </span>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mock-drawer__footer">
          <Button variant="ghost" iconStart={<LogOut />}>
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Draft looks for Drawer (Linear SHA-15), side by side in every theme: the side navigation on a phone, below the large
 * breakpoint. It matches Dialog's mock: the same surface, shadow, backdrop, and close button, and in hot dog the thick
 * ink edge and hard shadow. The current page is marked with a fill and bold words, not color alone.
 *
 * ## Four styling options to choose between
 *
 * These are four different looks for the same component, not four components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Start edge, title and close button:** Slides in from the start edge, 17rem wide so a strip of page
 *   stays tappable, a visible title with an × beside it. Hot dog's thick edge is on the inner side only. _(answers Q2,
 *   Q7, Q8, Q10, and Q15)_
 * - **Option B. End edge, title hidden:** From the end edge, as USWDS's menu does. The title names it for screen
 *   readers only, so the × leads. _(answers Q2 and Q8)_
 * - **Option C. Full width on phones:** The panel fills the screen, so there's no backdrop and no page strip; only the
 *   × closes it. _(answers Q10 and Q12)_
 * - **Option D. Floating, inset from the edges:** A gap from the screen's edges and round corners all round, so it
 *   reads like Dialog's box, with the full ink edge in hot dog. _(answers Q10 and Q15)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. Built on:** Base UI Drawer (swipe, popup focus by default), or Dialog positioned at an edge (no swipe, as
 *   Base UI suggests when gestures aren't needed)?
 * - **Q2. Edge:** start only (flips in RTL, through `dir` or `DirectionProvider`), a `side` prop of start or end, or
 *   physical left and right? `swipeDirection` must follow the choice. _(Options A and B)_
 * - **Q3. Swipe:** swipe to close only, swipe to open too (`SwipeArea` at the edge, which can clash with the browser's
 *   back gesture), or no swipe?
 * - **Q4. Modal:** always modal, or a `modal` prop (non-modal leaves the page scrollable and focusable, which WCAG 2.4.11
 *   flags)?
 * - **Q5. First focus:** the popup (Base UI's default), the first link or the current page's link, or the close button?
 *   Dialog's choice matters for matching.
 * - **Q6. Closing on navigation:** the component closes when any link inside is clicked, or the app closes it through
 *   `open` and `onOpenChange`?
 * - **Q7. Close button:** built in (its name, its place, and an × icon, which could be shared with Tag and FileInput),
 *   or the app's own? _(Option A)_
 * - **Q8. Title:** required and visible, required but visually hidden, or optional with `aria-label`? What level is it,
 *   given Base UI's fixed `h2`? _(Options A and B)_
 * - **Q9. API shape:** one component with a `trigger` prop and children, or parts like Tabs (`Drawer`, `DrawerTrigger`,
 *   `DrawerContent`, …)?
 * - **Q10. Width:** a new size token, a fixed rem width with a maximum such as `calc(100vw - …)` so a strip of page
 *   stays tappable, or full width on phones? _(Options A, C, and D)_
 * - **Q11. Motion:** a full-width slide (`translateX(-100%)`) or a `--motion-distance` slide with a fade? Under reduced
 *   motion, a fade only (as for other slides), or the full slide kept, as movement that shows where the panel lives?
 * - **Q12. Backdrop:** a new semantic scrim token per theme (with hot dog's look), or no dimming? Is it shown in forced
 *   colors? _(Option C)_
 * - **Q13. Safe areas:** pad the panel with `env(safe-area-inset-*)` on the opening edge and the bottom, and does the
 *   page need `viewport-fit=cover`? Use `100dvh` or `inset: 0` for height?
 * - **Q14. Stacking:** settle revisit.md's stacking tokens now, or wait for Dialog?
 * - **Q15. Hot dog:** a hard shadow and a thick ink edge on the panel's inner edge only, like a card's, or none?
 *   _(Options A and D)_
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <Themes>
      {(theme) => (
        <Options>
          <Option
            title="A. Start edge, title and close button"
            note="Questions 2, 7, 8, 10, and 15: slides in from the start edge, 17rem wide so a strip of page stays tappable, a visible title with an × beside it. Hot dog's thick edge is on the inner side only."
          >
            <MockDrawer id={`drawer-a-${theme}`} name={`Main, drawer A, ${theme}`} />
          </Option>
          <Option
            title="B. End edge, title hidden"
            note="Questions 2 and 8: from the end edge, as USWDS's menu does. The title names it for screen readers only, so the × leads."
          >
            <MockDrawer id={`drawer-b-${theme}`} name={`Main, drawer B, ${theme}`} side="end" title="hidden" />
          </Option>
          <Option
            title="C. Full width on phones"
            note="Questions 10 and 12: the panel fills the screen, so there's no backdrop and no page strip; only the × closes it."
          >
            <MockDrawer id={`drawer-c-${theme}`} name={`Main, drawer C, ${theme}`} look="full" />
          </Option>
          <Option
            title="D. Floating, inset from the edges"
            note="Questions 10 and 15: a gap from the screen's edges and round corners all round, so it reads like Dialog's box, with the full ink edge in hot dog."
          >
            <MockDrawer id={`drawer-d-${theme}`} name={`Main, drawer D, ${theme}`} look="floating" />
          </Option>
        </Options>
      )}
    </Themes>
  ),
};
