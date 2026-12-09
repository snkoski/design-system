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
 * component's own links are (Q3). Nothing here is decided.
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
