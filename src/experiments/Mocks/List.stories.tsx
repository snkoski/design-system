import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronRight, Ellipsis, FileText } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";
import "@/experiments/Mocks/list.css";

const meta = {
  title: "Mocks/List",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Table mock's invoices, read down one column instead of across. */
const invoices: { name: string; client: string; status: [string, BadgeTone]; updated: string; amount: string }[] = [
  {
    name: "Northwind order",
    client: "Northwind Traders",
    status: ["Paid", "success"],
    updated: "Dec 8, 2026",
    amount: "$1,240.00",
  },
  {
    name: "Harbor supplies",
    client: "Harbor & Co.",
    status: ["Overdue", "danger"],
    updated: "Dec 6, 2026",
    amount: "$86.50",
  },
  {
    name: "Atlas renewal",
    client: "Atlas Studio",
    status: ["Draft", "neutral"],
    updated: "Dec 2, 2026",
    amount: "$12,000.00",
  },
];

const team = [
  { name: "Priya Shah", email: "priya@lumen.studio", role: "Admin", initials: "PS" },
  { name: "Marcus Lee", email: "marcus@lumen.studio", role: "Editor", initials: "ML" },
  { name: "Ana Ortiz", email: "ana@lumen.studio", role: "Viewer", initials: "AO" },
];

const projects: { name: string; detail: string; status: [string, BadgeTone] }[] = [
  { name: "Website redesign", detail: "12 open tasks · Updated Dec 8, 2026", status: ["On track", "success"] },
  { name: "Spring campaign", detail: "5 open tasks · Updated Dec 3, 2026", status: ["At risk", "warning"] },
  { name: "Brand refresh", detail: "No open tasks · Updated Nov 20, 2026", status: ["Paused", "neutral"] },
];

const invites = [
  { email: "jordan@northwind.com", sent: "Invited Dec 2, 2026" },
  { email: "sam.okafor@harborco.com", sent: "Invited Nov 28, 2026" },
];

/**
 * Draft looks for List (Linear SHA-14), side by side in every theme. A list is one column read down; Table's mock
 * holds the same invoices as columns read across and sorted. Nothing here is decided.
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <div className="mock-wide">
      <Themes>
        {(theme) => (
          <Options>
            <Option
              title="A. Lines around every row, the title a link"
              note="Questions 4, 5, 7, and 12: Table's invoices as rows of one column, with no headers and no sorting. A leading icon, a second line, and trailing meta (the amount, and a Badge in words). Only the title is a link, so its ring is on the words. Lines between rows and above and below the list, full width, as Accordion draws them."
            >
              <ul role="list" className="mock-list" aria-label={`Invoices (A, ${theme})`}>
                {invoices.map((invoice) => (
                  <li key={invoice.name} className="mock-list__row">
                    <span className="mock-list__icon" aria-hidden="true">
                      <FileText />
                    </span>
                    <div className="mock-list__text">
                      <a className="mock-list__title" href="#">
                        {invoice.name}
                      </a>
                      <span className="mock-list__detail">
                        {invoice.client} · Updated {invoice.updated}
                      </span>
                    </div>
                    <div className="mock-list__meta">
                      <span className="mock-list__amount">{invoice.amount}</span>
                      <Badge size="sm" tone={invoice.status[1]}>
                        {invoice.status[0]}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            </Option>
            <Option
              title="B. Avatars, inset lines, an action at the end"
              note="Questions 4, 6, and 7: initials in a circle, a name and email, the role as trailing words, and one icon-only menu button per row. Lines only between rows, starting after the avatar, as Apple's lists do."
            >
              <ul role="list" className="mock-list" data-lines="inset" aria-label={`Team members (B, ${theme})`}>
                {team.map((person) => (
                  <li key={person.name} className="mock-list__row">
                    <span className="mock-list__avatar" aria-hidden="true">
                      {person.initials}
                    </span>
                    <div className="mock-list__text">
                      <span className="mock-list__name">{person.name}</span>
                      <span className="mock-list__detail">{person.email}</span>
                    </div>
                    <span className="mock-list__role">{person.role}</span>
                    <Button variant="ghost" size="sm" iconOnly aria-label={`More actions for ${person.name}`}>
                      <Ellipsis />
                    </Button>
                  </li>
                ))}
              </ul>
            </Option>
            <Option
              title="C. In an outlined box, the whole row a link"
              note="Questions 5 and 8: Carbon's contained list, with Card's edge (thick ink and the hard shadow in hot dog). Each row is one link with a chevron at the end, filled with surface-hover on hover. Nothing else in the row can be clicked."
            >
              <ul role="list" className="mock-list" data-box="outline" aria-label={`Projects (C, ${theme})`}>
                {projects.map((project) => (
                  <li key={project.name} className="mock-list__item">
                    <a className="mock-list__row mock-list__row-link" href="#">
                      <div className="mock-list__text">
                        <span className="mock-list__name">{project.name}</span>
                        <span className="mock-list__detail">{project.detail}</span>
                      </div>
                      <Badge size="sm" tone={project.status[1]}>
                        {project.status[0]}
                      </Badge>
                      <ChevronRight className="mock-list__chevron" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </Option>
            <Option
              title="D. Phone width, actions wrap under the words"
              note="Questions 6 and 9: at 320px the buttons drop under the text instead of squeezing it. Compact rows, as under compact density, with less padding; the buttons keep their hit areas."
            >
              <div className="mock-narrow">
                <ul
                  role="list"
                  className="mock-list"
                  data-density="compact"
                  aria-label={`Pending invites (D, ${theme})`}
                >
                  {invites.map((invite) => (
                    <li key={invite.email} className="mock-list__row" data-wrap="">
                      <div className="mock-list__text">
                        <span className="mock-list__name">{invite.email}</span>
                        <span className="mock-list__detail">{invite.sent}</span>
                      </div>
                      <div className="mock-list__actions">
                        <Button variant="secondary" size="sm">
                          Resend invite
                        </Button>
                        <Button variant="ghost" size="sm">
                          Cancel invite
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Option>
          </Options>
        )}
      </Themes>
    </div>
  ),
};
