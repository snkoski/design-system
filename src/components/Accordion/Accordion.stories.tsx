import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { expect, fn, waitFor } from "storybook/test";
import { Accordion } from "@/components/Accordion/Accordion";
import accordionCss from "@/components/Accordion/accordion.css?inline";
import { AccordionItem } from "@/components/Accordion/AccordionItem";
import disclosureCss from "@/internal/disclosure.css?inline";

/** The px value of a length token, measured in the browser. Pass a parent to see its `data-pointer`. */
function measure(token: string, parent: HTMLElement) {
  const probe = document.createElement("div");
  probe.style.height = `var(${token})`;
  parent.append(probe);
  const height = probe.getBoundingClientRect().height;
  probe.remove();
  return height;
}

/** Where a chevron points, from its transform: right, left, or down */
function pointing(icon: Element) {
  const { a, b } = new DOMMatrix(getComputedStyle(icon).transform);
  if (Math.abs(b - 1) < 0.01 && Math.abs(a) < 0.01) return "down";
  if (Math.abs(a - 1) < 0.01) return "right";
  if (Math.abs(a + 1) < 0.01) return "left";
  return `a=${a.toFixed(2)} b=${b.toFixed(2)}`;
}

const FAQ = [
  { value: "apply", title: "How do I apply?", words: "Send your resume and a short note about why the role interests you." },
  { value: "remote", title: "Is the role remote?", words: "Yes, from anywhere in North or South America, with a week together each quarter." },
  { value: "salary", title: "What's the salary?", words: "$120,000 to $140,000 a year, set before the role was posted." },
];

function Items() {
  return FAQ.map(({ value, title, words }) => (
    <AccordionItem key={value} value={value} title={title}>
      {words}
    </AccordionItem>
  ));
}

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
  title: "Components/Accordion",
  component: Accordion,
  // Padded rather than centered, which would grow an opening panel upward too: topCentered centers it side to side
  parameters: { layout: "padded" },
  decorators: [topCentered],
  args: {
    children: <Items />,
    multiple: true,
    headingLevel: 3,
    defaultValue: [],
    onValueChange: fn(),
  },
  argTypes: {
    ref: { control: false },
    children: { control: false },
    value: { control: false },
    onValueChange: { control: false },
    headingLevel: { control: "inline-radio", options: [2, 3, 4, 5, 6] },
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change `multiple` and `headingLevel` in the Controls panel, and open and close the sections. */
export const Playground: Story = {
  render: (args) => (
    <div className="w-lg max-w-full">
      <Accordion {...args} />
    </div>
  ),
};

/** All closed, and one open. Each chevron points to its title's end while closed, and down while open. */
export const States: Story = {
  render: () => (
    <div className="grid w-lg max-w-full gap-8">
      <Accordion>
        <Items />
      </Accordion>
      <Accordion defaultValue={["remote"]}>
        <Items />
      </Accordion>
    </div>
  ),
};

/** With `multiple={false}`, one section is open at a time: opening another closes it. */
export const OneAtATime: Story = {
  render: () => (
    <div className="w-lg max-w-full">
      <Accordion multiple={false} defaultValue={["apply"]}>
        <Items />
      </Accordion>
    </div>
  ),
};

/**
 * Every title is a real heading, `<h3>` by default; set `headingLevel` so no level is skipped. Its size never changes.
 * The story checks an `<h2>` and an `<h3>` have the same size and no margin of their own.
 */
export const HeadingLevels: Story = {
  render: () => (
    <div className="grid w-lg max-w-full gap-8">
      <Accordion headingLevel={2}>
        <Items />
      </Accordion>
      <Accordion headingLevel={3}>
        <Items />
      </Accordion>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const h2 = canvasElement.querySelector<HTMLElement>("h2.accordion__heading")!;
    const h3 = canvasElement.querySelector<HTMLElement>("h3.accordion__heading")!;
    await expect(h2).toBeInstanceOf(HTMLHeadingElement);
    await expect(h3).toBeInstanceOf(HTMLHeadingElement);
    for (const heading of [h2, h3]) {
      const style = getComputedStyle(heading);
      await expect([style.marginTop, style.marginBottom]).toEqual(["0px", "0px"]);
      // The heading is exactly its button: no size or line height of its own adds to it
      await expect(heading.getBoundingClientRect().height).toBeCloseTo(heading.querySelector("button")!.getBoundingClientRect().height, 1);
    }
    await expect(getComputedStyle(h2).fontSize).toBe(getComputedStyle(h3).fontSize);
  },
};

/**
 * Right to left, each chevron is mirrored to point left while closed, and still points down while open; the content
 * lines up with the title's words on the right. The story checks the chevrons and the content's side.
 */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar" className="w-lg max-w-full">
      <Accordion defaultValue={["remote"]}>
        <AccordionItem value="apply" title="كيف أتقدم للوظيفة؟">
          أرسل سيرتك الذاتية وملاحظة قصيرة.
        </AccordionItem>
        <AccordionItem value="remote" title="هل الوظيفة عن بعد؟">
          نعم، من أي مكان في الأمريكتين.
        </AccordionItem>
      </Accordion>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [closed, open] = canvasElement.querySelectorAll(".disclosure__icon");
    await waitFor(() => expect(pointing(closed!)).toBe("left"));
    await waitFor(() => expect(pointing(open!)).toBe("down"));
    const content = getComputedStyle(canvasElement.querySelectorAll(".accordion__content")[1]!);
    await expect(parseFloat(content.paddingRight)).toBeGreaterThan(parseFloat(content.paddingLeft));
  },
};

