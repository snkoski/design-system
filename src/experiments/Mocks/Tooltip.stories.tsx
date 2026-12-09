import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, Pencil } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/tooltip.css";

const meta = {
  title: "Mocks/Tooltip",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A tooltip drawn open, in the page flow next to its trigger. It isn't a real popup: no portal, hover, or delay, and no
 * role, since a static copy can't be linked to its trigger. The trigger keeps its own aria-label.
 */
function MockTooltip({
  look,
  side,
  arrow = false,
  children,
}: {
  look: "inverse" | "card";
  side: "top" | "bottom";
  arrow?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="mock-tooltip" data-look={look} data-side={side} data-arrow={arrow || undefined}>
      {arrow && <span className="mock-tooltip__arrow" aria-hidden="true" />}
      {children}
    </div>
  );
}

/**
 * Draft looks for Tooltip (Linear SHA-18), side by side in every theme. The trigger is a real icon-only Button whose
 * aria-label matches the tooltip's words, as Base UI asks. In hot dog each tip gets the thick ink edge and hard shadow.
 *
 * ## Four styling options to choose between
 *
 * These are four different looks for the same component, not four components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. Inverse chip above, no arrow:** The action fill with on-action words, small type, radius-sm, and Base
 *   UI's default side, top. _(answers Q7 and Q8)_
 * - **Option B. Inverse chip below, with an arrow:** The same chip under the trigger, Atlassian's default side, with an
 *   arrow pointing up at it. _(answers Q7 and Q8)_
 * - **Option C. Surface card, with a shortcut:** DatePicker's popup look (surface, hairline edge, shadow-md) in body
 *   type, with a slot for the keyboard shortcut. _(answers Q7 and Q10)_
 * - **Option D. On a relative date:** Plain text as the trigger, marked by a dotted underline, showing the full date
 *   voice.md asks for. It would need a tab stop. _(answers Q3)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1. API shape:** one `Tooltip` wrapping a single trigger child with a `content` prop (shadcn-like), parts like
 *   Tabs (`Tooltip`, `TooltipTrigger`, `TooltipContent`), or a `tooltip` prop on Button and ButtonLink?
 * - **Q2. How it relates to the trigger's name:** a visual copy only, with the trigger keeping its required
 *   `aria-label` (Base UI and Polaris); the tooltip's text as the name through `aria-labelledby` (Primer `label`, which
 *   would change Button's `IconOnly` type); or as a description through `aria-describedby` (APG, Atlassian, and Fluent,
 *   which needs the text kept in the page while closed)?
 * - **Q3. What may trigger it:** only Button, any focusable control, links (blocked today by CLAUDE.md's `render` rule,
 *   unless the rule changes or the link is wrapped), or plain text like voice.md's relative dates (needs `tabIndex=0`,
 *   which Primer and Atlassian forbid)? _(Option D)_
 * - **Q4. Disabled triggers:** forbid them (Atlassian), wrap them so hover works but the keyboard can't reach them
 *   (shadcn), or point people to a focusable state like Button's `loading`?
 * - **Q5. Touch:** accept Base UI's "no tooltips on touch" and correct `platforms.md`'s "long-press" line, or build
 *   long-press, which Base UI says conflicts with the browser's context menu?
 * - **Q6. Delay and grouping:** Base UI's 600ms or shorter? Export a `TooltipProvider` for grouped toolbars, or have
 *   each Tooltip create its own?
 * - **Q7. Look:** an inverse chip (`action` fill with `on-action` text, a pair already in `contrast.json`), or a
 *   `surface` card like DatePicker's popup? With or without an arrow? Which type size (`small` or `body`)? What max
 *   width? _(Options A, B, and C)_
 * - **Q8. Placement:** Base UI's default `top` or Atlassian's `bottom`? Expose a `side` prop? _(Options A and B)_
 * - **Q9. Motion:** a fade only, a slide by `--motion-distance`, or a pop from `--motion-scale`? Skip it for
 *   `data-instant` (focus and grouped opens)?
 * - **Q10. Content:** a plain string only, or `ReactNode` with interactive content barred by type? A keyboard shortcut
 *   slot (Atlassian, Primer)? _(Option C)_
 * - **Q11. `closeOnClick`:** keep Base UI's close-on-press, or keep the tooltip open after a click?
 * - **Q12. Controlled use:** expose `open`, `defaultOpen`, and `onOpenChange`, or keep it uncontrolled only?
 * - **Q13. Stacking:** add a `z-index` token now, or leave it to the revisit entry?
 * - **Q14. Hot dog:** a thick ink edge and hard shadow, like DatePicker's popup?
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <Themes>
      {() => (
        <Options>
          <Option
            title="A. Inverse chip above, no arrow"
            note="Questions 7 and 8: the action fill with on-action words, small type, radius-sm, and Base UI's default side, top."
          >
            <div className="mock-tooltip-stage" data-side="top">
              <MockTooltip look="inverse" side="top">
                Rename project
              </MockTooltip>
              <Button variant="secondary" iconOnly aria-label="Rename project">
                <Pencil />
              </Button>
            </div>
          </Option>
          <Option
            title="B. Inverse chip below, with an arrow"
            note="Questions 7 and 8: the same chip under the trigger, Atlassian's default side, with an arrow pointing up at it."
          >
            <div className="mock-tooltip-stage" data-side="bottom">
              <Button variant="secondary" iconOnly aria-label="Rename project">
                <Pencil />
              </Button>
              <MockTooltip look="inverse" side="bottom" arrow>
                Rename project
              </MockTooltip>
            </div>
          </Option>
          <Option
            title="C. Surface card, with a shortcut"
            note="Questions 7 and 10: DatePicker's popup look (surface, hairline edge, shadow-md) in body type, with a slot for the keyboard shortcut."
          >
            <div className="mock-tooltip-stage" data-side="top">
              <MockTooltip look="card" side="top">
                <span>Duplicate project</span>
                <kbd className="mock-tooltip__shortcut">Ctrl D</kbd>
              </MockTooltip>
              <Button variant="secondary" iconOnly aria-label="Duplicate project">
                <Copy />
              </Button>
            </div>
          </Option>
          <Option
            title="D. On a relative date"
            note="Question 3: plain text as the trigger, marked by a dotted underline, showing the full date voice.md asks for. It would need a tab stop."
          >
            <div className="mock-tooltip-stage" data-side="top">
              <MockTooltip look="inverse" side="top" arrow>
                December 7, 2026, 3:40 PM
              </MockTooltip>
              <p className="mock-tooltip-stage__text">
                Edited <span className="mock-tooltip__date">2 days ago</span> by Priya
              </p>
            </div>
          </Option>
        </Options>
      )}
    </Themes>
  ),
};
