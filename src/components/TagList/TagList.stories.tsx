import type { Meta, StoryObj } from "@storybook/react-vite";
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { expect, waitFor } from "storybook/test";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Tag } from "@/components/TagList/Tag";
import { TagList } from "@/components/TagList/TagList";
import tagListCss from "@/components/TagList/tag-list.css?inline";
import visuallyHiddenCss from "@/internal/visually-hidden.css?inline";

/** The px value of a length token, measured in the browser. Pass a parent to see its `data-pointer`. */
function measure(token: string, parent: HTMLElement) {
  const probe = document.createElement("div");
  probe.style.height = `var(${token})`;
  parent.append(probe);
  const height = probe.getBoundingClientRect().height;
  probe.remove();
  return height;
}

const SKILLS = ["TypeScript", "React", "CSS", "Accessibility", "Design systems"];

const meta = {
  title: "Components/Tag list",
  component: TagList,
  args: {
    "aria-label": "Skills",
  },
  argTypes: {
    ref: { control: false },
    emptyFocusRef: { control: false },
    children: { control: false },
  },
} satisfies Meta<typeof TagList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Name the list in the Controls panel. Press a tag's × to remove it, and "Reset tags" to bring them back. */
export const Playground: Story = {
  render: (args) => <PlaygroundList {...args} />,
};

function PlaygroundList(props: Story["args"]) {
  const [tags, setTags] = useState(SKILLS);
  return (
    <div className="grid max-w-sm justify-items-start gap-4">
      <TagList {...(props as { "aria-label": string })}>
        {tags.map((skill) => (
          <Tag key={skill} onRemove={() => setTags((current) => current.filter((other) => other !== skill))}>
            {skill}
          </Tag>
        ))}
      </TagList>
      <Button variant="secondary" size="sm" onClick={() => setTags(SKILLS)}>
        Reset tags
      </Button>
    </div>
  );
}

/**
 * An empty list, one tag, several tags wrapping into rows, and a tag too long for one line, which wraps with its ×
 * on the first line. An empty list stays one tag tall. The ×'s hover and focus show when you point at it or tab to it.
 */
export const States: Story = {
  render: () => (
    <div className="grid max-w-xs gap-6">
      <TagList aria-label="Topics">{[]}</TagList>
      <TagList aria-label="Languages">
        <Tag onRemove={() => {}}>English</Tag>
      </TagList>
      <TagList aria-label="Skills">
        {SKILLS.map((skill) => (
          <Tag key={skill} onRemove={() => {}}>
            {skill}
          </Tag>
        ))}
      </TagList>
      <TagList aria-label="Locations" className="w-48">
        <Tag onRemove={() => {}}>Remote within North and South America</Tag>
      </TagList>
    </div>
  ),
};

/**
 * Two lists to try removing tags by hand, with the mouse and the keyboard. After a tag goes, focus moves to the next
 * tag's ×, else the previous one's. In Skills, removing the last tag moves focus to "Add skill", passed as
 * `emptyFocusRef`; type a skill there and press Enter to add it back. Topics has no add field, so its empty list takes
 * focus.
 */
export const Removing: Story = {
  render: () => <RemovingDemo />,
};

/**
 * Removing's checks, with the keyboard: Enter on a tag's × moves focus to the next tag's ×, with the focus ring around
 * the whole pill, not the small circle; the last tag in a row moves it to the previous one; the last tag in Skills
 * moves it to "Add skill", and in Topics to the empty list.
 * Hidden from the sidebar and the docs page (`!dev`, `!autodocs`): a play function runs as soon as a story opens,
 * and this one moves the page. `pnpm test` still runs it.
 */
