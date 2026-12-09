import type { Meta, StoryObj } from "@storybook/react-vite";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/mocks.css";
import "@/experiments/Mocks/prose.css";

const meta = {
  title: "Mocks/Prose",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A help note, as a Markdown renderer would emit it. Its headings are an h4 and an h5 here only so the page's heading
 * order holds under each option's h3; they're drawn as a note's h2 and h3 would be.
 */
function Article({ table = true }: { table?: boolean }) {
  return (
    <>
      <p data-lead="">
        Invoices go out on the first working day of each month. This note covers who sends them, what goes on them, and
        what to do when a client pays late.
      </p>
      <h4>Before you send an invoice</h4>
      <p>
        Check the hours logged against the project, then confirm the rate with the project owner. Read the{" "}
        <a href="#">billing policy</a> first if the client is new.
      </p>
      <ul>
        <li>Add the purchase order number, if the client gave one.</li>
        <li>Attach the timesheet as a PDF.</li>
        <li>Copy the project owner, the client, and finance.</li>
      </ul>
      <h5>Numbering</h5>
      <p>
        Each invoice number is the year, then a running count, such as <code>2026-041</code>. Never reuse a number, even
        for a cancelled invoice.
      </p>
      <pre>
        <code>{`Invoice 2026-041
Website redesign, November
32 hours × $95.00 = $3,040.00`}</code>
      </pre>
      <blockquote>
        <p>A clear invoice gets paid faster than a friendly reminder.</p>
      </blockquote>
      {table && (
        <table>
          <thead>
            <tr>
              <th scope="col">Status</th>
              <th scope="col">What it means</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Draft</td>
              <td>Only the team can see it.</td>
            </tr>
            <tr>
              <td>Sent</td>
              <td>The client has it and the clock has started.</td>
            </tr>
            <tr>
              <td>Overdue</td>
              <td>It&rsquo;s more than 30 days old and unpaid.</td>
            </tr>
          </tbody>
        </table>
      )}
      <h5>When a client pays late</h5>
      <ol>
        <li>Send a reminder after 7 days.</li>
        <li>Call the client after 14 days.</li>
        <li>Tell finance after 30 days.</li>
      </ol>
      <hr />
      <p data-small="">Last updated by Ana Ruiz on December 2, 2026.</p>
    </>
  );
}

/**
 * Draft looks for Prose (Linear SHA-16), side by side in every theme. Each option is a wrapper class around a help
 * note, as a Markdown renderer would emit it. The page's h1 belongs to PageHeader, so only h2 and h3 are shown.
 * Nothing here is decided.
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <div className="mock-wide">
      <Themes>
        {() => (
          <Options>
            <Option
              title="A. Full scale, measure built in"
              note="Questions 3, 4, 5, 6, and 12: links are ink and underlined, Prose stops at the measure (40rem), h2 and h3 are heading-lg and heading-md, there's twice as much space above a heading as below it, and hot dog gives code, the quote, the table, and the rule thick ink edges."
            >
              <div className="mock-prose" data-look="a">
                <Article />
              </div>
            </Option>
            <Option
              title="B. One step smaller, layout sets the width"
              note="Questions 3, 4, 5, 6, and 12: links keep the page's link style, Prose fills its column, h2 and h3 are heading-md and heading-sm, the same gap sits between every block, and nothing changes in hot dog."
            >
              <div className="mock-prose" data-look="b">
                <Article />
              </div>
            </Option>
            <Option
              title="C. A small size for notes in a card"
              note="Question 5: small text, h2 at heading-sm and h3 at bold body size, and tight spacing, for a note inside a card or a side panel. Question 10: no table, which waits for Table."
            >
              <div className="mock-prose-card">
                <div className="mock-prose" data-look="c">
                  <Article table={false} />
                </div>
              </div>
            </Option>
          </Options>
        )}
      </Themes>
    </div>
  ),
};
