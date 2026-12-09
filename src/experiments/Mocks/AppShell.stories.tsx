import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Bell,
  ChevronDown,
  CircleUserRound,
  FileText,
  FolderKanban,
  House,
  Menu,
  PanelLeftOpen,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";
import "@/experiments/Mocks/app-shell.css";

const meta = {
  title: "Mocks/App shell",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type CurrentLook = "fill" | "underline";

const areas = [
  { label: "Home", icon: <House /> },
  { label: "Projects", icon: <FolderKanban /> },
  { label: "Invoices", icon: <FileText /> },
  { label: "Team", icon: <Users /> },
  { label: "Settings", icon: <Settings /> },
];

/** The app's areas as links, Projects being the current one. Each is a plain link, as a router's would be. */
function Links({ rail, sections }: { rail?: boolean; sections?: boolean }) {
  return (
    <ul className="mock-app-shell__list" role="list">
      {areas.map(({ label, icon }) =>
        sections && label === "Projects" ? (
          <li key={label}>
            <button type="button" className="mock-app-shell__link mock-app-shell__section" aria-expanded="true">
              {icon}
              <span>{label}</span>
              <ChevronDown className="mock-app-shell__chevron" />
            </button>
            <ul className="mock-app-shell__list mock-app-shell__sub" role="list">
              <li>
                <a className="mock-app-shell__link" href="#" aria-current="page">
                  Website redesign
                </a>
              </li>
              <li>
                <a className="mock-app-shell__link" href="#">
                  Brand refresh
                </a>
              </li>
              <li>
                <a className="mock-app-shell__link" href="#">
                  Mobile app
                </a>
              </li>
            </ul>
          </li>
        ) : (
          <li key={label}>
            <a
              className="mock-app-shell__link"
              href="#"
              aria-current={!sections && label === "Projects" ? "page" : undefined}
              aria-label={rail ? label : undefined}
            >
              {icon}
              {!rail && <span>{label}</span>}
            </a>
          </li>
        ),
      )}
    </ul>
  );
}

/** The signed-in person, as a button that would open their menu. */
function User({ compact }: { compact?: boolean }) {
  return compact ? (
    <Button variant="ghost" size="sm" iconEnd={<ChevronDown />}>
      Ana Ruiz
    </Button>
  ) : (
    <button type="button" className="mock-app-shell__user">
      <span className="mock-app-shell__avatar" aria-hidden="true">
        AR
      </span>
      <span className="mock-app-shell__who">
        <span>Ana Ruiz</span>
        <span className="mock-app-shell__email">Admin</span>
      </span>
    </button>
  );
}

/** Grey stand-in page content, no words. */
function Content({ footer }: { footer?: boolean }) {
  return (
    <div className="mock-app-shell__main">
      <div className="mock-app-shell__blocks" aria-hidden="true">
        <span data-title="" />
        <span />
        <span />
        <span />
        <span data-wide="" />
      </div>
      {footer && (
        <div className="mock-app-shell__footer">
          <span>Studio, 2026</span>
          <a href="#">Help</a>
          <a href="#">Privacy</a>
        </div>
      )}
    </div>
  );
}

function Frame({
  screen,
  layout,
  current = "fill",
  brand,
  children,
}: {
  screen: "desktop" | "phone";
  layout?: "sidebar" | "rail";
  current?: CurrentLook;
  brand?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className="mock-app-shell"
      data-screen={screen}
      data-layout={layout}
      data-current={current}
      data-brand={brand ? "" : undefined}
    >
      {children}
    </div>
  );
}

const name = <span className="mock-app-shell__name">Studio</span>;

/** A phone's top bar: the menu button, the app's name, and the account button. */
function PhoneBar() {
  return (
    <div className="mock-app-shell__top">
      <Button variant="ghost" size="sm" iconOnly aria-label="Open navigation">
        <Menu />
      </Button>
      {name}
      <Button variant="ghost" size="sm" iconOnly aria-label="Account">
        <CircleUserRound />
      </Button>
    </div>
  );
}

/** A phone's page behind an open drawer: grey blocks only, so nothing under the backdrop has to be read. */
function PhoneBehind() {
  return (
    <>
      <div className="mock-app-shell__top" aria-hidden="true">
        <span className="mock-app-shell__ghost" />
      </div>
      <div className="mock-app-shell__main" aria-hidden="true">
        <div className="mock-app-shell__blocks">
          <span data-title="" />
          <span />
          <span />
        </div>
      </div>
    </>
  );
}

/**
 * Draft looks for AppShell (Linear SHA-7), side by side in every theme, each as a small desktop page and a 320px
 * phone. On a phone the navigation is in a Drawer, which is mocked separately: here it's shown closed (the menu
 * button) or open as a plain panel. Nothing here is decided.
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <div className="mock-app-shell-wide">
      <Themes>
        {() => (
          <Options>
            <Option
              title="A. Top bar across, navigation under it"
              note="Questions 7, 9, 14, and 15: the app's name at the start of the bar and notifications and the account menu at its end, no way to collapse the navigation, and the current page bold on a fill with a bar at its edge. In hot dog the lines between regions turn thick ink. On a phone the navigation waits behind a menu button."
            >
              <div className="mock-app-shell-pair">
                <Frame screen="desktop">
                  <div className="mock-app-shell__top">
                    {name}
                    <Button variant="ghost" size="sm" iconOnly aria-label="Notifications">
                      <Bell />
                    </Button>
                    <User compact />
                  </div>
                  <div className="mock-app-shell__nav">
                    <Links />
                  </div>
                  <Content />
                </Frame>
                <Frame screen="phone">
                  <PhoneBar />
                  <Content />
                </Frame>
              </div>
            </Option>
            <Option
              title="B. Full-height side navigation, account at its foot"
              note="Questions 6, 8, 9, 14, and 15: the name sits at the top of the navigation and the account at its foot, the bar over the page holds search and notifications, Projects is a section that starts open because it holds the current page, and the current page is bold and underlined. In hot dog the bar gets a hard shadow. On a phone the drawer opens from the start edge."
            >
              <div className="mock-app-shell-pair">
                <Frame screen="desktop" layout="sidebar" current="underline">
                  <div className="mock-app-shell__top">
                    <Button variant="ghost" size="sm" iconStart={<Search />}>
                      Search
                    </Button>
                    <span className="mock-app-shell__spacer" />
                    <Button variant="ghost" size="sm" iconOnly aria-label="Notifications">
                      <Bell />
                    </Button>
                  </div>
                  <div className="mock-app-shell__nav">
                    <div className="mock-app-shell__nav-head">{name}</div>
                    <Links sections />
                    <div className="mock-app-shell__foot">
                      <User />
                    </div>
                  </div>
                  <Content />
                </Frame>
                <Frame screen="phone" current="underline">
                  <PhoneBehind />
                  <div className="mock-dialog__backdrop" aria-hidden="true" />
                  <div className="mock-app-shell__drawer">
                    <div className="mock-app-shell__nav-head">
                      {name}
                      <Button variant="ghost" size="sm" iconOnly aria-label="Close navigation">
                        <X />
                      </Button>
                    </div>
                    <Links sections />
                    <div className="mock-app-shell__foot">
                      <User />
                    </div>
                  </div>
                </Frame>
              </div>
            </Option>
            <Option
              title="C. Collapses to an icon rail"
              note="Questions 6, 7, and 14: on a desktop the navigation collapses to icons alone (each needs a tooltip and a name), with a button to expand it, and the current page is a fill. On a phone the navigation fills the whole screen, as Primer's does."
            >
              <div className="mock-app-shell-pair">
                <Frame screen="desktop" layout="rail">
                  <div className="mock-app-shell__top">
                    <Button variant="ghost" size="sm" iconOnly aria-label="Expand navigation">
                      <PanelLeftOpen />
                    </Button>
                    {name}
                    <Button variant="ghost" size="sm" iconOnly aria-label="Notifications">
                      <Bell />
                    </Button>
                    <User compact />
                  </div>
                  <div className="mock-app-shell__nav" data-rail="">
                    <Links rail />
                  </div>
                  <Content />
                </Frame>
                <Frame screen="phone">
                  <PhoneBehind />
                  <div className="mock-app-shell__drawer" data-full="">
                    <div className="mock-app-shell__nav-head">
                      {name}
                      <Button variant="ghost" size="sm" iconOnly aria-label="Close navigation">
                        <X />
                      </Button>
                    </div>
                    <Links />
                    <div className="mock-app-shell__foot">
                      <User />
                    </div>
                  </div>
                </Frame>
              </div>
            </Option>
            <Option
              title="D. The app's tint on the wrapper, a footer, the skip link"
              note="Questions 12, 13, and 16: the app's own CSS gives the shell surface-tint and the page sits on it as an inset panel, with the component's neutral text checked on the tint. A footer slot sits under the page, and Skip to content is drawn as it shows when it has focus, first in the page."
            >
              <div className="mock-app-shell-pair">
                <Frame screen="desktop" brand>
                  <a className="mock-app-shell__skip" href="#">
                    Skip to content
                  </a>
                  <div className="mock-app-shell__top">
                    {name}
                    <Button variant="ghost" size="sm" iconOnly aria-label="Notifications">
                      <Bell />
                    </Button>
                    <User compact />
                  </div>
                  <div className="mock-app-shell__nav">
                    <Links />
                  </div>
                  <Content footer />
                </Frame>
                <Frame screen="phone" brand>
                  <PhoneBar />
                  <Content footer />
                </Frame>
              </div>
            </Option>
          </Options>
        )}
      </Themes>
    </div>
  ),
};
