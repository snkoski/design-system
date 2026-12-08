import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ReactElement, ReactNode, Ref } from "react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { takeWarnings } from "@tests/warnings";
import { Tag } from "@/components/TagList/Tag";
import type { TagProps, TagText } from "@/components/TagList/Tag";

/** Hyphenated attributes compile whatever the props type says, so this passes ones the type leaves out */
const extra = (attributes: Record<string, string | number>) => attributes as object;

/** A Tag inside a bare list, as axe and the HTML need: TagList's own behavior is tested in TagList.test.tsx */
function renderTag(tag: ReactNode) {
  return render(<ul>{tag}</ul>);
}

const removeButton = (words: string) => screen.getByRole("button", { name: `Remove ${words}` });

/** The tag's own element, found by its remove button */
function tag(words = "TypeScript") {
  const element = removeButton(words).closest<HTMLElement>(".tag-list__tag");
  expect(element).not.toBeNull();
  return element!;
}

const unnamedWarning =
  "[design-system] Tag: has no accessible name, so screen readers announce it without one. Give it non-empty words as its children; its remove button is named from them.";

describe("Tag", () => {
  describe("rendering", () => {
    it("renders a list item with its words and a remove button", () => {
      renderTag(<Tag onRemove={() => {}}>TypeScript</Tag>);
      const item = screen.getByRole("listitem");
      expect(item.tagName).toBe("LI");
      expect(item).toHaveClass("tag-list__tag");
      expect(screen.getByText("TypeScript")).toHaveClass("tag-list__label");
      expect(item).toContainElement(removeButton("TypeScript"));
    });

    it("makes the remove button a real button that doesn't submit a form", () => {
      renderTag(<Tag onRemove={() => {}}>TypeScript</Tag>);
      const button = removeButton("TypeScript");
      expect(button.tagName).toBe("BUTTON");
      expect(button).toHaveAttribute("type", "button");
      expect(button).toHaveClass("tag-list__remove");
    });

    it("has one thing to press: the remove button, and no other Tab stop", () => {
      const { container } = renderTag(<Tag onRemove={() => {}}>TypeScript</Tag>);
      expect(removeButton("TypeScript")).toBeInTheDocument();
      expect(container.querySelectorAll("button, a, input, [tabindex]")).toHaveLength(1);
      expect(tag()).not.toHaveAttribute("tabindex");
      expect(tag()).not.toHaveAttribute("role");
    });

    it("draws an X, hidden from screen readers", () => {
      renderTag(<Tag onRemove={() => {}}>TypeScript</Tag>);
      const icon = removeButton("TypeScript").querySelector("svg");
      expect(icon).toHaveClass("tag-list__icon");
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(icon).toHaveAttribute("focusable", "false");
      expect(icon).toHaveAttribute("stroke", "currentColor");
      expect([...icon!.querySelectorAll("path")].map((path) => path.getAttribute("d"))).toEqual([
        "M18 6 6 18",
        "m6 6 12 12",
      ]);
    });

    it("renders numbers, and text mixed with numbers", () => {
      const years = 5;
      renderTag(
        <>
          <Tag onRemove={() => {}}>{years} years</Tag>
          <Tag onRemove={() => {}}>{2026}</Tag>
        </>,
      );
      expect(removeButton("5 years")).toBeInTheDocument();
      expect(removeButton("2026")).toBeInTheDocument();
    });

    it("merges a consumer className with its own, on the list item", () => {
      renderTag(
        <Tag onRemove={() => {}} className="ml-2">
          TypeScript
        </Tag>,
      );
      expect(tag().className).toBe("tag-list__tag ml-2");
      expect(removeButton("TypeScript")).not.toHaveClass("ml-2");
    });

    it("passes other props through to the list item", () => {
      renderTag(
        <Tag onRemove={() => {}} id="skill-ts" title="Since 2019" data-testid="ts" aria-describedby="skills-help">
          TypeScript
        </Tag>,
      );
      expect(screen.getByTestId("ts")).toBe(tag());
      expect(tag()).toHaveAttribute("id", "skill-ts");
      expect(tag()).toHaveAttribute("title", "Since 2019");
      expect(tag()).toHaveAttribute("aria-describedby", "skills-help");
    });

    it("forwards its ref to the list item", () => {
      const ref = createRef<HTMLLIElement>();
      renderTag(
        <Tag onRemove={() => {}} ref={ref}>
          TypeScript
        </Tag>,
      );
      expect(ref.current).toBe(tag());
    });

    it("drops a role and a tabIndex passed anyway, so it stays a plain list item", () => {
      renderTag(
        <Tag onRemove={() => {}} {...extra({ role: "button", tabIndex: 0 })}>
          TypeScript
        </Tag>,
      );
      expect(tag()).not.toHaveAttribute("role");
      expect(tag()).not.toHaveAttribute("tabindex");
      expect(screen.getByRole("listitem")).toBe(tag());
    });
  });

  describe("its name", () => {
    it("names the remove button 'Remove' and its words", () => {
      renderTag(<Tag onRemove={() => {}}>TypeScript</Tag>);
      expect(removeButton("TypeScript")).toHaveAccessibleName("Remove TypeScript");
    });

    it("builds the name from a hidden 'Remove' and the tag's own words, so the words are read once", () => {
      renderTag(<Tag onRemove={() => {}}>TypeScript</Tag>);
      const button = removeButton("TypeScript");
      const [removeId, wordsId] = button.getAttribute("aria-labelledby")!.split(" ");
      const remove = document.getElementById(removeId!);
      expect(remove).toHaveTextContent(/^Remove$/);
      expect(remove).toHaveClass("visually-hidden");
      expect(button).toContainElement(remove);
      expect(document.getElementById(wordsId!)).toBe(screen.getByText("TypeScript"));
      expect(button).not.toHaveAttribute("aria-label");
    });

    it("gives each tag ids of its own, so two tags with the same words keep their own names", () => {
      renderTag(
        <>
          <Tag onRemove={() => {}}>Remote</Tag>
          <Tag onRemove={() => {}}>Remote</Tag>
        </>,
      );
      const [first, second] = screen.getAllByRole("button", { name: "Remove Remote" });
      expect(first!.getAttribute("aria-labelledby")).not.toBe(second!.getAttribute("aria-labelledby"));
    });

    it("ignores an aria-label or aria-labelledby passed anyway, which would name the item, not its button", () => {
      renderTag(
        <>
          <span id="other">Something else</span>
          <Tag onRemove={() => {}} {...extra({ "aria-label": "A skill", "aria-labelledby": "other" })}>
            TypeScript
          </Tag>
        </>,
      );
      expect(tag()).not.toHaveAttribute("aria-label");
      expect(tag()).not.toHaveAttribute("aria-labelledby");
      expect(removeButton("TypeScript")).toHaveAccessibleName("Remove TypeScript");
    });
  });

  describe("removing", () => {
    it("calls onRemove once per click", async () => {
      const onRemove = vi.fn();
      const user = userEvent.setup();
      renderTag(<Tag onRemove={onRemove}>TypeScript</Tag>);
      expect(onRemove).not.toHaveBeenCalled();
      await user.click(removeButton("TypeScript"));
      expect(onRemove).toHaveBeenCalledTimes(1);
      expect(onRemove).toHaveBeenCalledWith();
    });

    it.each([
      ["Enter", "{Enter}"],
      ["Space", " "],
    ])("calls onRemove once when %s is pressed on the remove button", async (_, key) => {
      const onRemove = vi.fn();
      const user = userEvent.setup();
      renderTag(<Tag onRemove={onRemove}>TypeScript</Tag>);
      await user.tab();
      expect(removeButton("TypeScript")).toHaveFocus();
      await user.keyboard(key);
      expect(onRemove).toHaveBeenCalledTimes(1);
    });

    it("does nothing when its words are clicked", async () => {
      const onRemove = vi.fn();
      const user = userEvent.setup();
      renderTag(<Tag onRemove={onRemove}>TypeScript</Tag>);
      await user.click(screen.getByText("TypeScript"));
      expect(removeButton("TypeScript")).toBeInTheDocument();
      expect(onRemove).not.toHaveBeenCalled();
    });

    it("doesn't remove itself: the page does", async () => {
      const user = userEvent.setup();
      renderTag(<Tag onRemove={() => {}}>TypeScript</Tag>);
      await user.click(removeButton("TypeScript"));
      expect(removeButton("TypeScript")).toBeInTheDocument();
    });

    it("doesn't submit a form around it", async () => {
      const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
      const user = userEvent.setup();
      render(
        <form onSubmit={(event) => onSubmit(event.nativeEvent as SubmitEvent)}>
          <ul>
            <Tag onRemove={() => {}}>TypeScript</Tag>
          </ul>
        </form>,
      );
      await user.click(removeButton("TypeScript"));
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });

  describe("warnings", () => {
    it.each([
      ["an empty string", ""],
      ["only spaces", "   "],
      ["an empty array", []],
    ] as [string, TagText][])("warns when its words are %s, since its button would be named only 'Remove'", (_, words) => {
      renderTag(<Tag onRemove={() => {}}>{words}</Tag>);
      expect(screen.getByRole("button")).toBeInTheDocument();
      expect(takeWarnings()).toEqual([unnamedWarning]);
    });

    it("stays quiet with words, including the number 0", () => {
      renderTag(
        <>
          <Tag onRemove={() => {}}>TypeScript</Tag>
          <Tag onRemove={() => {}}>{0}</Tag>
        </>,
      );
      expect(removeButton("0")).toBeInTheDocument();
      expect(takeWarnings()).toEqual([]);
    });
  });

  describe("types", () => {
    it("requires its words and onRemove", () => {
      expectTypeOf<{ children: string; onRemove: () => void }>().toExtend<TagProps>();
      expectTypeOf<{ children: string }>().not.toExtend<TagProps>();
      expectTypeOf<{ onRemove: () => void }>().not.toExtend<TagProps>();
    });

    it("takes plain text and numbers as its words, alone or mixed, but not elements", () => {
      expectTypeOf<number>().toExtend<TagText>();
      expectTypeOf<ReadonlyArray<string | number>>().toExtend<TagText>();
      expectTypeOf<{ children: ReactElement; onRemove: () => void }>().not.toExtend<TagProps>();
      expectTypeOf<{ children: undefined; onRemove: () => void }>().not.toExtend<TagProps>();
    });

    it("leaves out role, tabIndex, aria-label, and aria-labelledby, since its name comes from its words", () => {
      expectTypeOf<TagProps>().not.toHaveProperty("role");
      expectTypeOf<TagProps>().not.toHaveProperty("tabIndex");
      expectTypeOf<TagProps>().not.toHaveProperty("aria-label");
      expectTypeOf<TagProps>().not.toHaveProperty("aria-labelledby");
    });

    it("types its ref for the list item", () => {
      expectTypeOf<TagProps["ref"]>().toEqualTypeOf<Ref<HTMLLIElement> | undefined>();
    });
  });
});
