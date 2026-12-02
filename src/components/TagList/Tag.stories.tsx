import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { Tag } from "@/components/TagList/Tag";
import { TagList } from "@/components/TagList/TagList";

/** A Tag goes inside a TagList, so stories render one around it, unless they bring their own. */
const inList: Decorator = (Story, { parameters }) =>
  parameters.ownList ? (
    <Story />
  ) : (
    <TagList aria-label="Skills">
      <Story />
    </TagList>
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

const meta = {
  title: "Components/Tag",
  component: Tag,
  decorators: [inList],
  args: {
    children: "TypeScript",
    onRemove: fn(),
  },
  argTypes: {
    ref: { control: false },
    onRemove: { control: false },
  },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Change its words in the Controls panel. Pressing × calls `onRemove`, logged in the Actions panel; the tag stays,
 * since removing it is the page's job (see Tag list's Removing story).
 */
export const Playground: Story = {};

/**
 * A word, a number, and words too long for one line, which wrap with the × on the first line. The ×'s hover and
 * focus show when you point at it or tab to it: the focus ring goes around the whole pill.
 */
export const States: Story = {
  parameters: { ownList: true },
  render: () => (
    <TagList aria-label="Skills" className="w-48">
      <Tag onRemove={() => {}}>TypeScript</Tag>
      <Tag onRemove={() => {}}>{2026}</Tag>
      <Tag onRemove={() => {}}>Remote within North and South America</Tag>
    </TagList>
  ),
};

/** Each kind of words, each tag alone in its own list, in all three themes at once. Chromatic snapshots this one. */
export const AllThemes: Story = {
  parameters: { layout: "fullscreen", ownList: true },
  render: () => (
    <div className="grid">
      {(["light", "dark", "hotdog"] as const).map((theme) => {
        const years = 5;
        return (
          <section key={theme} data-theme={theme} className="grid gap-4 p-8" style={{ background: "var(--bg)", color: "var(--ink)" }}>
            <h2 className="text-label">{theme === "hotdog" ? "Hot dog" : theme}</h2>
            <div className="flex flex-wrap items-start gap-6">
              <TagList aria-label={`A word, ${theme}`}>
                <Tag onRemove={() => {}}>TypeScript</Tag>
              </TagList>
              <TagList aria-label={`A number, ${theme}`}>
                <Tag onRemove={() => {}}>{2026}</Tag>
              </TagList>
              <TagList aria-label={`Words and a number, ${theme}`}>
                <Tag onRemove={() => {}}>{years} years</Tag>
              </TagList>
              <TagList aria-label={`A long phrase, ${theme}`} className="w-48">
                <Tag onRemove={() => {}}>Remote within North and South America</Tag>
              </TagList>
            </div>
          </section>
        );
      })}
    </div>
  ),
};

/** Padded, so the first row's touch hit areas, which reach above the pills, are on the page where a hit test sees them */
function HitAreaTags() {
  return (
    <div className="p-6">
      <HitAreaList />
    </div>
  );
}

function HitAreaList() {
  return (
    <TagList aria-label="Skills" className="w-64">
      {["TypeScript", "React", "CSS", "Accessibility", "Design systems", "Go"].map((skill) => (
        <Tag key={skill} onRemove={() => {}}>
          {skill}
        </Tag>
      ))}
    </TagList>
  );
}

/**
 * Tags in rows. Each × is a small circle, but its hit area is never smaller than `target-min`: 24px with a mouse,
 * 44px on touch, where the rows spread apart so one row's hit areas don't overlap the next row's.
 */
export const HitArea: Story = {
  parameters: { ownList: true },
  render: () => <HitAreaTags />,
};

/** The hit area a × should have: a target-min square centered on its circle */
function expectedHitArea(button: Element, size: number) {
  const box = button.getBoundingClientRect();
  const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
  return { left: x - size / 2, right: x + size / 2, top: y - size / 2, bottom: y + size / 2, x, y };
}

async function checkHitAreas(canvasElement: HTMLElement, size: number) {
  const buttons = [...canvasElement.querySelectorAll(".tag-list__remove")];
  await expect(buttons.length).toBeGreaterThan(3);
  const areas = buttons.map((button) => expectedHitArea(button, size));
  // The rows wrapped, so there's a next row to overlap
  await expect(new Set(areas.map((area) => Math.round(area.y))).size).toBeGreaterThan(1);
  for (const [index, button] of buttons.entries()) {
    const area = areas[index]!;
    // Its center and the middle of each edge, just inside, reach the button; just outside, they don't
    const inside: [number, number][] = [
      [area.x, area.y],
      [area.x, area.top + 1],
      [area.x, area.bottom - 1],
      [area.left + 1, area.y],
      [area.right - 1, area.y],
    ];
    for (const [x, y] of inside) {
      await expect(button.contains(document.elementFromPoint(x, y)), `(${x}, ${y}) misses the ×`).toBe(true);
    }
    const outside: [number, number][] = [
      [area.x, area.top - 2],
      [area.x, area.bottom + 2],
      [area.left - 2, area.y],
      [area.right + 2, area.y],
    ];
    for (const [x, y] of outside) {
      await expect(button.contains(document.elementFromPoint(x, y)), `(${x}, ${y}) reaches the ×`).toBe(false);
    }
  }
  // No two hit areas overlap, in a row or between rows
  for (const [i, a] of areas.entries()) {
    for (const b of areas.slice(i + 1)) {
      const overlap = Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
      await expect(overlap).toBe(false);
    }
  }
}

/**
 * HitArea's checks, with a mouse and on touch, in the page's theme and in hot dog: each ×'s hit area reaches target-min
 * around its center and no further, and no two hit areas overlap, in a row or between rows.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): it switches the page to touch sizes while it
 * checks, which moves the rows. `pnpm test` still runs it.
 */
export const HitAreaTest: Story = {
  tags: ["!dev", "!autodocs"],
  parameters: { ownList: true },
  render: () => <HitAreaTags />,
  play: async ({ canvasElement }) => {
    // In the page's theme, then in hot dog, whose thicker edges make the pills taller and the touch rows closer
    for (const theme of [undefined, "hotdog"]) {
      if (theme) canvasElement.dataset.theme = theme;
      try {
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
      } finally {
        delete canvasElement.dataset.theme;
      }
    }
  },
};
