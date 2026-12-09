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
 * ink edge and hard shadow. The current page is marked with a fill and bold words, not color alone. Nothing here is
 * decided.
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
