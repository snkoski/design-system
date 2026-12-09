import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { ChevronDown, CircleCheck, Eye, FilePlus, Mail, Send } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";
import "@/experiments/Mocks/timeline.css";

const meta = {
  title: "Mocks/Timeline",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type Event = {
  title: string;
  /** The full date, as voice.md writes it */
  date: string;
  /** A relative time, only for recent events, in option D */
  relative?: string;
  /** The <time> element's machine-readable value */
  datetime: string;
  by: string;
  note?: string;
  status?: [string, BadgeTone];
  icon: ReactNode;
  link?: string;
};

/** Invoice INV-1042's history, newest first. */
const events: Event[] = [
  {
    title: "Paid in full",
    date: "Dec 8, 2026, 3:45 pm",
    relative: "Yesterday",
    datetime: "2026-12-08T15:45",
    by: "Northwind Traders",
    note: "$1,240.00 by bank transfer.",
    status: ["Paid", "success"],
    icon: <CircleCheck />,
    link: "View receipt",
  },
  {
    title: "Reminder sent",
    date: "Dec 1, 2026, 9:00 am",
    relative: "8 days ago",
    datetime: "2026-12-01T09:00",
    by: "Automatic reminder",
    note: "Sent on the due date.",
    status: ["Overdue", "danger"],
    icon: <Mail />,
  },
  {
    title: "Viewed by the client",
    date: "Nov 22, 2026, 11:12 am",
    datetime: "2026-11-22T11:12",
    by: "Northwind Traders",
    icon: <Eye />,
  },
  {
    title: "Sent to Northwind Traders",
    date: "Nov 20, 2026, 4:30 pm",
    datetime: "2026-11-20T16:30",
    by: "Priya Shah",
    note: "Due Dec 1, 2026.",
    icon: <Send />,
  },
  {
    title: "Created",
    date: "Nov 18, 2026, 2:05 pm",
    datetime: "2026-11-18T14:05",
    by: "Priya Shah",
    icon: <FilePlus />,
  },
];

/**
 * Draft looks for Timeline (Linear SHA-19), side by side in every theme: the history of one invoice, newest first.
 *
 * ## Four styling options to choose between
 *
 * These are four different looks for the same component, not four components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Dots on a line, date above the title:** A small ink-muted dot per event on a border-strong line, the
 *   full date over a body-strong title, a note under it, and the status in a Badge's words. No heading per event.
 *   _(answers Q4, Q6, Q9, and Q10)_
 * - **Option B. Icons in circles, with a byline:** A Lucide icon per kind of event in a bordered circle (Primer), on a
 *   decorative border line. Who did it and when on one line under the title; the status Badge beside the title.
 *   _(answers Q4, Q9, and Q10)_
 * - **Option C. Dates in a column, lines between, no markers:** Built on List's rows (HMRC and MOJ). The date sits in
 *   its own column, each title is a real heading, and lines between events replace the connecting line. A link in the
 *   event's words is ink and underlined. _(answers Q2, Q5, and Q10)_
 * - **Option D. Phone width, relative times, earlier events folded:** Relative times for recent events, with the full
 *   date beside them in ink-muted, a link inside an event, and a button that shows the 2 earlier events. Hot dog draws
 *   the line and dots in thick ink. _(answers Q7, Q11, Q12, and Q14)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. Built on:** an `<ol role="list">`, a `<ul>`, `div`s with headings (MOJ), or a Feed?
 * - **Q2. Relation to List:** a separate component, a List variant, or built on List's row once it exists? _(Option C)_
 * - **Q3. API shape:** events as data (an `events` array, like NativeSelect's `options`), or parts as children
 *   (`Timeline` and `TimelineItem`, like Tabs or Card)?
 * - **Q4. Each event's parts:** title, date, description, status, icon, byline, and actions or links. Which ones, and
 *   which are required? _(Options A and B)_
 * - **Q5. A heading per event:** a real heading with `headingLevel` (MOJ, HMRC), or plain text (Primer)? _(Option C)_
 * - **Q6. Dates:** _(Option A)_
 * - **Q7. Relative times:** _(Option D)_
 * - **Q8. Order:** newest first, oldest first, or a prop? And is the order the page's job, with the component only
 *   rendering it?
 * - **Q9. Icons and status:** a marker per event (dot, icon, or nothing), a `tone` like Badge's, or a Badge in the
 *   slot? What words carry the status for screen readers (Q6, never color alone)? _(Options A and B)_
 * - **Q10. The connecting line:** decorative `border`, `border-strong`, or none? Drawn as a border, so it survives
 *   forced colors, or hidden there? _(Options A, B, and C)_
 * - **Q11. Actions and links inside an event:** allowed in which slots? Is the event title itself a link (Card's
 *   pattern)? _(Option D)_
 * - **Q12. Long histories:** nothing (the page paginates), a Collapsible group of older events, a "Show more" button
 *   with the focus and announcement rules from Primer, or a prop with a count? _(Option D)_
 * - **Q13. The outer element and its name:** is the list name required (TagList's union)? Does it take `as`?
 * - **Q14. Hot dog and density:** the card-like hard shadow, a thick ink line, or nothing? Does compact density tighten
 *   the rows? _(Option D)_
 * - **Q15. Steppers:** does the guidance page name a future stepper or progress tracker as a separate component, and
 *   say not to use Timeline for one?
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <Themes>
      {(theme) => (
        <Options>
          <Option
            title="A. Dots on a line, date above the title"
            note="Questions 4, 6, 9, and 10: a small ink-muted dot per event on a border-strong line, the full date over a body-strong title, a note under it, and the status in a Badge's words. No heading per event."
          >
            <ol
              role="list"
              className="mock-timeline"
              data-marker="dot"
              aria-label={`Invoice INV-1042 history (A, ${theme})`}
            >
              {events.map((event) => (
                <li key={event.title} className="mock-timeline__event">
                  <span className="mock-timeline__marker" aria-hidden="true" />
                  <div className="mock-timeline__body">
                    <time className="mock-timeline__date" dateTime={event.datetime}>
                      {event.date}
                    </time>
                    <p className="mock-timeline__title">{event.title}</p>
                    {event.note && <p className="mock-timeline__note">{event.note}</p>}
                    {event.status && (
                      <span className="mock-timeline__status">
                        <Badge size="sm" tone={event.status[1]}>
                          {event.status[0]}
                        </Badge>
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </Option>
          <Option
            title="B. Icons in circles, with a byline"
            note="Questions 4, 9, and 10: a Lucide icon per kind of event in a bordered circle (Primer), on a decorative border line. Who did it and when on one line under the title; the status Badge beside the title."
          >
            <ol
              role="list"
              className="mock-timeline"
              data-marker="icon"
              aria-label={`Invoice INV-1042 history (B, ${theme})`}
            >
              {events.map((event) => (
                <li key={event.title} className="mock-timeline__event">
                  <span className="mock-timeline__marker" aria-hidden="true">
                    {event.icon}
                  </span>
                  <div className="mock-timeline__body">
                    <div className="mock-timeline__heading-row">
                      <p className="mock-timeline__title">{event.title}</p>
                      {event.status && (
                        <Badge size="sm" tone={event.status[1]}>
                          {event.status[0]}
                        </Badge>
                      )}
                    </div>
                    <p className="mock-timeline__byline">
                      {event.by} · <time dateTime={event.datetime}>{event.date}</time>
                    </p>
                    {event.note && <p className="mock-timeline__note">{event.note}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Option>
          <Option
            title="C. Dates in a column, lines between, no markers"
            note="Questions 2, 5, and 10: built on List's rows (HMRC and MOJ). The date sits in its own column, each title is a real heading, and lines between events replace the connecting line. A link in the event's words is ink and underlined."
          >
            <ol
              role="list"
              className="mock-timeline"
              data-marker="none"
              aria-label={`Invoice INV-1042 history (C, ${theme})`}
            >
              {events.map((event) => (
                <li key={event.title} className="mock-timeline__event">
                  <time className="mock-timeline__date" dateTime={event.datetime}>
                    {event.date.replace(/, \d.*$/, "")}
                  </time>
                  <div className="mock-timeline__body">
                    <h4 className="mock-timeline__title">{event.title}</h4>
                    {event.note && <p className="mock-timeline__note">{event.note}</p>}
                    <p className="mock-timeline__byline">
                      {event.by === "Automatic reminder" ? event.by : `By ${event.by}`}
                    </p>
                    {event.link && (
                      <a className="mock-timeline__link" href="#">
                        {event.link}
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </Option>
          <Option
            title="D. Phone width, relative times, earlier events folded"
            note="Questions 7, 11, 12, and 14: relative times for recent events, with the full date beside them in ink-muted, a link inside an event, and a button that shows the 2 earlier events. Hot dog draws the line and dots in thick ink."
          >
            <div className="mock-narrow">
              <ol
                role="list"
                className="mock-timeline"
                data-marker="dot"
                aria-label={`Invoice INV-1042 history (D, ${theme})`}
              >
                {events.slice(0, 3).map((event) => (
                  <li key={event.title} className="mock-timeline__event">
                    <span className="mock-timeline__marker" aria-hidden="true" />
                    <div className="mock-timeline__body">
                      <p className="mock-timeline__title">{event.title}</p>
                      <p className="mock-timeline__date">
                        {event.relative && `${event.relative} · `}
                        <time dateTime={event.datetime}>{event.date}</time>
                      </p>
                      {event.status && (
                        <span className="mock-timeline__status">
                          <Badge size="sm" tone={event.status[1]}>
                            {event.status[0]}
                          </Badge>
                        </span>
                      )}
                      {event.link && (
                        <a className="mock-timeline__link" href="#">
                          {event.link}
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mock-timeline__more">
                <Button variant="ghost" size="sm" iconStart={<ChevronDown />}>
                  Show 2 earlier events
                </Button>
              </div>
            </div>
          </Option>
        </Options>
      )}
    </Themes>
  ),
};
