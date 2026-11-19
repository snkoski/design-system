import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import { Button } from "@/components/Button";
import { Chip } from "@/components/ChipGroup/Chip";
import { ChipGroup } from "@/components/ChipGroup/ChipGroup";

const skills = (
  <>
    <Chip value="accessibility">Accessibility</Chip>
    <Chip value="css">CSS</Chip>
    <Chip value="design-systems">Design systems</Chip>
    <Chip value="figma">Figma</Chip>
    <Chip value="react">React</Chip>
    <Chip value="research">Research</Chip>
    <Chip value="typescript">TypeScript</Chip>
    <Chip value="writing">Writing</Chip>
  </>
);

/** The px value of a length token, measured in the browser. Pass a parent to see its `data-pointer`. */
function measure(token: string, parent: HTMLElement) {
  const probe = document.createElement("div");
  probe.style.height = `var(${token})`;
  parent.append(probe);
  const height = probe.getBoundingClientRect().height;
  probe.remove();
  return height;
}

/** Whether a point is inside an element's padding box, with its corners rounded to the inner radius */
function insideRoundedEdge(element: HTMLElement, x: number, y: number) {
  const style = getComputedStyle(element);
  const edge = parseFloat(style.borderTopWidth);
  const box = element.getBoundingClientRect();
  const [left, top, right, bottom] = [box.left + edge, box.top + edge, box.right - edge, box.bottom - edge];
  const radius = Math.min(parseFloat(style.borderTopLeftRadius), (box.bottom - box.top) / 2) - edge;
  const slack = 0.5; // sub-pixel rounding
  if (x < left - slack || x > right + slack || y < top - slack || y > bottom + slack) return false;
  const cx = x < left + radius ? left + radius : x > right - radius ? right - radius : x;
  const cy = y < top + radius ? top + radius : y > bottom - radius ? bottom - radius : y;
  return Math.hypot(x - cx, y - cy) <= radius + slack;
}

const meta = {
  title: "Components/Chip group",
  component: ChipGroup,
  args: {
    label: "Skills",
    name: "skills",
    defaultValue: ["css", "react"],
    disabled: false,
    readOnly: false,
    invalid: false,
    onValueChange: fn(),
    children: skills,
  },
  argTypes: {
    value: { control: false },
    children: { control: false },
    ref: { control: false },
    description: { control: "text" },
    error: { control: "text" },
  },
} satisfies Meta<typeof ChipGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change any prop in the Controls panel. */
export const Playground: Story = {};

/** Nothing chosen, some chosen, and every state of the group side by side. */
export const States: Story = {
  render: (args) => (
    <div className="grid gap-6 sm:grid-cols-2">
      <ChipGroup {...args} label="Nothing chosen" defaultValue={[]} />
      <ChipGroup {...args} label="Some chosen" defaultValue={["css", "figma", "writing"]} />
      <ChipGroup {...args} label="Invalid (required)" invalid error="Choose at least one skill." defaultValue={[]} />
      <ChipGroup {...args} label="Disabled" disabled />
      <ChipGroup {...args} label="Read only" readOnly />
      <ChipGroup {...args} label="One chip disabled" defaultValue={["css"]}>
        <Chip value="css">CSS</Chip>
        <Chip value="react" disabled>
          React (not offered yet)
        </Chip>
        <Chip value="typescript">TypeScript</Chip>
      </ChipGroup>
    </div>
  ),
};

/** The description sits between the label and the chips, so it's read before choosing. Every chip is linked to it. */
export const WithDescription: Story = {
  args: { description: "Pick any you use at work. Your profile shows them." },
};

/**
 * There's no `required` prop. Say "(required)" in the label, check the value yourself, and pair `invalid` with
 * `error`: every chip gets a danger edge, and the message has words and an icon.
 */
export const Invalid: Story = {
  args: {
    label: "Skills (required)",
    defaultValue: [],
    invalid: true,
    error: "Choose at least one skill.",
  },
};

/** A disabled group can't be focused or changed, and isn't submitted. Chosen chips stay chosen. Its label stays at full strength. */
export const Disabled: Story = {
  args: { disabled: true, description: "Editing opens in May." },
};

/** Read-only keeps every chip in the tab order, so the choices can still be read, but blocks changes. */
export const ReadOnly: Story = {
  args: { readOnly: true, description: "Taken from your last review." },
};

/** With no visible label, an `aria-label` names the group. */
export const WithoutVisibleLabel: Story = {
  args: { label: undefined, "aria-label": "Skills" },
};

