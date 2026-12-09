import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { expect, fn, waitFor } from "storybook/test";
import { Collapsible } from "@/components/Collapsible/Collapsible";
import collapsibleCss from "@/components/Collapsible/collapsible.css?inline";
import { Badge } from "@/components/Badge";
import { Input } from "@/components/Input";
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

/** Where the chevron points, from its transform: right, left, or down */
function pointing(icon: Element) {
  const { a, b } = new DOMMatrix(getComputedStyle(icon).transform);
  if (Math.abs(b - 1) < 0.01 && Math.abs(a) < 0.01) return "down";
  if (Math.abs(a - 1) < 0.01) return "right";
  if (Math.abs(a + 1) < 0.01) return "left";
  return `a=${a.toFixed(2)} b=${b.toFixed(2)}`;
}

const SALARY = "The range is $120,000 to $140,000 a year, set by the hiring team before the role was posted.";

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
  title: "Components/Collapsible",
  component: Collapsible,
  // Padded rather than centered, which would grow an opening panel upward too: topCentered centers it side to side
  parameters: { layout: "padded" },
  decorators: [topCentered],
  args: {
    label: "Show salary details",
    children: SALARY,
    defaultOpen: false,
    onOpenChange: fn(),
  },
  argTypes: {
    ref: { control: false },
    children: { control: "text" },
    open: { control: false },
    onOpenChange: { control: false },
  },
} satisfies Meta<typeof Collapsible>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change its words in the Controls panel. Press the button to open and close it. */
export const Playground: Story = {
  render: (args) => (
    <div className="w-md max-w-full">
      {/* Keyed on defaultOpen, so changing it in Controls starts a new one */}
      <Collapsible key={String(args.defaultOpen)} {...args} />
    </div>
  ),
};

/** Closed and open. The chevron points to the words' end while closed, and down while open. */
export const States: Story = {
  render: () => (
    <div className="grid w-md max-w-full gap-6">
      <Collapsible label="Show salary details">{SALARY}</Collapsible>
      <Collapsible label="Show salary details" defaultOpen>
        {SALARY}
      </Collapsible>
    </div>
  ),
};

/**
 * A label too long for its container wraps inside the button, with the chevron on its first line. The story checks
 * every line of the words sits inside the button, and the chevron is centered on the first line.
 */
export const Wrapping: Story = {
  render: () => (
    <div className="w-56">
      <Collapsible label="Show how we work out the salary range for this role">{SALARY}</Collapsible>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector<HTMLElement>(".collapsible__trigger")!;
    const box = trigger.getBoundingClientRect();
    await expect(box.right).toBeLessThanOrEqual(canvasElement.querySelector(".w-56")!.getBoundingClientRect().right + 0.5);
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

function PhoneForm() {
  return (
    <form className="grid w-sm max-w-full gap-2" onSubmit={(event) => event.preventDefault()}>
      <Input label="Phone number (optional)" type="tel" autoComplete="tel" />
      <Collapsible label="See why we ask for this">
        We only call if an interviewer is running late. We never share your number. <a href="#privacy">Read our privacy notice</a>
      </Collapsible>
    </form>
  );
}

/**
 * Under a field, explaining why the form asks for it: short, optional help that would crowd the form if always shown.
 * Its content holds a link, which Tab reaches only while it's open.
 */
export const InAForm: Story = {
  render: () => <PhoneForm />,
};

/**
 * InAForm's checks: Tab skips the link in the closed content and reaches it once it's open, and the link's focus ring
 * isn't cut off by the panel, which clips while it moves.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): it opens the content, which moves the page.
 * `pnpm test` still runs it.
 */
export const InAFormTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <PhoneForm />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "See why we ask for this" });
    const link = canvasElement.querySelector<HTMLAnchorElement>('a[href="#privacy"]')!;
    await expect(link).toBeInstanceOf(HTMLAnchorElement);
    // Closed: Tab goes from the button past the hidden link
    trigger.focus();
    await userEvent.tab();
    await expect(link).not.toHaveFocus();
    // Open: Tab reaches it, with its whole focus ring inside what the panel shows
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const panel = canvasElement.querySelector<HTMLElement>(".collapsible__panel")!;
    await waitFor(() => expect(panel.getBoundingClientRect().height).toBeCloseTo(panel.scrollHeight, 0));
    await userEvent.tab();
    await expect(link).toHaveFocus();
    const style = getComputedStyle(link);
    const ring = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
    await expect(ring).toBeGreaterThan(0);
    const clipMargin = parseFloat(getComputedStyle(panel).overflowClipMargin) || 0;
    const shown = panel.getBoundingClientRect();
    for (const box of link.getClientRects()) {
      await expect(box.left - ring).toBeGreaterThanOrEqual(shown.left - clipMargin - 0.5);
      await expect(box.right + ring).toBeLessThanOrEqual(shown.right + clipMargin + 0.5);
      await expect(box.bottom + ring).toBeLessThanOrEqual(shown.bottom + clipMargin + 0.5);
    }
  },
};

