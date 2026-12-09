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
 *
 * ## Three styling options to choose between
 *
 * These are three different looks for the same component, not three components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Full scale, measure built in:** Links are ink and underlined, Prose stops at the measure (40rem), h2
 *   and h3 are heading-lg and heading-md, there's twice as much space above a heading as below it, and hot dog gives
 *   code, the quote, the table, and the rule thick ink edges. _(answers Q3, Q4, Q5, Q6, and Q12)_
 * - **Option B. One step smaller, layout sets the width:** Links keep the page's link style, Prose fills its column, h2
 *   and h3 are heading-md and heading-sm, the same gap sits between every block, and nothing changes in hot dog.
 *   _(answers Q3, Q4, Q5, Q6, and Q12)_
 * - **Option C. A small size for notes in a card:** Small text, h2 at heading-sm and h3 at bold body size, and tight
 *   spacing, for a note inside a card or a side panel. No table, which waits for Table. _(answers Q5 and Q10)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1.** What is it? A CSS class only, a React wrapper with Card's `as` (`div`, `article`, `section`), or a
 *   component that takes a Markdown string and renders it (new dependency and sanitizing)?
 * - **Q2.** Class name: `.prose` (collides with Tailwind Typography if an app also loads it), or another name?
 * - **Q3.** Links: leave them to the page's `link` style like Card content? (In Storybook, the reset makes them `ink`
 *   and not underlined, and Prose can't set `--link`.) Or `ink` and underlined like a component's own words? Either
 *   way, does Prose force the underline? _(Options A and B)_
 * - **Q4.** Width: does Prose set `max-inline-size: var(--measure)` (an exception to "components don't set their
 *   width"), leave it to the layout, or offer an opt-in? _(Options A and B)_
 * - **Q5.** Sizes: `h1`–`h4` mapped to `heading-xl` to `heading-sm` and `h5`/`h6` at body bold? Or a smaller scale for
 *   notes inside a card? One size, or a small variant for dense UI (like `prose-sm`, Atlassian Body M)? _(Options A, B,
 *   and C)_
 * - **Q6.** Rhythm: margins between siblings, or `gap` on a grid (which layout.md prefers)? rem or em? Is there more
 *   space above headings than below (as USWDS says)? _(Options A and B)_
 * - **Q7.** Code: neutral inline code and blocks (`surface-hover` and `ink`, as RichText's blocks), or RichText's pink
 *   inline code as new tokens (a hue in a component)? Syntax highlighting: none, or a library with tokens? If a
 *   highlighter's classes need colors, where do they live, given `highlighter-class`?
 * - **Q8.** Scrolling code blocks and tables: scroll inside their own box with no Tab stop, ask the renderer to add
 *   `tabindex="0"` and a name, or wrap them in elements Prose renders (which only works if Prose renders the Markdown)?
 * - **Q9.** Which elements are in? The core set; GFM extras (tables, task lists, strikethrough, footnotes); and the
 *   rest (`kbd`, `dl`, `figure`/`figcaption`, `details`/`summary`, `mark`, `sup`/`sub`, video).
 * - **Q10.** Tables: style them now, or wait for Table and share its CSS? _(Option C)_
 * - **Q11.** Mermaid: in scope or the app's job? It only reads hex colors (https://mermaid.js.org/config/theming.html,
 *   against the HSL-only rule). It renders with JavaScript. It needs a re-render on theme change. It gets an accessible
 *   name only from `accTitle`/`accDescr` (https://mermaid.js.org/config/accessibility.html).
 * - **Q12.** Hot dog: thick ink edges on code blocks, tables, the blockquote bar, and `hr` (as Separator does)? Or
 *   nothing, since prose has no box? _(Options A and B)_
 * - **Q13.** Components inside prose (from MDX, say): a `not-prose`-style escape hatch, or `:where()` selectors so any
 *   component class wins?
 * - **Q14.** Matching RichText: should the editor later use Prose's element styles (moved into `src/internal/`), so
 *   `li > p`, `s`, and `u` look the same in both views?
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