function HitAreaAccordion() {
  return (
    <div className="w-lg max-w-full p-6">
      <Accordion>
        <Items />
      </Accordion>
    </div>
  );
}

/** Each section's whole row is its button: at least `target-min` tall, 24px with a mouse and 44px on touch. */
export const HitArea: Story = {
  render: () => <HitAreaAccordion />,
};

async function checkHitAreas(canvasElement: HTMLElement, size: number) {
  const triggers = [...canvasElement.querySelectorAll<HTMLElement>(".accordion__trigger")];
  await expect(triggers.length).toBe(3);
  const width = canvasElement.querySelector(".accordion")!.getBoundingClientRect().width;
  for (const trigger of triggers) {
    const box = trigger.getBoundingClientRect();
    await expect(box.height).toBeGreaterThanOrEqual(size - 0.5);
    await expect(box.width).toBeCloseTo(width, 0);
    for (const part of [trigger.querySelector(".disclosure__icon")!, trigger.querySelector(".disclosure__label")!]) {
      const { left, top, width: partWidth, height } = part.getBoundingClientRect();
      await expect(trigger.contains(document.elementFromPoint(left + partWidth / 2, top + height / 2))).toBe(true);
    }
    // The row's far end, past the words, is part of the button too
    await expect(trigger.contains(document.elementFromPoint(box.right - 4, box.top + box.height / 2))).toBe(true);
  }
}

/**
 * HitArea's checks, with a mouse and on touch: each row is at least target-min tall and the accordion's full width,
 * and a press on its chevron, its words, or the empty end of the row reaches its button.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): it switches the page to touch sizes while it
 * checks, which moves things. `pnpm test` still runs it.
 */
export const HitAreaTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <HitAreaAccordion />,
  play: async ({ canvasElement }) => {
    const mouse = measure("--target-min", canvasElement);
    await expect(mouse).toBeGreaterThanOrEqual(24);
    await checkHitAreas(canvasElement, mouse);
    canvasElement.dataset.pointer = "coarse";
    try {
      const touch = measure("--target-min", canvasElement);
      await expect(touch).toBeGreaterThanOrEqual(44);
      await checkHitAreas(canvasElement, touch);
    } finally {
      delete canvasElement.dataset.pointer;
    }
  },
};

/**
 * An accordion in a shadow root with only its own CSS and the shared disclosure.css, which no reset reaches: its
 * headings have no browser margin, size, or weight of their own, its buttons no browser border or fill, and a closed
 * panel takes no room, whether it's hidden until found or, as in server HTML, plainly hidden.
 */