export const RemovingTest: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <RemovingDemo />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const remove = (words: string) => canvas.getByRole("button", { name: `Remove ${words}` });
    const skills = canvas.getByRole("list", { name: "Skills" });
    const topics = canvas.getByRole("list", { name: "Topics" });

    await userEvent.tab();
    await expect(remove("TypeScript")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    // The next tag's × has focus, shown with the ring, drawn on its pill rather than on the × itself
    const next = remove("React");
    await expect(next).toHaveFocus();
    await expect(next.matches(":focus-visible")).toBe(true);
    const focusWidth = measure("--focus-width", canvasElement);
    await expect(focusWidth).toBeGreaterThan(0);
    await expect(getComputedStyle(next).outlineStyle).toBe("none");
    const pill = getComputedStyle(next.closest(".tag-list__tag")!);
    await expect(pill.outlineStyle).toBe("solid");
    await expect(parseFloat(pill.outlineWidth)).toBeCloseTo(focusWidth, 1);

    // The last tag goes: focus moves back to the previous one
    await userEvent.tab();
    await expect(remove("CSS")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(remove("React")).toHaveFocus();

    // No tags left in Skills: focus goes to the add field
    await userEvent.keyboard("{Enter}");
    await expect(skills.querySelectorAll(".tag-list__tag")).toHaveLength(0);
    await expect(canvas.getByRole("textbox", { name: "Add skill" })).toHaveFocus();

    // Topics has no add field, so its empty list takes focus
    await userEvent.tab();
    await expect(remove("Design")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(remove("Hiring")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(topics.querySelectorAll(".tag-list__tag")).toHaveLength(0);
    await expect(topics).toHaveFocus();
  },
};

function RemovingDemo() {
  const [skills, setSkills] = useState(["TypeScript", "React", "CSS"]);
  const [topics, setTopics] = useState(["Design", "Hiring"]);
  const [draft, setDraft] = useState("");
  const addRef = useRef<HTMLInputElement>(null);

  const add = () => {
    const skill = draft.trim();
    if (!skill || skills.some((other) => other.toLowerCase() === skill.toLowerCase())) return;
    setSkills((current) => [...current, skill]);
    setDraft("");
  };

  return (
    <div className="grid max-w-sm gap-8">
      <div className="grid gap-4">
        <TagList aria-label="Skills" emptyFocusRef={addRef}>
          {skills.map((skill) => (
            <Tag key={skill} onRemove={() => setSkills((current) => current.filter((other) => other !== skill))}>
              {skill}
            </Tag>
          ))}
        </TagList>
        <Input
          ref={addRef}
          label="Add skill"
          description="Type a skill and press Enter."
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            add();
          }}
        />
      </div>
      <TagList aria-label="Topics">
        {topics.map((topic) => (
          <Tag key={topic} onRemove={() => setTopics((current) => current.filter((other) => other !== topic))}>
            {topic}
          </Tag>
        ))}
      </TagList>
    </div>
  );
}

/**
 * A tag too long for its container wraps into a rounded rectangle, like a badge, with its × on the first line. The
 * story checks every line of words sits inside the pill's rounded edge, in light and in hot dog's thicker edge.
 */
export const Wrapping: Story = {
  render: () => (
    <div className="flex items-start gap-8">
      <TagList aria-label="Locations" className="w-40">
        <Tag onRemove={() => {}}>Remote within North and South America</Tag>
      </TagList>
      <section data-theme="hotdog" className="w-40 p-2" style={{ background: "var(--bg)", color: "var(--ink)" }}>
        <TagList aria-label="Locations, hot dog">
          <Tag onRemove={() => {}}>Remote within North and South America</Tag>
        </TagList>
      </section>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const tags = [...canvasElement.querySelectorAll<HTMLElement>(".tag-list__tag")];
    await expect(tags).toHaveLength(2);
    for (const tag of tags) {
      const range = document.createRange();
      range.selectNodeContents(tag.querySelector(".tag-list__label")!);
      const lines = [...range.getClientRects()];
      await expect(lines.length).toBeGreaterThan(1);
      // The tag stays inside its list
      const box = tag.getBoundingClientRect();
      await expect(box.right).toBeLessThanOrEqual(tag.parentElement!.getBoundingClientRect().right + 0.5);
      for (const line of lines) {
        for (const [x, y] of [[line.left, line.top], [line.right, line.top], [line.left, line.bottom], [line.right, line.bottom]] as const) {
          await expect(insideRoundedEdge(tag, x, y), `(${x}, ${y}) is outside the rounded edge`).toBe(true);
        }
      }
      // The × stays on the first line, centered on it
      const button = tag.querySelector(".tag-list__remove")!.getBoundingClientRect();
      const first = lines[0]!;
      await expect(Math.abs(button.top + button.height / 2 - (first.top + first.height / 2))).toBeLessThanOrEqual(1);
      // and inside the rounded edge too
      await expect(insideRoundedEdge(tag, button.right - 1, button.top + button.height / 2)).toBe(true);
    }
  },
};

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

