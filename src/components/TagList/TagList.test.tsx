import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useRef, useState } from "react";
import type { ReactNode, Ref, RefObject } from "react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { takeWarnings } from "@tests/warnings";
import { Tag } from "@/components/TagList/Tag";
import { TagList } from "@/components/TagList/TagList";
import type { TagListProps } from "@/components/TagList/TagList";

/** Hyphenated attributes compile whatever the props type says, so this passes ones the type leaves out */
const extra = (attributes: Record<string, string | number>) => attributes as object;

const list = (name = "Skills") => screen.getByRole("list", { name });
const removeButton = (words: string) => screen.getByRole("button", { name: `Remove ${words}` });
const removeButtons = () => screen.queryAllByRole("button", { name: /^Remove / });

const unnamedWarning =
  "[design-system] TagList: has no accessible name, so screen readers announce it without one. Pass a non-empty aria-label, or aria-labelledby with the id of a visible heading.";

const SKILLS = ["TypeScript", "React", "CSS"];

/** A page that removes a tag as soon as its button is pressed, with an "Add skill" field beside the list when `withAdd` */
function Skills({ initial = SKILLS, withAdd = false }: { initial?: string[]; withAdd?: boolean }) {
  const [tags, setTags] = useState(initial);
  const addRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <TagList aria-label="Skills" emptyFocusRef={withAdd ? addRef : undefined}>
        {tags.map((skill) => (
          <Tag key={skill} onRemove={() => setTags((current) => current.filter((other) => other !== skill))}>
            {skill}
          </Tag>
        ))}
      </TagList>
      {withAdd ? <input ref={addRef} aria-label="Add skill" /> : null}
      <button type="button">Save profile</button>
    </>
  );
}

/** A page whose tags come from props, so a test decides when a removal lands by rerendering */
function Controlled({
  tags,
  onRemove = () => {},
  emptyFocusRef,
  after,
}: {
  tags: string[];
  onRemove?: (skill: string) => void;
  emptyFocusRef?: RefObject<HTMLElement | null>;
  after?: ReactNode;
}) {
  return (
    <>
      <TagList aria-label="Skills" emptyFocusRef={emptyFocusRef}>
        {tags.map((skill) => (
          <Tag key={skill} onRemove={() => onRemove(skill)}>
            {skill}
          </Tag>
        ))}
      </TagList>
      {after}
      <button type="button">Save profile</button>
    </>
  );
}

/** A tag that removes itself with its own state, so the list doesn't rerender when it goes */
function SelfRemovingTag({ children }: { children: string }) {
  const [removed, setRemoved] = useState(false);
  return removed ? null : <Tag onRemove={() => setRemoved(true)}>{children}</Tag>;
}