/**
 * Right to left, the chevron is mirrored to point left while closed, and still points down while open; the content's
 * line is on its right. The story checks both chevrons and the line's side.
 */
export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar" className="grid w-md max-w-full gap-6">
      <Collapsible label="عرض تفاصيل الراتب">يحدد فريق التوظيف نطاق الراتب قبل نشر الوظيفة.</Collapsible>
      <Collapsible label="عرض تفاصيل الراتب" defaultOpen>
        يحدد فريق التوظيف نطاق الراتب قبل نشر الوظيفة.
      </Collapsible>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [closed, open] = canvasElement.querySelectorAll(".disclosure__icon");
    await waitFor(() => expect(pointing(closed!)).toBe("left"));
    await waitFor(() => expect(pointing(open!)).toBe("down"));
    const content = getComputedStyle(canvasElement.querySelectorAll(".collapsible__content")[1]!);
    await expect(parseFloat(content.borderRightWidth)).toBeGreaterThan(0);
    await expect(parseFloat(content.borderLeftWidth)).toBe(0);
  },
};

function HitAreaCollapsibles() {
  return (
    <div className="grid w-md max-w-full gap-2 p-6">
      <Collapsible label="Show salary details">{SALARY}</Collapsible>
      <Collapsible label="See why we ask for this">We only call if an interviewer is running late.</Collapsible>
    </div>
  );
}

/** The button is its own hit area: at least `target-min` tall and wide, 24px with a mouse and 44px on touch. */
export const HitArea: Story = {
  render: () => <HitAreaCollapsibles />,
};

async function checkHitAreas(canvasElement: HTMLElement, size: number) {
  const triggers = [...canvasElement.querySelectorAll<HTMLElement>(".collapsible__trigger")];
  await expect(triggers.length).toBe(2);
  for (const trigger of triggers) {
    const box = trigger.getBoundingClientRect();
    await expect(box.height).toBeGreaterThanOrEqual(size - 0.5);
    // Closed, the whole component is exactly its button: nothing adds space under it
    await expect(trigger.closest(".collapsible")!.getBoundingClientRect().height).toBeCloseTo(box.height, 1);
    await expect(box.width).toBeGreaterThanOrEqual(size);
    for (const part of [trigger.querySelector(".disclosure__icon")!, trigger.querySelector(".disclosure__label")!]) {
      const { left, top, width, height } = part.getBoundingClientRect();
      await expect(trigger.contains(document.elementFromPoint(left + width / 2, top + height / 2))).toBe(true);
    }
  }
}

/**
 * HitArea's checks, with a mouse and on touch: each button is at least target-min tall and wide, and a press on its
 * chevron or its words reaches it.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): it switches the page to touch sizes while it
 * checks, which moves things. `pnpm test` still runs it.
 */
export const HitAreaTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <HitAreaCollapsibles />,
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
 * A Collapsible in a shadow root with only its own CSS and the shared disclosure.css, which no reset reaches: the
 * button has no browser border, fill, or padding of its own, and a closed panel takes no room, whether it's hidden
 * until found or, as in server HTML, plainly hidden.
 */
export const WithoutCssReset: Story = {
  render: () => <ShadowCollapsible />,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector("[data-shadow-host]");
    await waitFor(() => expect(host?.shadowRoot?.querySelector("button")).toBeInstanceOf(HTMLButtonElement));
    const root = host!.shadowRoot!;
    const style = getComputedStyle(root.querySelector("button")!);
    await expect(style.borderTopWidth).toBe(`${measure("--border-thin", canvasElement)}px`);
    await expect(style.borderTopStyle).toBe("solid");
    await expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect(style.textAlign).toBe("start");
    await expect(style.fontWeight).toBe("600");
    await expect([style.marginTop, style.marginLeft]).toEqual(["0px", "0px"]);
    const space = (token: string) => measure(token, canvasElement);
    await expect(parseFloat(style.paddingLeft)).toBeCloseTo(space("--space-2") - space("--border-thin"), 1);
    await expect(parseFloat(style.paddingTop)).toBeCloseTo(space("--space-1") - space("--border-thin"), 1);
    const font = document.createElement("span");
    font.style.fontFamily = "var(--font-sans)";
    canvasElement.append(font);
    await expect(style.fontFamily).toBe(getComputedStyle(font).fontFamily);
    font.remove();
    const panels = [...root.querySelectorAll<HTMLElement>(".collapsible__panel")];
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

function ShadowCollapsible() {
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
            <style>{collapsibleCss}</style>
            <Collapsible label="Show salary details">{SALARY}</Collapsible>
            {/* As in server HTML, before Base UI sets hidden="until-found" */}
            <div className="disclosure__panel collapsible__panel" hidden>
              <div className="collapsible__content">{SALARY}</div>
            </div>
          </>,
          root,
        )}
    </div>
  );
}