/**
 * A tag list in a shadow root with only its own CSS and the visually hidden text's, which no reset reaches: the list
 * has no browser margin, indent, or markers, the × has no browser border, fill, or padding, its circle is one line of
 * the tag's text tall, and "Remove" stays hidden.
 */
export const WithoutCssReset: Story = {
  render: () => <ShadowTagList />,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector("[data-shadow-host]");
    await waitFor(() => expect(host?.shadowRoot?.querySelector(".tag-list__remove")).toBeInstanceOf(HTMLButtonElement));
    const root = host!.shadowRoot!;
    const list = getComputedStyle(root.querySelector(".tag-list")!);
    await expect([list.marginTop, list.marginBottom, list.paddingInlineStart]).toEqual(["0px", "0px", "0px"]);
    await expect(list.listStyleType).toBe("none");
    const button = root.querySelector<HTMLElement>(".tag-list__remove")!;
    const style = getComputedStyle(button);
    await expect(style.borderTopWidth).toBe(`${measure("--border-thin", canvasElement)}px`);
    await expect(style.borderTopStyle).toBe("solid");
    await expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect([style.paddingTop, style.paddingLeft]).toEqual(["0px", "0px"]);
    // The circle is one line of the tag's words tall and wide
    const probe = document.createElement("span");
    probe.style.display = "inline-block";
    probe.style.height = "1lh";
    root.querySelector(".tag-list__label")!.append(probe);
    const line = probe.getBoundingClientRect().height;
    probe.remove();
    await expect(line).toBeGreaterThan(0);
    const box = button.getBoundingClientRect();
    await expect(box.height).toBeCloseTo(line, 1);
    await expect(box.width).toBeCloseTo(line, 1);
    // "Remove" is there for screen readers, but takes no room
    const hidden = root.querySelector<HTMLElement>(".visually-hidden")!;
    await expect(hidden).toHaveTextContent("Remove");
    await expect(hidden.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
};

function ShadowTagList() {
  const host = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  // A layout effect, so the shadow root and its list are there before the play function starts
  useLayoutEffect(() => {
    const element = host.current;
    if (element) setRoot(element.shadowRoot ?? element.attachShadow({ mode: "open" }));
  }, []);
  return (
    <div ref={host} data-shadow-host="">
      {root &&
        createPortal(
          <>
            <style>{tagListCss}</style>
            <style>{visuallyHiddenCss}</style>
            <TagList aria-label="Skills">
              <Tag onRemove={() => {}}>TypeScript</Tag>
              <Tag onRemove={() => {}}>React</Tag>
            </TagList>
          </>,
          root,
        )}
    </div>
  );
}

/** Tags wrapping into rows, a long tag, and an empty list, in all three themes at once. Chromatic snapshots this one. */
export const AllThemes: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="grid">
      {(["light", "dark", "hotdog"] as const).map((theme) => (
        <section key={theme} data-theme={theme} className="grid gap-4 p-8" style={{ background: "var(--bg)", color: "var(--ink)" }}>
          <h2 className="text-label">{theme === "hotdog" ? "Hot dog" : theme}</h2>
          <TagList aria-label={`Skills, ${theme}`} className="max-w-60">
            {SKILLS.map((skill) => (
              <Tag key={skill} onRemove={() => {}}>
                {skill}
              </Tag>
            ))}
            <Tag onRemove={() => {}}>Remote within North and South America</Tag>
          </TagList>
          <TagList aria-label={`Topics, ${theme}`} className="max-w-xs">
            {[]}
          </TagList>
        </section>
      ))}
    </div>
  ),
};
