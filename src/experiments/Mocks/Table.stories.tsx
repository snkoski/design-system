import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowDown, ChevronsUpDown } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/Badge";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";

const meta = {
  title: "Mocks/Table",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const rows: { name: string; status: [string, BadgeTone]; updated: string; amount: string }[] = [
  {
    name: "Northwind order",
    status: ["Paid", "success"],
    updated: "Dec 8, 2026",
    amount: "$1,240.00",
  },
  {
    name: "Harbor supplies",
    status: ["Overdue", "danger"],
    updated: "Dec 6, 2026",
    amount: "$86.50",
  },
  {
    name: "Atlas renewal",
    status: ["Draft", "neutral"],
    updated: "Dec 2, 2026",
    amount: "$12,000.00",
  },
  {
    name: "Juniper refund",
    status: ["Pending", "warning"],
    updated: "Nov 29, 2026",
    amount: "$310.25",
  },
];

const columns = [
  { key: "name", label: "Name" },
  { key: "status", label: "Status" },
  { key: "updated", label: "Updated" },
  { key: "amount", label: "Amount", end: true },
] as const;

/** A sortable header: a button inside the <th>. Updated is the sorted column, newest first. */
function Header({
  label,
  sorted,
  icons,
  end,
}: {
  label: string;
  sorted: boolean;
  icons: "sorted" | "all";
  end?: boolean;
}) {
  const icon = sorted ? (
    <ArrowDown aria-hidden="true" />
  ) : icons === "all" ? (
    <ChevronsUpDown aria-hidden="true" />
  ) : null;
  return (
    <th scope="col" aria-sort={sorted ? "descending" : undefined} data-align={end ? "end" : undefined}>
      <button type="button" className="mock-table__sort">
        {label}
        {icon}
      </button>
    </th>
  );
}

function MockTable({
  caption,
  icons = "sorted",
  rowsLook,
  density,
}: {
  caption: string;
  icons?: "sorted" | "all";
  rowsLook?: "zebra";
  density?: "compact";
}) {
  return (
    <div className="mock-table-wrap">
      <table className="mock-table" data-rows={rowsLook} data-density={density}>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <Header
                key={column.key}
                label={column.label}
                sorted={column.key === "updated"}
                icons={icons}
                end={"end" in column}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>{row.name}</td>
              <td>
                <Badge size="sm" tone={row.status[1]}>
                  {row.status[0]}
                </Badge>
              </td>
              <td>{row.updated}</td>
              <td data-align="end">{row.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Draft looks for Table (Linear SHA-6), side by side in every theme. Every header sorts; Updated is sorted, newest
 * first.
 *
 * ## Four styling options to choose between
 *
 * These are four different looks for the same component, not four components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Row lines, icon on the sorted column:** Lines between rows only; an arrow on the sorted column, as
 *   Carbon does. _(answers Q6 and Q13)_
 * - **Option B. An icon on every sortable column:** A neutral up-and-down icon says each header sorts. _(answers Q6)_
 * - **Option C. In a box, with zebra rows:** Card's box around it, every other row filled with surface-hover. _(answers
 *   Q13)_
 * - **Option D. Compact rows:** Less padding for dense desktop pages. Sort buttons keep their 24px hit area. _(answers
 *   Q9)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. API shape:** parts as children (`Table`, `TableHeader`, `TableRow`, `TableHead`, `TableCell`, as shadcn and
 *   Tabs), or data props (`columns` and `rows`, as NativeSelect's `options`)?
 * - **Q2. Table or grid:** native table with one Tab stop per control, or an ARIA grid (a library such as React Aria,
 *   or hand-rolled, which `CLAUDE.md` forbids)?
 * - **Q3. Who sorts:** the page sorts and the component only renders headers and `aria-sort`, or the component sorts
 *   data it's given?
 * - **Q4. Unsorted columns:** remove `aria-sort`, or set `none`? Must one column always be sorted?
 * - **Q5. Announcing a sort:** `aria-sort` only, a polite live region too, or a caption note ("column headers with
 *   buttons are sortable")?
 * - **Q6. Sort icons:** always shown (a neutral icon on unsorted columns), or only on the sorted column (Carbon)?
 *   Lucide icons or text glyphs? _(Options A and B)_
 * - **Q7. Narrow screens:** a scroll wrapper always focusable (`tabindex="0"`, `role="region"`, named by the caption),
 *   focusable only when it overflows (needs measuring), Base UI Scroll Area, or a stacked list layout?
 * - **Q8. Sticky header:** none for now, sticky inside the scroll wrapper (needs a height), or sticky to the page (no
 *   horizontal scroll)? Which stacking token?
 * - **Q9. Density:** new row tokens with `compact` and `touch` values, or derive row height from `control-md`? Do
 *   compact rows fall below `--choice-row` when a checkbox is in them? _(Option D)_
 * - **Q10. Row selection:** in scope now? Checkbox per row and select-all, with or without `aria-selected` on the row,
 *   a selected-row fill plus the tick, and does it submit with a form?
 * - **Q11. Empty:** a row with one wide cell, or replace the table with EmptyState (not built yet)?
 * - **Q12. Loading:** skeleton rows inside the table (against `loading.md`'s divs rule), a Skeleton in the table's
 *   place, or a Spinner?
 * - **Q13. Look:** lines between rows only, or also columns; zebra; row hover; numeric columns right-aligned with
 *   tabular figures; hot dog treatment (thick ink edge and hard shadow like Card, or only thick lines like Tabs)?
 *   _(Options A and C)_
 * - **Q14. Caption:** required name (like TabList), visible or visually hidden, and caption versus a heading outside
 *   the table?
 * - **Q15. Table and List:** where the line falls, and whether Table ever renders as a list.
 * - **Q16. Class name:** `.table` collides with Prism's `token table`; use another block name (such as `.data-table`),
 *   and add `table` to `HIGHLIGHTER_CLASSES`?
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <div className="mock-wide">
      <Themes>
        {(theme) => (
          <Options>
            <Option
              title="A. Row lines, icon on the sorted column"
              note="Questions 6 and 13: lines between rows only; an arrow on the sorted column, as Carbon does."
            >
              <MockTable caption={`Invoices (A, ${theme})`} />
            </Option>
            <Option
              title="B. An icon on every sortable column"
              note="Question 6: a neutral up-and-down icon says each header sorts."
            >
              <MockTable caption={`Invoices (B, ${theme})`} icons="all" />
            </Option>
            <Option
              title="C. In a box, with zebra rows"
              note="Question 13: Card's box around it, every other row filled with surface-hover."
            >
              <div className="mock-table-box">
                <MockTable caption={`Invoices (C, ${theme})`} rowsLook="zebra" />
              </div>
            </Option>
            <Option
              title="D. Compact rows"
              note="Question 9: less padding for dense desktop pages. Sort buttons keep their 24px hit area."
            >
              <MockTable caption={`Invoices (D, ${theme})`} density="compact" />
            </Option>
          </Options>
        )}
      </Themes>
    </div>
  ),
};
