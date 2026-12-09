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
 * first. Nothing here is decided.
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
