import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Accordion } from "@/components/Accordion/Accordion";
import { AccordionItem } from "@/components/Accordion/AccordionItem";

/** An AccordionItem only works inside an Accordion, so stories render one around it, unless they bring their own. */
const inAccordion: Decorator = (Story, { parameters }) =>
  parameters.ownAccordion ? (
    <Story />
  ) : (
    <div className="w-lg max-w-full">
      <Accordion>
        <Story />
      </Accordion>
    </div>
  );

const REMOTE = "Yes, from anywhere in North or South America, with a week together each quarter.";

/**
 * Centers the story side to side but keeps it at the top of the canvas, so opening a panel grows the page downward and
 * the buttons stay put. AllThemes fills the screen, so it's left as it is.
 */
const topCentered: Decorator = (Story, { parameters }) =>
  parameters.layout === "fullscreen" ? (
    <Story />
  ) : (
    <div className="flex justify-center pt-8">
      <Story />
    </div>
  );

const meta = {
  title: "Components/Accordion item",
  component: AccordionItem,
  // Padded rather than centered, which would grow an opening panel upward too: topCentered centers it side to side
  parameters: { layout: "padded" },
  decorators: [inAccordion, topCentered],
  args: {
    title: "Is the role remote?",
    children: REMOTE,
  },
  argTypes: {
    ref: { control: false },
    children: { control: "text" },
  },
} satisfies Meta<typeof AccordionItem>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change its title and content in the Controls panel. It sits in an Accordion, which holds whether it's open. */
export const Playground: Story = {};

/** Closed and open. The chevron points to the title's end while closed, and down while open. */
export const States: Story = {
  parameters: { ownAccordion: true },
  render: () => (
    <div className="w-lg max-w-full">
      <Accordion defaultValue={["open"]}>
        <AccordionItem value="closed" title="How do I apply?">
          Send your resume and a short note about why the role interests you.
        </AccordionItem>
        <AccordionItem value="open" title="Is the role remote?">
          {REMOTE}
        </AccordionItem>
      </Accordion>
    </div>
  ),
};

/**
 * A title too long for its row wraps inside the button, with the chevron on its first line. The story checks every
 * line of the words sits inside the button, and the chevron is centered on the first line.
 */
export const Wrapping: Story = {
  parameters: { ownAccordion: true },
  render: () => (
    <div className="w-64">
      <Accordion>
        <AccordionItem title="Can I work from another country for part of the year?">
          Yes, for up to eight weeks, with your manager's agreement.
        </AccordionItem>
      </Accordion>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector<HTMLElement>(".accordion__trigger")!;
    const box = trigger.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(trigger.querySelector(".disclosure__label")!);
    const lines = [...range.getClientRects()];
    await expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) {
      await expect(line.left).toBeGreaterThanOrEqual(box.left);
      await expect(line.right).toBeLessThanOrEqual(box.right + 0.5);
      await expect(line.bottom).toBeLessThanOrEqual(box.bottom);
    }
    const icon = trigger.querySelector(".disclosure__icon")!.getBoundingClientRect();
    const first = lines[0]!;
    await expect(Math.abs(icon.top + icon.height / 2 - (first.top + first.height / 2))).toBeLessThanOrEqual(1);
  },
};

/** Closed and open, and a long title, in all three themes at once. Chromatic snapshots this one. */
export const AllThemes: Story = {
  parameters: { layout: "fullscreen", ownAccordion: true },
  render: () => (
    <div className="grid">
      {(["light", "dark", "hotdog"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="grid gap-4 p-8" style={{ background: "var(--bg)", color: "var(--ink)" }}>
          <h2 className="text-label">{theme === "hotdog" ? "Hot dog" : theme}</h2>
          <div className="w-80">
            <Accordion defaultValue={["open"]}>
              <AccordionItem value="closed" title="How do I apply?">
                Send your resume and a short note about why the role interests you.
              </AccordionItem>
              <AccordionItem value="open" title="Is the role remote?">
                {REMOTE}
              </AccordionItem>
              <AccordionItem value="long" title="Can I work from another country for part of the year?">
                Yes, for up to eight weeks, with your manager's agreement.
              </AccordionItem>
            </Accordion>
          </div>
        </section>
      ))}
    </div>
  ),
};
