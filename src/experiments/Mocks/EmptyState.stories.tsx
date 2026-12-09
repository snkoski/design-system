import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { CircleCheck, FileText, Plus, Search, Wallet } from "lucide-react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";
import "@/experiments/Mocks/empty-state.css";

const meta = {
  title: "Mocks/Empty state",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type Look = {
  /** Centered or lined up with the start edge */
  align?: "center" | "start";
  /** Nothing around it, a dashed edge, or Card's box */
  box?: "dashed" | "card";
  /** The icon or picture beside the words instead of above them */
  layout?: "row";
  /** A smaller heading, text, and button, for panels and table rows */
  size?: "compact";
};

/**
 * One empty state: an optional visual, a heading, a sentence, and actions. The heading is an <h4> or <h5> here only so
 * the page's heading order holds.
 */
function MockEmpty({
  look = {},
  visual,
  level = 5,
  title,
  description,
  actions,
}: {
  look?: Look;
  visual?: ReactNode;
  level?: 4 | 5;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  const Heading = level === 4 ? "h4" : "h5";
  return (
    <div
      className="mock-empty-state"
      data-align={look.align}
      data-box={look.box}
      data-layout={look.layout}
      data-size={look.size}
    >
      {visual && (
        <div className="mock-empty-state__visual" aria-hidden="true">
          {visual}
        </div>
      )}
      <div className="mock-empty-state__body">
        <div className="mock-empty-state__words">
          <Heading className="mock-empty-state__title">{title}</Heading>
          <p className="mock-empty-state__description">{description}</p>
        </div>
        {actions && <div className="mock-empty-state__actions">{actions}</div>}
      </div>
    </div>
  );
}

/** A stand-in page section: its own heading, then the empty state alone under it. */
function PageSection({ children }: { children: ReactNode }) {
  return (
    <div className="mock-empty-state-page">
      <h4 className="mock-empty-state-page__title">Invoices</h4>
      {children}
    </div>
  );
}

/** A label above each place the empty state is shown in, so the two places in one option read apart. */
function Place({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mock-empty-state-place">
      <p className="mock-empty-state-place__label">{label}</p>
      {children}
    </div>
  );
}

const columns = ["Name", "Status", "Updated", "Amount"];

/** The Table mock's invoices with no rows. With headers, the empty state is one full-width row. */
function EmptyTable({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="mock-table-wrap">
      <table className="mock-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" data-align={column === "Amount" ? "end" : undefined}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={columns.length} className="mock-empty-state-cell">
              {children}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** A neutral picture: a sheet with lines on it and a plus. Decorative, so it's hidden with its wrapper. */
function Picture() {
  return (
    <svg className="mock-empty-state__picture" viewBox="0 0 120 96" focusable="false">
      <rect className="mock-empty-state__sheet-back" x="30" y="14" width="56" height="70" rx="6" />
      <rect className="mock-empty-state__sheet" x="22" y="6" width="56" height="70" rx="6" />
      <rect className="mock-empty-state__line" x="32" y="20" width="28" height="5" rx="2.5" />
      <rect className="mock-empty-state__line" x="32" y="32" width="36" height="5" rx="2.5" />
      <rect className="mock-empty-state__line" x="32" y="44" width="22" height="5" rx="2.5" />
      <circle className="mock-empty-state__badge" cx="84" cy="70" r="16" />
      <path className="mock-empty-state__plus" d="M84 62v16M76 70h16" />
    </svg>
  );
}

const firstUse = {
  title: "No invoices yet",
  description: "Invoices you create show up here, with their status and due date.",
};

/**
 * Draft looks for EmptyState (Linear SHA-11), side by side in every theme. Each option shows it in two places it would
 * really sit: alone in a page section, and inside a Card or where a table would be.
 *
 * ## Four styling options to choose between
 *
 * These are four different looks for the same component, not four components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Centered, icon above, no box:** A Lucide icon at icon-lg in ink-muted, a heading-sm heading, centered,
 *   text no wider than measure. It sits in whatever holds it, so in a Card it's just the card's content. An all-done
 *   state differs only in its words. _(answers Q2, Q3, Q4, Q5, and Q10)_
 * - **Option B. Start-aligned, text only, dashed edge:** No visual, a body-strong heading, lined up with the page's
 *   start edge inside a dashed border-strong edge (Primer's border). In a table the headers stay and it's one
 *   full-width row, as Polaris does, here for no search results. _(answers Q3, Q4, Q5, Q9, and Q10)_
 * - **Option C. A picture, in Card's box, with a compact size:** A neutral picture in track and border-strong, a
 *   heading-md heading, and two actions, in a box with Card's edge (thick ink and the hard shadow in hot dog). In a
 *   Card it can't have a box of its own, so it drops the picture and uses a compact size, as Atlassian and Carbon do in
 *   small spaces. _(answers Q3, Q4, Q5, and Q6)_
 * - **Option D. Icon beside the words, table headers dropped:** The icon in a track circle at the start, the words and
 *   actions beside it, start-aligned, so it stays short in a panel. Where a table would be, the headers go and the
 *   empty state fills a table-sized box, as Carbon does. _(answers Q3, Q5, and Q9)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. Structure:** props with slots like Card (`title`, `description`, `icon`, `actions`), a parts API like
 *   shadcn's, or composing Card?
 * - **Q2. Heading:** always a real heading with `headingLevel` 2 to 6, or optional? Default `h2`, `h3`, or `h4`? Size
 *   `heading-sm`, `heading-md`, or body-strong? _(Option A)_
 * - **Q3. Visual:** none, an icon slot only (Lucide at `icon-lg`, `aria-hidden`, `ink-muted` or `ink`), an illustration
 *   slot (an image with its own `alt`), or both? How does a page keep it neutral? _(Options A, B, C, and D)_
 * - **Q4. Box:** no box (it sits in whatever holds it), a Card-like box, a dashed or quiet edge, or a choice between
 *   them as a variant? What does hot dog do to each? _(Options A, B, and C)_
 * - **Q5. Sizes and alignment:** one size, or a compact size for panels and table rows (Primer, Atlassian)? Centered or
 *   start-aligned? Is the text width capped at `measure`? _(Options A, B, C, and D)_
 * - **Q6. Actions:** an `actions` slot taking any Buttons and ButtonLinks, or `primaryAction` and `secondaryAction`?
 *   Any limit on how many, or which variants? _(Option C)_
 * - **Q7. Announcing:** never (the page's job), an opt-in prop using an always-mounted polite region filled after mount
 *   (Spinner's way, and Base UI's `Combobox.Empty`), or always `role="status"`? If announced, the whole content or only
 *   the heading and description?
 * - **Q8. Focus:** nothing (the page moves it), a `ref` a page can focus (the heading with `tabindex="-1"`, as
 *   ErrorSummary does), or guidance only?
 * - **Q9. Outer element:** `div` only, or `as` with `section` (a named region)? How does it sit inside a future Table
 *   or List (a full-width row, Polaris's way)? _(Options B and D)_
 * - **Q10. Kinds:** one component for first use, no results, and "all done", with the difference only in the copy? Or a
 *   `kind` that changes something? Are errors in scope at all, given `voice.md` keeps humor out of them? _(Options A
 *   and B)_
 * - **Q11. Dev warnings:** `headingLevel` without a title (as Card does), or an empty title?
 * - **Q12. Name and guidance:** keep `EmptyState`? Add a guidance page (`docs/brand/empty-states.md`) and an
 *   `industry.md` section?
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <div className="mock-wide">
      <Themes>
        {(theme) => (
          <Options>
            <Option
              title="A. Centered, icon above, no box"
              note="Questions 2 to 5 and 10: a Lucide icon at icon-lg in ink-muted, a heading-sm heading, centered, text no wider than measure. It sits in whatever holds it, so in a Card it's just the card's content. An all-done state differs only in its words."
            >
              <Place label="In a page section">
                <PageSection>
                  <MockEmpty
                    visual={<FileText />}
                    {...firstUse}
                    actions={
                      <>
                        <Button iconStart={<Plus />}>Create invoice</Button>
                        <Button variant="secondary">Import invoices</Button>
                      </>
                    }
                  />
                </PageSection>
              </Place>
              <Place label="In a Card">
                <Card title="Overdue invoices" headingLevel={4}>
                  <MockEmpty
                    visual={<CircleCheck />}
                    title="Nothing overdue"
                    description="Every invoice has been paid on time. Nice work."
                  />
                </Card>
              </Place>
            </Option>
            <Option
              title="B. Start-aligned, text only, dashed edge"
              note="Questions 3, 4, 5, 9, and 10: no visual, a body-strong heading, lined up with the page's start edge inside a dashed border-strong edge (Primer's border). In a table the headers stay and it's one full-width row, as Polaris does, here for no search results."
            >
              <Place label="In a page section">
                <PageSection>
                  <MockEmpty
                    look={{ align: "start", box: "dashed" }}
                    {...firstUse}
                    actions={<Button iconStart={<Plus />}>Create invoice</Button>}
                  />
                </PageSection>
              </Place>
              <Place label="In a table, after a search">
                <EmptyTable caption={`Invoices matching “harbour” (B, ${theme})`}>
                  <MockEmpty
                    look={{ align: "start" }}
                    level={4}
                    title="No invoices match “harbour”"
                    description="Check the spelling, or search by client name or invoice number."
                    actions={<Button variant="secondary">Clear search</Button>}
                  />
                </EmptyTable>
              </Place>
            </Option>
            <Option
              title="C. A picture, in Card's box, with a compact size"
              note="Questions 3 to 6: a neutral picture in track and border-strong, a heading-md heading, and two actions, in a box with Card's edge (thick ink and the hard shadow in hot dog). In a Card it can't have a box of its own, so it drops the picture and uses a compact size, as Atlassian and Carbon do in small spaces."
            >
              <Place label="In a page section">
                <PageSection>
                  <MockEmpty
                    look={{ box: "card" }}
                    visual={<Picture />}
                    level={5}
                    {...firstUse}
                    actions={
                      <>
                        <Button iconStart={<Plus />}>Create invoice</Button>
                        <Button variant="secondary">Import invoices</Button>
                      </>
                    }
                  />
                </PageSection>
              </Place>
              <Place label="In a Card, compact">
                <Card title="Drafts" headingLevel={4}>
                  <MockEmpty
                    look={{ size: "compact" }}
                    title="No drafts"
                    description="Invoices you start and don't send yet are kept here."
                    actions={
                      <Button size="sm" variant="secondary">
                        Start a draft
                      </Button>
                    }
                  />
                </Card>
              </Place>
            </Option>
            <Option
              title="D. Icon beside the words, table headers dropped"
              note="Questions 3, 5, and 9: the icon in a track circle at the start, the words and actions beside it, start-aligned, so it stays short in a panel. Where a table would be, the headers go and the empty state fills a table-sized box, as Carbon does."
            >
              <Place label="In a page section">
                <PageSection>
                  <MockEmpty
                    look={{ align: "start", layout: "row" }}
                    visual={<FileText />}
                    {...firstUse}
                    actions={<Button iconStart={<Plus />}>Create invoice</Button>}
                  />
                </PageSection>
              </Place>
              <Place label="In place of a table">
                <div className="mock-empty-state-table-box">
                  <h4 className="mock-empty-state-table-box__title">Payments</h4>
                  <MockEmpty
                    look={{ align: "start", layout: "row" }}
                    visual={<Wallet />}
                    title="No payments this month"
                    description="Payments show up here when a client pays an invoice."
                    actions={
                      <Button size="sm" variant="secondary" iconStart={<Search />}>
                        Search earlier months
                      </Button>
                    }
                  />
                </div>
              </Place>
            </Option>
          </Options>
        )}
      </Themes>
    </div>
  ),
};