/** Controlled with state: the group reports the whole list of chosen values each time. */
export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<string[]>(["writing"]);
    return (
      <div className="grid gap-4">
        <ChipGroup {...args} value={value} onValueChange={setValue} />
        <output>Chosen: {value.length ? value.join(", ") : "none"}</output>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: "Figma" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Chosen: writing, figma");
  },
};

/** Every chip is a Tab stop. Space chooses or unchooses the focused one; Enter doesn't, as on any checkbox. */
export const Keyboard: Story = {
  args: { defaultValue: [] },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const first = canvas.getByRole("checkbox", { name: "Accessibility" });
    await expect(first).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(first).toHaveAttribute("aria-checked", "true");
    await userEvent.tab();
    const second = canvas.getByRole("checkbox", { name: "CSS" });
    await expect(second).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(second).toHaveAttribute("aria-checked", "false");
  },
};

/**
 * In a form, each chosen chip sends its value under the group's name. Resetting the form puts back the chips it
 * started with, both what's shown and what's sent.
 */
export const InAForm: Story = {
  render: function Render(args) {
    const [sent, setSent] = useState<string[] | null>(null);
    return (
      <form
        className="grid justify-items-start gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setSent(new FormData(event.currentTarget).getAll("skills").map(String));
        }}
      >
        <ChipGroup {...args} />
        <div className="flex gap-2">
          <Button type="submit">Save skills</Button>
          <Button type="reset" variant="secondary">
            Reset form
          </Button>
        </div>
        <output>{sent === null ? "Not sent yet" : `Sent: ${sent.length ? sent.join(", ") : "nothing"}`}</output>
      </form>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const css = canvas.getByRole("checkbox", { name: "CSS" });
    const figma = canvas.getByRole("checkbox", { name: "Figma" });
    await userEvent.click(css);
    await userEvent.click(figma);
    await userEvent.click(canvas.getByRole("button", { name: "Save skills" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Sent: figma, react");

    await userEvent.click(canvas.getByRole("button", { name: "Reset form" }));
    await waitFor(() => expect(css).toHaveAttribute("aria-checked", "true"));
    await expect(figma).toHaveAttribute("aria-checked", "false");
    await userEvent.click(canvas.getByRole("button", { name: "Save skills" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Sent: css, react");
  },
};

/**
 * Each chip is the whole target: 32px tall with a mouse and 44px on touch, and never narrower than `target-min`,
 * even with one letter. Chips sit `target-gap` apart, so a point between two belongs to neither. Choosing a chip
 * swaps its plus for a check in the same space, so its width never changes. The story checks all of this with a
 * mouse and on touch.
 */
export const HitArea: Story = {
  args: { label: "Grade", name: "grade", defaultValue: [] },
  render: (args) => (
    <ChipGroup {...args}>
      <Chip value="a">A</Chip>
      <Chip value="b">B</Chip>
      <Chip value="c">C</Chip>
      <Chip value="design-systems">Design systems</Chip>
    </ChipGroup>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    // Measure in Geist, not the fallback font shown until it loads (font-display: swap)
    await document.fonts.ready;
    const chips = canvas.getAllByRole("checkbox");
    const check = async (floor: number) => {
      const targetMin = measure("--target-min", canvasElement);
      await expect(targetMin).toBeGreaterThanOrEqual(floor);
      const height = Math.max(measure("--control-sm", canvasElement), targetMin);
      for (const chip of chips) {
        const box = chip.getBoundingClientRect();
        await expect(box.height).toBeCloseTo(height, 0);
        await expect(box.width).toBeGreaterThanOrEqual(targetMin - 0.5);
        // The pill's rounded ends are part of the target, right to the edge
        const middle = box.top + box.height / 2;
        await expect(chip.contains(document.elementFromPoint(box.left + 1, middle))).toBe(true);
        await expect(chip.contains(document.elementFromPoint(box.right - 1, middle))).toBe(true);
      }
      // Between two chips is neither
      const [first, second] = chips.map((chip) => chip.getBoundingClientRect());
      const gap = document.elementFromPoint((first!.right + second!.left) / 2, first!.top + first!.height / 2);
      await expect(chips.some((chip) => chip.contains(gap))).toBe(false);
      await expect(second!.left - first!.right).toBeGreaterThanOrEqual(measure("--target-gap", canvasElement) - 0.5);
    };

    await check(24);
    canvasElement.dataset.pointer = "coarse";
    try {
      await check(44);
    } finally {
      delete canvasElement.dataset.pointer;
    }

    // Choosing doesn't change a chip's width
    const chip = canvas.getByRole("checkbox", { name: "Design systems" });
    const before = chip.getBoundingClientRect().width;
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute("aria-checked", "true");
    await expect(chip.getBoundingClientRect().width).toBeCloseTo(before, 1);
  },
};

/**
 * A label too long for the column wraps inside its chip, which grows taller and keeps the corners of a one-line chip.
 * The story checks every line of words stays inside the rounded edge, with a mouse and on touch.
 */
export const Wrapping: Story = {
  args: { label: "Interests", name: "interests", defaultValue: ["review"] },
  render: (args) => (
    <div className="w-44" data-testid="column">
      <ChipGroup {...args}>
        <Chip value="review">Accessibility reviews of design system components</Chip>
        <Chip value="tokens">Tokens</Chip>
      </ChipGroup>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    // Measure in Geist, not the fallback font shown until it loads (font-display: swap)
    await document.fonts.ready;
    const chip = canvas.getByRole("checkbox", { name: /Accessibility reviews/ });
    const column = canvas.getByTestId("column").getBoundingClientRect();
    const check = async () => {
      const box = chip.getBoundingClientRect();
      await expect(box.right).toBeLessThanOrEqual(column.right + 0.5);
      const range = document.createRange();
      range.selectNodeContents(chip.querySelector(".chip__label")!);
      const lines = [...range.getClientRects()];
      await expect(lines.length).toBeGreaterThan(1);
      for (const line of lines) {
        for (const [x, y] of [[line.left, line.top], [line.right, line.top], [line.left, line.bottom], [line.right, line.bottom]] as const) {
          await expect(insideRoundedEdge(chip, x, y), `(${x}, ${y}) is outside the rounded edge`).toBe(true);
        }
      }
    };
    await check();
    canvasElement.dataset.pointer = "coarse";
    try {
      await check();
    } finally {
      delete canvasElement.dataset.pointer;
    }
  },
};

/** In a 288px column, a phone's width less its margins, the chips wrap into as many rows as they need. Nothing sticks out. */
export const Narrow: Story = {
  render: (args) => (
    <div className="w-72" data-testid="narrow">
      <ChipGroup {...args} description="Pick any you use at work." />
    </div>
  ),
  play: async ({ canvas }) => {
    const column = canvas.getByTestId("narrow").getBoundingClientRect();
    const chips = canvas.getAllByRole("checkbox").map((chip) => chip.getBoundingClientRect());
    for (const chip of chips) {
      await expect(chip.left).toBeGreaterThanOrEqual(column.left - 0.5);
      await expect(chip.right).toBeLessThanOrEqual(column.right + 0.5);
    }
    // More than one row
    await expect(new Set(chips.map((chip) => Math.round(chip.top))).size).toBeGreaterThan(1);
  },
};

function Matrix() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <ChipGroup label="Skills" defaultValue={["css", "react"]} description="Pick any you use at work.">
        {skills}
      </ChipGroup>
      <ChipGroup label="Skills (required)" invalid error="Choose at least one skill.">
        {skills}
      </ChipGroup>
      <ChipGroup label="Invalid, some chosen" invalid defaultValue={["css", "figma"]} error="Choose no more than one skill.">
        {skills}
      </ChipGroup>
      <ChipGroup label="Disabled" disabled defaultValue={["css", "react"]} description="Editing opens in May.">
        {skills}
      </ChipGroup>
      <ChipGroup label="Read only" readOnly defaultValue={["css", "react"]} description="Taken from your last review.">
        {skills}
      </ChipGroup>
      <ChipGroup label="One chip disabled" defaultValue={["css", "react"]}>
        <Chip value="css">CSS</Chip>
        <Chip value="react" disabled>
          React
        </Chip>
        <Chip value="figma" disabled>
          Figma
        </Chip>
        <Chip value="typescript">TypeScript</Chip>
      </ChipGroup>
      <ChipGroup aria-label="Skills, no visible label" defaultValue={["writing"]}>
        {skills}
      </ChipGroup>
      <div className="w-44">
        <ChipGroup label="Wrapping" defaultValue={["review"]}>
          <Chip value="review">Accessibility reviews of design system components</Chip>
          <Chip value="tokens">Tokens</Chip>
        </ChipGroup>
      </div>
    </div>
  );
}

/** Every state in all three themes at once. Chromatic snapshots this one. */
export const AllThemes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid">
      {(["light", "dark", "hotdog"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="grid gap-4 p-8" style={{ background: "var(--bg)", color: "var(--ink)" }}>
          <h2 className="text-label">{theme === "hotdog" ? "Hot dog" : theme}</h2>
          <Matrix />
        </section>
      ))}
    </div>
  ),
};