describe("TagList", () => {
  describe("rendering", () => {
    it("renders a list, named by its aria-label, with its tags inside", () => {
      render(
        <TagList aria-label="Skills">
          <Tag onRemove={() => {}}>TypeScript</Tag>
          <Tag onRemove={() => {}}>React</Tag>
        </TagList>,
      );
      expect(list().tagName).toBe("UL");
      expect(list()).toHaveClass("tag-list");
      expect(screen.getAllByRole("listitem")).toHaveLength(2);
      expect(list()).toContainElement(removeButton("React"));
    });

    it("sets role=list, since without markers Safari with VoiceOver stops treating it as a list", () => {
      render(<TagList aria-label="Skills" />);
      expect(list()).toHaveAttribute("role", "list");
    });

    it("can take focus from code but is never a Tab stop", async () => {
      const user = userEvent.setup();
      render(
        <>
          <TagList aria-label="Skills" />
          <button type="button">Save profile</button>
        </>,
      );
      expect(list()).toHaveAttribute("tabindex", "-1");
      await user.tab();
      expect(screen.getByRole("button", { name: "Save profile" })).toHaveFocus();
    });

    it("is named by aria-labelledby, pointing at a visible heading", () => {
      render(
        <>
          <h3 id="skills-heading">Your skills</h3>
          <TagList aria-labelledby="skills-heading" />
        </>,
      );
      expect(list("Your skills")).toHaveAttribute("aria-labelledby", "skills-heading");
    });

    it("stays rendered with no tags", () => {
      render(<TagList aria-label="Skills">{[]}</TagList>);
      expect(list()).toBeInTheDocument();
      expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    });

    it("merges a consumer className with its own", () => {
      render(<TagList aria-label="Skills" className="mt-2" />);
      expect(list().className).toBe("tag-list mt-2");
    });

    it("passes other props through to the list", () => {
      render(<TagList aria-label="Skills" id="skills" title="Your skills" data-testid="skills" aria-describedby="skills-help" />);
      expect(screen.getByTestId("skills")).toBe(list());
      expect(list()).toHaveAttribute("id", "skills");
      expect(list()).toHaveAttribute("title", "Your skills");
      expect(list()).toHaveAttribute("aria-describedby", "skills-help");
    });

    it("drops a role and a tabIndex passed anyway, so it stays a list that isn't a Tab stop", () => {
      render(<TagList aria-label="Skills" {...extra({ role: "toolbar", tabIndex: 0 })} />);
      expect(list()).toHaveAttribute("role", "list");
      expect(list()).toHaveAttribute("tabindex", "-1");
    });

    it("forwards an object ref to the list", () => {
      const ref = createRef<HTMLUListElement>();
      render(<TagList aria-label="Skills" ref={ref} />);
      expect(ref.current).toBe(list());
    });

    it("forwards a callback ref to the list, and calls it with null when it unmounts", () => {
      const ref = vi.fn();
      const { unmount } = render(<TagList aria-label="Skills" ref={ref} />);
      expect(ref).toHaveBeenLastCalledWith(list());
      unmount();
      expect(ref).toHaveBeenLastCalledWith(null);
    });
  });

  describe("focus after a removal", () => {
    it("moves focus to the next tag's remove button", async () => {
      const user = userEvent.setup();
      render(<Skills />);
      await user.tab();
      expect(removeButton("TypeScript")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(screen.queryByText("TypeScript")).not.toBeInTheDocument();
      expect(removeButton("React")).toHaveFocus();
    });

    it("moves focus to the previous tag's remove button when the last tag in the list is removed", async () => {
      const user = userEvent.setup();
      render(<Skills />);
      await user.tab();
      await user.tab();
      await user.tab();
      expect(removeButton("CSS")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(screen.queryByText("CSS")).not.toBeInTheDocument();
      expect(removeButton("React")).toHaveFocus();
    });

    it("keeps moving focus as tags are removed one after another, then goes to emptyFocusRef", async () => {
      const user = userEvent.setup();
      render(<Skills withAdd />);
      await user.tab();
      await user.keyboard("{Enter}");
      expect(removeButton("React")).toHaveFocus();
      await user.keyboard(" ");
      expect(removeButton("CSS")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(removeButtons()).toHaveLength(0);
      expect(screen.getByRole("textbox", { name: "Add skill" })).toHaveFocus();
    });

    it("moves focus the same way when the remove button is clicked", async () => {
      const user = userEvent.setup();
      render(<Skills />);
      await user.click(removeButton("React"));
      expect(screen.queryByText("React")).not.toBeInTheDocument();
      expect(removeButton("CSS")).toHaveFocus();
    });

    it("moves focus to the list itself when the last tag is removed and there's no emptyFocusRef", async () => {
      const user = userEvent.setup();
      render(<Skills initial={["TypeScript"]} />);
      await user.tab();
      await user.keyboard("{Enter}");
      expect(removeButtons()).toHaveLength(0);
      expect(list()).toHaveFocus();
    });

    it("moves focus to the list when emptyFocusRef points at nothing", async () => {
      const user = userEvent.setup();
      const emptyFocusRef = createRef<HTMLElement>();
      const { rerender } = render(<Controlled tags={["TypeScript"]} emptyFocusRef={emptyFocusRef} />);
      await user.tab();
      expect(removeButton("TypeScript")).toHaveFocus();
      rerender(<Controlled tags={[]} emptyFocusRef={emptyFocusRef} />);
      expect(emptyFocusRef.current).toBeNull();
      expect(list()).toHaveFocus();
    });

    it("moves focus to the list when emptyFocusRef can't take focus, such as a disabled field", async () => {
      const user = userEvent.setup();
      const emptyFocusRef = createRef<HTMLInputElement>();
      const add = <input ref={emptyFocusRef} aria-label="Add skill" disabled />;
      const { rerender } = render(<Controlled tags={["TypeScript"]} emptyFocusRef={emptyFocusRef} after={add} />);
      await user.tab();
      expect(removeButton("TypeScript")).toHaveFocus();
      rerender(<Controlled tags={[]} emptyFocusRef={emptyFocusRef} after={add} />);
      expect(emptyFocusRef.current).toBeInstanceOf(HTMLInputElement);
      expect(list()).toHaveFocus();
    });

    it("moves focus when the removal lands later, such as after a save, while focus is still on the removed button", async () => {
      const user = userEvent.setup();
      const onRemove = vi.fn();
      const { rerender } = render(<Controlled tags={SKILLS} onRemove={onRemove} />);
      await user.tab();
      await user.keyboard("{Enter}");
      expect(onRemove).toHaveBeenCalledWith("TypeScript");
      expect(removeButton("TypeScript")).toHaveFocus();
      rerender(<Controlled tags={["React", "CSS"]} onRemove={onRemove} />);
      expect(removeButton("React")).toHaveFocus();
    });

    it("moves focus when the removal lands after focus fell to the page", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<Controlled tags={SKILLS} />);
      await user.tab();
      await user.tab();
      expect(removeButton("React")).toHaveFocus();
      act(() => removeButton("React").blur());
      expect(document.body).toHaveFocus();
      rerender(<Controlled tags={["TypeScript", "CSS"]} />);
      expect(removeButton("CSS")).toHaveFocus();
    });

    it("leaves focus alone when it moved on before the removal landed", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<Controlled tags={SKILLS} />);
      await user.tab();
      expect(removeButton("TypeScript")).toHaveFocus();
      await user.keyboard("{Enter}");
      await user.click(screen.getByRole("button", { name: "Save profile" }));
      expect(screen.getByRole("button", { name: "Save profile" })).toHaveFocus();
      rerender(<Controlled tags={["React", "CSS"]} />);
      expect(removeButton("React")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Save profile" })).toHaveFocus();
    });

    it("forgets the button once focus moves on, even if focus later falls to the page", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<Controlled tags={SKILLS} />);
      await user.tab();
      expect(removeButton("TypeScript")).toHaveFocus();
      await user.click(screen.getByRole("button", { name: "Save profile" }));
      act(() => screen.getByRole("button", { name: "Save profile" }).blur());
      expect(document.body).toHaveFocus();
      rerender(<Controlled tags={["React", "CSS"]} />);
      expect(removeButton("React")).toBeInTheDocument();
      expect(document.body).toHaveFocus();
    });

    it("leaves focus on the button when the page keeps the tag, such as when a save fails", async () => {
      const user = userEvent.setup();
      const onRemove = vi.fn();
      const { rerender } = render(<Controlled tags={SKILLS} onRemove={onRemove} />);
      await user.tab();
      await user.keyboard("{Enter}");
      rerender(<Controlled tags={SKILLS} onRemove={onRemove} />);
      expect(onRemove).toHaveBeenCalledTimes(1);
      expect(removeButton("TypeScript")).toHaveFocus();
    });

    it("follows its button to its new place when other tags are removed before it", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<Controlled tags={["TypeScript", "React", "CSS", "Go"]} />);
      await user.tab();
      await user.tab();
      await user.tab();
      expect(removeButton("CSS")).toHaveFocus();
      // TypeScript goes first (another device synced), so CSS moves from third to second
      rerender(<Controlled tags={["React", "CSS", "Go"]} />);
      expect(removeButton("CSS")).toHaveFocus();
      rerender(<Controlled tags={["React", "Go"]} />);
      expect(removeButton("Go")).toHaveFocus();
    });

    it("moves focus when a tag removes itself with its own state, without the list rerendering", async () => {
      const user = userEvent.setup();
      render(
        <TagList aria-label="Skills">
          <SelfRemovingTag>TypeScript</SelfRemovingTag>
          <SelfRemovingTag>React</SelfRemovingTag>
        </TagList>,
      );
      await user.tab();
      await user.keyboard("{Enter}");
      expect(screen.queryByText("TypeScript")).not.toBeInTheDocument();
      await waitFor(() => expect(removeButton("React")).toHaveFocus());
    });

    it("keeps its place when the list itself is clicked, between tags or on a tag's words, then moves on from there", async () => {
      const user = userEvent.setup();
      const { rerender } = render(<Controlled tags={SKILLS} />);
      await user.tab();
      await user.tab();
      expect(removeButton("React")).toHaveFocus();
      await user.click(list());
      expect(list()).toHaveFocus();
      await user.click(screen.getByText("CSS"));
      expect(list()).toHaveFocus();
      rerender(<Controlled tags={["TypeScript", "CSS"]} />);
      expect(removeButton("CSS")).toHaveFocus();
    });

    it("doesn't move focus when a tag is removed and nothing in the list had focus", () => {
      const { rerender } = render(<Controlled tags={SKILLS} />);
      expect(removeButton("TypeScript")).toBeInTheDocument();
      rerender(<Controlled tags={["React", "CSS"]} />);
      expect(document.body).toHaveFocus();
    });

    it("only follows its own tags, not another list's", async () => {
      const user = userEvent.setup();
      function Two({ topics }: { topics: string[] }) {
        return (
          <>
            <TagList aria-label="Skills">
              <Tag onRemove={() => {}}>TypeScript</Tag>
            </TagList>
            <TagList aria-label="Topics">
              {topics.map((topic) => (
                <Tag key={topic} onRemove={() => {}}>
                  {topic}
                </Tag>
              ))}
            </TagList>
          </>
        );
      }
      const { rerender } = render(<Two topics={["Design", "Hiring"]} />);
      await user.tab();
      await user.tab();
      expect(removeButton("Design")).toHaveFocus();
      await user.click(removeButton("TypeScript"));
      expect(removeButton("TypeScript")).toHaveFocus();
      // Design goes, but focus had already moved to the Skills list, so Topics leaves it alone
      rerender(<Two topics={["Hiring"]} />);
      expect(removeButton("TypeScript")).toHaveFocus();
    });

    it("keeps focus on a reused button when tags are keyed by position, which is why keys must be stable", async () => {
      const user = userEvent.setup();
      function ByPosition({ tags }: { tags: string[] }) {
        return (
          <TagList aria-label="Skills">
            {tags.map((skill, index) => (
              <Tag key={index} onRemove={() => {}}>
                {skill}
              </Tag>
            ))}
          </TagList>
        );
      }
      const { rerender } = render(<ByPosition tags={SKILLS} />);
      await user.tab();
      const first = removeButton("TypeScript");
      expect(first).toHaveFocus();
      rerender(<ByPosition tags={["React", "CSS"]} />);
      // React kept the first button and changed its words, so nothing was removed for the list to notice
      expect(first).toHaveFocus();
      expect(first).toHaveAccessibleName("Remove React");
    });

    it("stops following focus once it unmounts", async () => {
      const user = userEvent.setup();
      const addEventListener = vi.spyOn(document, "addEventListener");
      const removeEventListener = vi.spyOn(document, "removeEventListener");
      const { unmount } = render(<Controlled tags={SKILLS} />);
      await user.tab();
      const added = addEventListener.mock.calls.filter(([type]) => type === "focusin");
      expect(added).toHaveLength(1);
      unmount();
      const listener = added[0]![1];
      expect(removeEventListener.mock.calls.some(([type, removed]) => type === "focusin" && removed === listener)).toBe(true);
    });
  });

  describe("warnings", () => {
    it.each([
      ["a blank aria-label", { "aria-label": "  " }],
      ["a blank aria-labelledby", { "aria-labelledby": "" }],
    ])("warns with %s, since the list has no name", (_, name) => {
      render(<TagList {...(name as TagListProps)} />);
      expect(screen.getByRole("list")).toBeInTheDocument();
      expect(takeWarnings()).toEqual([unnamedWarning]);
    });

    it("stays quiet when either names it", () => {
      render(
        <>
          <span id="topics-heading">Topics</span>
          <TagList aria-label="Skills" />
          <TagList aria-labelledby="topics-heading" />
        </>,
      );
      expect(screen.getAllByRole("list")).toHaveLength(2);
      expect(takeWarnings()).toEqual([]);
    });
  });

  describe("types", () => {
    it("requires an aria-label or an aria-labelledby, and accepts both", () => {
      expectTypeOf<{ "aria-label": string }>().toExtend<TagListProps>();
      expectTypeOf<{ "aria-labelledby": string }>().toExtend<TagListProps>();
      expectTypeOf<{ "aria-label": string; "aria-labelledby": string }>().toExtend<TagListProps>();
      expectTypeOf<object>().not.toExtend<TagListProps>();
      expectTypeOf<{ children: ReactNode }>().not.toExtend<TagListProps>();
      expectTypeOf<{ "aria-label": string | undefined }>().not.toExtend<TagListProps>();
      expectTypeOf<{ "aria-labelledby": string | undefined }>().not.toExtend<TagListProps>();
    });

    it("makes its tags optional, so an empty list compiles", () => {
      expectTypeOf<{ "aria-label": string }>().toExtend<TagListProps>();
      expectTypeOf<{ "aria-label": string; children: ReactNode }>().toExtend<TagListProps>();
    });

    it("takes a ref to any element as emptyFocusRef, such as a field's", () => {
      expectTypeOf<{ "aria-label": string; emptyFocusRef: RefObject<HTMLInputElement | null> }>().toExtend<TagListProps>();
      expectTypeOf<{ "aria-label": string; emptyFocusRef: RefObject<HTMLButtonElement | null> }>().toExtend<TagListProps>();
    });

    it("leaves out role and tabIndex, which it sets itself", () => {
      expectTypeOf<TagListProps>().not.toHaveProperty("role");
      expectTypeOf<TagListProps>().not.toHaveProperty("tabIndex");
    });

    it("types its ref for the list", () => {
      expectTypeOf<TagListProps["ref"]>().toEqualTypeOf<Ref<HTMLUListElement> | undefined>();
    });
  });
});