/**
 * Open and close it to see the panel's height grow and shrink. Closing is quicker than opening. Under reduced motion
 * both are quicker still, and the chevron still turns.
 */
export const Motion: Story = {
  render: () => (
    <div className="w-md max-w-full">
      <Collapsible label="Show salary details">{SALARY}</Collapsible>
    </div>
  ),
};

/**
 * Motion's checks: with full motion, the panel's height is what moves, part way open two frames after the press and
 * fully open once it ends; under reduced motion, it moves over the shorter reduced duration.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): it opens a panel, which moves the page.
 * `pnpm test` still runs it.
 */
export const MotionTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div className="grid w-md max-w-full gap-6">
      <div data-motion="full">
        <Collapsible label="Show salary details">{SALARY}</Collapsible>
      </div>
      <div data-motion="reduced">
        <Collapsible label="Show salary details, reduced">{SALARY}</Collapsible>
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const [full, reduced] = canvasElement.querySelectorAll<HTMLElement>("[data-motion]");
    const panelIn = (wrapper: HTMLElement) => wrapper.querySelector<HTMLElement>(".collapsible__panel")!;
    await expect(getComputedStyle(panelIn(full!)).transitionProperty).toBe("height");

    // Every frame's height while it opens: some must be part way, between closed and fully open
    await userEvent.click(canvas.getByRole("button", { name: "Show salary details" }));
    const panel = panelIn(full!);
    const heights: number[] = [];
    for (let frame = 0; frame < 30; frame++) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      heights.push(panel.getBoundingClientRect().height);
    }
    const open = panel.scrollHeight;
    await expect(heights.some((height) => height > 1 && height < open - 1), `heights: ${heights.map(Math.round).join(" ")}`).toBe(true);
    await waitFor(() => expect(panel.getBoundingClientRect().height).toBeCloseTo(open, 0));

    // Closing is an exit: quicker, with --ease-in, while Base UI marks it data-ending-style
    const timing = document.createElement("div");
    timing.style.transitionDuration = "var(--duration-fast)";
    timing.style.transitionTimingFunction = "var(--ease-in)";
    full!.append(timing);
    const exit = getComputedStyle(timing);
    const [fast, easeIn] = [exit.transitionDuration, exit.transitionTimingFunction];
    timing.remove();
    await userEvent.click(canvas.getByRole("button", { name: "Show salary details" }));
    await waitFor(() => expect(panel).toHaveAttribute("data-ending-style"));
    await expect(getComputedStyle(panel).transitionDuration).toBe(fast);
    await expect(getComputedStyle(panel).transitionTimingFunction).toBe(easeIn);

    // Under reduced motion it still moves, over the reduced --duration-base
    const probe = document.createElement("div");
    probe.style.transitionDuration = "var(--duration-base)";
    reduced!.append(probe);
    const reducedDuration = getComputedStyle(probe).transitionDuration;
    probe.remove();
    await expect(getComputedStyle(panelIn(reduced!)).transitionDuration).toBe(reducedDuration);
    await expect(parseFloat(reducedDuration)).toBeGreaterThan(0);
  },
};

/** Closed, open, a long label, and a label with a Badge that wraps, in all three themes at once. Chromatic snapshots this one. */
export const AllThemes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid">
      {(["light", "dark", "hotdog"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="grid gap-4 p-8" style={{ background: "var(--bg)", color: "var(--ink)" }}>
          <h2 className="text-label">{theme === "hotdog" ? "Hot dog" : theme}</h2>
          <div className="grid w-md max-w-full gap-4">
            <Collapsible label="Show salary details">{SALARY}</Collapsible>
            <Collapsible label="Show salary details" defaultOpen>
              {SALARY}
            </Collapsible>
            <div className="w-56">
              <Collapsible label="Show how we work out the salary range for this role">{SALARY}</Collapsible>
            </div>
            <div className="w-56">
              <Collapsible
                label={
                  <>
                    Show the interview steps <Badge size="sm">3 steps</Badge>
                  </>
                }
              >
                A phone call, a work sample, and a meeting with the team.
              </Collapsible>
            </div>
          </div>
        </section>
      ))}
    </div>
  ),
};
