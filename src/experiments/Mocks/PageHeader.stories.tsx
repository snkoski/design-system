import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronLeft, ChevronRight, Ellipsis, Plus, Share2 } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";
import "@/experiments/Mocks/page-header.css";

const meta = {
  title: "Mocks/Page header",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type Screen = "desktop" | "phone";

/** A small framed page: the header at the top of the main area, then grey stand-in content with no words. */
function Page({ screen, children }: { screen: Screen; children: ReactNode }) {
  return (
    <div className="mock-page-header-frame" data-screen={screen}>
      {children}
      <div className="mock-page-header-content" aria-hidden="true">
        <span />
        <span />
        <span />
        <span data-wide="" />
      </div>
    </div>
  );
}

function Title({ size, children }: { size: "xl" | "lg"; children: ReactNode }) {
  return (
    <h4 className="mock-page-header__title" data-size={size}>
      {children}
    </h4>
  );
}

function Actions({ more, stack, moreOnly }: { more?: boolean; stack?: boolean; moreOnly?: boolean }) {
  return (
    <div className="mock-page-header__actions" data-stack={stack ? "" : undefined}>
      {more ? (
        <Button variant="ghost" iconOnly aria-label="More actions">
          <Ellipsis />
        </Button>
      ) : (
        <Button variant="secondary" iconStart={<Share2 />}>
          Share project
        </Button>
      )}
      {!moreOnly && <Button iconStart={<Plus />}>Add task</Button>}
    </div>
  );
}

const description = "Due March 14. Shared with the design team and Northwind's marketing lead.";

/** A: status beside the title, actions at the end of its row, a line under the header. */
function HeaderA({ screen }: { screen: Screen }) {
  return (
    <div className="mock-page-header" data-look="line" data-screen={screen}>
      <div className="mock-page-header__row">
        <div className="mock-page-header__heading">
          <div className="mock-page-header__title-row">
            <Title size="xl">Website redesign</Title>
            <Badge tone="success">On track</Badge>
          </div>
          <p className="mock-page-header__description">{description}</p>
        </div>
        <Actions />
      </div>
    </div>
  );
}

/** B: breadcrumbs above, the status inside the heading, no box. */
function HeaderB({ screen }: { screen: Screen }) {
  return (
    <div className="mock-page-header" data-screen={screen}>
      <div className="mock-page-header__crumbs">
        <a href="#">Home</a>
        <ChevronRight aria-hidden="true" />
        <a href="#">Projects</a>
      </div>
      <div className="mock-page-header__row" data-stack={screen === "phone" ? "" : undefined}>
        <div className="mock-page-header__heading">
          <Title size="lg">
            Website redesign <Badge tone="success">On track</Badge>
          </Title>
          <p className="mock-page-header__description">{description}</p>
        </div>
        <Actions stack={screen === "phone"} />
      </div>
    </div>
  );
}

/** C: a back link above, extra actions behind More, links to the project's sections under the title. */
function HeaderC({ screen }: { screen: Screen }) {
  return (
    <div className="mock-page-header" data-look="sections" data-screen={screen}>
      <a className="mock-page-header__back" href="#">
        <ChevronLeft aria-hidden="true" />
        Projects
      </a>
      <div className="mock-page-header__row" data-nowrap="">
        <div className="mock-page-header__heading">
          <Title size="xl">Website redesign</Title>
        </div>
        <Actions more moreOnly={screen === "phone"} />
      </div>
      <p className="mock-page-header__description">{description}</p>
      <div className="mock-page-header__sections">
        <a href="#" aria-current="page">
          Overview
        </a>
        <a href="#">Tasks</a>
        <a href="#">Invoices</a>
        <a href="#">Settings</a>
      </div>
    </div>
  );
}

/** D: a band with its own fill and padding, the status in the description, a long title that wraps. */
function HeaderD({ screen }: { screen: Screen }) {
  return (
    <div className="mock-page-header" data-look="band" data-screen={screen}>
      <div className="mock-page-header__row">
        <div className="mock-page-header__heading">
          <Title size="xl">Website redesign for Northwind Traders</Title>
          <div className="mock-page-header__description">
            <Badge tone="success">On track</Badge> Due March 14.
          </div>
        </div>
        <Actions />
      </div>
    </div>
  );
}

/**
 * Draft looks for PageHeader (Linear SHA-10), side by side in every theme, each on a desktop page and a 320px phone.
 * The page title is an h4 here only so the page's heading order holds; it's drawn as the page's h1 would be. Heading
 * sizes follow the window, not the frame (Question 13), so the phone frames draw the title two steps smaller, about the
 * size it reaches on a real 320px screen.
 *
 * ## Four styling options to choose between
 *
 * These are four different looks for the same component, not four components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Actions beside the title, line under:** The title is heading-xl, the status sits beside it outside the
 *   heading, a line runs under the header (thick ink in hot dog), and at 320px the actions wrap onto a row of their
 *   own. _(answers Q3, Q7, Q9, and Q12)_
 * - **Option B. Breadcrumbs above, actions stack on a phone:** Breadcrumbs in a slot above, a heading-lg title with the
 *   status inside the heading (its name becomes “Website redesign On track”), no box, and at 320px the actions stack
 *   full width, the main one first. _(answers Q3, Q5, Q7, Q9, and Q12)_
 * - **Option C. Back link, More menu, sections under:** A back link in a slot above, extra actions behind a More button
 *   the page passes in, links to the project's sections in a slot under the title, and at 320px only More stays at the
 *   end of the title's row, with Add task moved into its menu, as Primer does. _(answers Q6, Q7, Q8, and Q11)_
 * - **Option D. A band with its own fill:** The header has its own surface fill, padding, and edge (a thick ink edge
 *   and hard shadow in hot dog), and the status leads the description. A long title wraps and is never cut off.
 *   _(answers Q9 and Q12)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. Outer element:** always `header`, a `div`, or `as` with a fixed list (`header`, `div`)? Should `role` be left
 *   out of the props so it can't become a second `banner`?
 * - **Q2. Heading level:** always `h1`; `headingLevel` 1 to 6 defaulting to 1; or 2 to 6 like Card, for a page header
 *   inside a section?
 * - **Q3. Heading size:** `heading-xl` (the token's "Page titles (h1)"), `heading-lg`, or a size prop? Fixed at every
 *   level, as Card's is, or following the level? _(Options A and B)_
 * - **Q4. API shape:** props in a fixed order like Card (`title`, `description`, `actions`), or parts like Tabs
 *   (`PageHeader`, `PageHeaderTitle`, and so on)?
 * - **Q5. Breadcrumbs:** a slot above the title that takes the page's Breadcrumbs; none, with breadcrumbs placed before
 *   `main` as GOV.UK does; or wait until Breadcrumbs is built? _(Option B)_
 * - **Q6. Back link:** none; a slot that takes the app's own link; or a built-in `back` prop that renders an `<a>` with
 *   an arrow and words (adding to the translated-words list and needing the router pass-through test)? With breadcrumbs
 *   too, or never both, as GOV.UK says? _(Option C)_
 * - **Q7. Actions at 320px:** wrap onto a row under the title; stay at the end of the title's row and wrap inside it;
 *   or stack full width? Should there be a limit in guidance (such as Polaris's one primary and three secondary)?
 *   _(Options A, B, and C)_
 * - **Q8. Extra actions:** always visible and wrapping; collapse into a Menu (waits for Phase 4, and may need
 *   JavaScript measuring); or the page passes its own Menu button as one of the actions? _(Option C)_
 * - **Q9. Status next to the title:** inside the `h1` (its name becomes "Product designer Offer"); beside it, outside
 *   the heading; or in the description, as Card suggests? _(Options A, B, and D)_
 * - **Q10. Description:** a `p` or a `div` (a `div` can hold a Badge or several lines)? Are links in it `ink` (the
 *   component's own words, like Card's) or the page's `link` style?
 * - **Q11. A slot under the title:** for Tabs or filters (Atlassian's bottom bar, Primer's Navigation, Carbon's tabs):
 *   now, or later with the Toolbar or filter bar (Phase 5, item 3)? _(Option C)_
 * - **Q12. Look:** no box, a line under it, or padding of its own? What changes in hot dog? _(Options A, B, and D)_
 * - **Q13. Fluid size inside AppShell:** heading sizes use `vw`, so they follow the window, not the column beside a
 *   side navigation. Accept, or check with AppShell?
 * - **Q14. Focus after navigation:** a `ref` to the heading (`tabIndex={-1}`) so an app can focus it after a route
 *   change (Atlassian's `innerRef`), or not?
 * - **Q15. Sticky:** never, or later with the stacking tokens?
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <div className="mock-page-header-wide">
      <Themes>
        {() => (
          <Options>
            <Option
              title="A. Actions beside the title, line under"
              note="Questions 3, 7, 9, and 12: the title is heading-xl, the status sits beside it outside the heading, a line runs under the header (thick ink in hot dog), and at 320px the actions wrap onto a row of their own."
            >
              <div className="mock-page-header-pair">
                <Page screen="desktop">
                  <HeaderA screen="desktop" />
                </Page>
                <Page screen="phone">
                  <HeaderA screen="phone" />
                </Page>
              </div>
            </Option>
            <Option
              title="B. Breadcrumbs above, actions stack on a phone"
              note="Questions 3, 5, 7, 9, and 12: breadcrumbs in a slot above, a heading-lg title with the status inside the heading (its name becomes “Website redesign On track”), no box, and at 320px the actions stack full width, the main one first."
            >
              <div className="mock-page-header-pair">
                <Page screen="desktop">
                  <HeaderB screen="desktop" />
                </Page>
                <Page screen="phone">
                  <HeaderB screen="phone" />
                </Page>
              </div>
            </Option>
            <Option
              title="C. Back link, More menu, sections under"
              note="Questions 6, 7, 8, and 11: a back link in a slot above, extra actions behind a More button the page passes in, links to the project's sections in a slot under the title, and at 320px only More stays at the end of the title's row, with Add task moved into its menu, as Primer does."
            >
              <div className="mock-page-header-pair">
                <Page screen="desktop">
                  <HeaderC screen="desktop" />
                </Page>
                <Page screen="phone">
                  <HeaderC screen="phone" />
                </Page>
              </div>
            </Option>
            <Option
              title="D. A band with its own fill"
              note="Questions 9 and 12: the header has its own surface fill, padding, and edge (a thick ink edge and hard shadow in hot dog), and the status leads the description. A long title wraps and is never cut off."
            >
              <div className="mock-page-header-pair">
                <Page screen="desktop">
                  <HeaderD screen="desktop" />
                </Page>
                <Page screen="phone">
                  <HeaderD screen="phone" />
                </Page>
              </div>
            </Option>
          </Options>
        )}
      </Themes>
    </div>
  ),
};