export const WithoutCssReset: Story = {
  render: () => <ShadowAccordion />,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector("[data-shadow-host]");
    await waitFor(() => expect(host?.shadowRoot?.querySelector("button")).toBeInstanceOf(HTMLButtonElement));
    const root = host!.shadowRoot!;
    const heading = getComputedStyle(root.querySelector("h3")!);
    await expect([heading.marginTop, heading.marginBottom]).toEqual(["0px", "0px"]);
    const button = getComputedStyle(root.querySelector("button")!);
    await expect(heading.fontSize).toBe(button.fontSize);
    await expect(button.fontWeight).toBe("600");
    await expect(button.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect(button.borderTopWidth).toBe(`${measure("--border-thin", canvasElement)}px`);
    const panels = [...root.querySelectorAll<HTMLElement>(".accordion__panel")];
    await expect(panels).toHaveLength(2);
    for (const panel of panels) {
      await expect(panel).toHaveAttribute("hidden");
      await expect(panel.getBoundingClientRect().height).toBe(0);
      // The browser's own rule for [hidden] decides: a display set here would show closed content in a browser that
      // doesn't know hidden="until-found"
      await expect(getComputedStyle(panel).display).not.toBe("flow-root");
    }
  },
};

function ShadowAccordion() {
  const host = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  // A layout effect, so the shadow root and its content are there before the play function starts
  useLayoutEffect(() => {
    const element = host.current;
    if (element) setRoot(element.shadowRoot ?? element.attachShadow({ mode: "open" }));
  }, []);
  return (
    <div ref={host} data-shadow-host="">
      {root &&
        createPortal(
          <>
            <style>{disclosureCss}</style>
            <style>{accordionCss}</style>
            <Accordion>
              <AccordionItem title="How do I apply?">Send your resume and a short note.</AccordionItem>
            </Accordion>
            {/* As in server HTML, before Base UI sets hidden="until-found" */}
            <div className="disclosure__panel accordion__panel" hidden>
              <div className="accordion__content">Send your resume and a short note.</div>
            </div>
          </>,
          root,
        )}
    </div>
  );
}

/** Open and close sections to see each panel's height grow and shrink. Closing is quicker than opening. */
export const Motion: Story = {
  render: () => (
    <div className="w-lg max-w-full">
      <Accordion>
        <Items />
      </Accordion>
    </div>
  ),
};

/**
 * Motion's check: an accordion's panels carry the shared motion, so a section's height is what moves, part way open
 * during the transition and fully open once it ends.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): it opens a section, which moves the page.
 * `pnpm test` still runs it.
 */
export const MotionTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="w-lg max-w-full" data-motion="full">
      <Accordion>
        <Items />
      </Accordion>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const panel = canvasElement.querySelectorAll<HTMLElement>(".accordion__panel")[1]!;
    await userEvent.click(canvas.getByRole("button", { name: "Is the role remote?" }));
    // Read while it opens: Base UI holds its own transition off for a moment while the panel mounts
    await expect(getComputedStyle(panel).transitionProperty).toBe("height");
    const heights: number[] = [];
    for (let frame = 0; frame < 30; frame++) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      heights.push(panel.getBoundingClientRect().height);
    }
    const open = panel.scrollHeight;
    await expect(heights.some((height) => height > 1 && height < open - 1), `heights: ${heights.map(Math.round).join(" ")}`).toBe(true);
    await waitFor(() => expect(panel.getBoundingClientRect().height).toBeCloseTo(open, 0));
  },
};

/** Sections closed and one open, in all three themes at once. Chromatic snapshots this one. */
export const AllThemes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid">
      {(["light", "dark", "hotdog"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="grid gap-4 p-8" style={{ background: "var(--bg)", color: "var(--ink)" }}>
          <h2 className="text-label">{theme === "hotdog" ? "Hot dog" : theme}</h2>
          <div className="w-lg max-w-full">
            <Accordion defaultValue={["remote"]}>
              <Items />
            </Accordion>
          </div>
        </section>
      ))}
    </div>
  ),
};
