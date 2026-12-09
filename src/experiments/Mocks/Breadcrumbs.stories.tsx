import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";

const meta = {
  title: "Mocks/Breadcrumbs",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const trail = ["Home", "Projects", "Website redesign"];
const current = "Settings";

function Separator({ kind }: { kind: "slash" | "chevron" }) {
  return (
    <span className="mock-crumbs__separator" aria-hidden="true">
      {kind === "slash" ? "/" : <ChevronRight />}
    </span>
  );
}

/** A breadcrumb trail. Every nav has its own name, since the page shows many of them at once. */
function Crumbs({
  name,
  separator,
  currentLook,
  showCurrent = true,
}: {
  name: string;
  separator: "slash" | "chevron";
  currentLook?: "bold";
  showCurrent?: boolean;
}) {
  const items: ReactNode[] = trail.map((label) => (
    <a key={label} href="#">
      {label}
    </a>
  ));
  if (showCurrent)
    items.push(
      <span key="current" aria-current="page">
        {current}
      </span>,
    );
  return (
    <nav className="mock-crumbs" aria-label={name} data-current={currentLook}>
      <ol>
        {items.map((item, index) => (
          <li key={index}>
            {index > 0 && <Separator kind={separator} />}
            {item}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Draft looks for Breadcrumbs (Linear SHA-21), side by side in every theme. Links are ink and underlined, as a
 * component's own links are (Q3).
 *
 * ## Four styling options to choose between
 *
 * These are four different looks for the same component, not four components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Slash, current page muted:** A / between crumbs; the page you're on is plain ink-muted text. _(answers
 *   Q4 and Q9)_
 * - **Option B. Chevron, current page bold:** A chevron icon; the current page is ink and semibold. _(answers Q4 and
 *   Q9)_
 * - **Option C. Chevron, ends at the parent:** The current page is left out, as GOV.UK does. _(answers Q2)_
 * - **Option D. Phone width:** The full trail wrapping at 320px, beside a parent-only back link. _(answers Q7)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. API shape:** links as children of one `Breadcrumbs` (the component wraps each in an `li`), parts
 *   (`Breadcrumbs` and `BreadcrumbItem`, like TagList and Tag), or shadcn-style parts with separators and the current
 *   page as their own components?
 * - **Q2. The current page:** the last crumb as a link with `aria-current="page"`, plain text with
 *   `aria-current="page"`, or left out (the trail ends at the parent, as GOV.UK does)? _(Option C)_
 * - **Q3. Who sets `aria-current`:** the component (by cloning the last child or a `current` prop on an item), the
 *   router (TanStack sets it on the active link), or both, with the component styling whichever is present?
 * - **Q4. Separator:** a CSS shape with no text (a slanted line or a chevron, as APG and GOV.UK draw it), CSS text with
 *   `/ ""` alt text, or an `aria-hidden` element? And slash or chevron? _(Options A and B)_
 * - **Q5. Link color:** `ink` and underlined as the component's own words (Q3), or the page's `link` style, as children
 *   passed in (Card's slot rule)?
 * - **Q6. Target size:** a padded hit area on every crumb at `--target-min` (Card's title-link technique), or treat the
 *   trail as inline text and exempt it?
 * - **Q7. Long trails on narrow screens:** wrap onto rows, show only the parent ("Jobs" with a back arrow) below a
 *   breakpoint and keep the full trail for screen readers (USWDS), first and last only (GOV.UK), or a collapsed "…"
 *   that waits for Menu? _(Option D)_
 * - **Q8. Label:** a default `aria-label` ("Breadcrumb" or "Breadcrumbs") that can be changed, or a required one, as
 *   TabList's name is?
 * - **Q9. Text size and look of the current page:** body or `text-small`; and does the current page differ only by
 *   being plain text, or by weight or `ink-muted` too? _(Options A and B)_
 * - **Q10. Hot dog:** links as they are elsewhere (no shadow, nothing presses), or a theme-specific separator or
 *   weight?
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <Themes>
      {(theme) => (
        <Options>
          <Option
            title="A. Slash, current page muted"
            note="Questions 4 and 9: a / between crumbs; the page you're on is plain ink-muted text."
          >
            <Crumbs name={`Breadcrumb A, ${theme}`} separator="slash" />
          </Option>
          <Option
            title="B. Chevron, current page bold"
            note="Questions 4 and 9: a chevron icon; the current page is ink and semibold."
          >
            <Crumbs name={`Breadcrumb B, ${theme}`} separator="chevron" currentLook="bold" />
          </Option>
          <Option
            title="C. Chevron, ends at the parent"
            note="Question 2: the current page is left out, as GOV.UK does."
          >
            <Crumbs name={`Breadcrumb C, ${theme}`} separator="chevron" showCurrent={false} />
          </Option>
          <Option
            title="D. Phone width"
            note="Question 7: the full trail wrapping at 320px, beside a parent-only back link."
          >
            <div className="mock-narrow">
              <Crumbs name={`Breadcrumb D, ${theme}`} separator="chevron" currentLook="bold" />
            </div>
            <div className="mock-narrow">
              <nav className="mock-crumbs" aria-label={`Breadcrumb D2, ${theme}`}>
                <a className="mock-crumbs__back" href="#">
                  <ChevronLeft aria-hidden="true" />
                  Website redesign
                </a>
              </nav>
            </div>
          </Option>
        </Options>
      )}
    </Themes>
  ),
};
