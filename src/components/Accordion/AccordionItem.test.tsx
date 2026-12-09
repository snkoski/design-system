import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ReactNode, Ref } from "react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { takeWarnings } from "@tests/warnings";
import { Accordion } from "@/components/Accordion/Accordion";
import { AccordionItem } from "@/components/Accordion/AccordionItem";
import type { AccordionItemProps } from "@/components/Accordion/AccordionItem";

/** Hyphenated attributes compile whatever the props type says, so this passes ones the type leaves out */
const extra = (attributes: Record<string, unknown>) => attributes as Partial<AccordionItemProps>;

const title = "Is the role remote?";
const words = "Yes, anywhere in the Americas.";

const button = (name = title) => screen.getByRole("button", { name });

/** The panel: found by its words, which stay in the page while it's closed */
function panel() {
  const element = screen.getByText(words).closest<HTMLElement>(".accordion__panel");
  expect(element).not.toBeNull();
  return element!;
}

const unnamedWarning =
  "[design-system] AccordionItem: has no accessible name, so screen readers announce it without one. Give it a non-empty title; its button is named from it.";

/** One section, inside the Accordion every AccordionItem needs */
function renderItem(props: Partial<AccordionItemProps> = {}) {
  return render(
    <Accordion>
      <AccordionItem title={title} {...props}>
        {words}
      </AccordionItem>
    </Accordion>,
  );
}

describe("AccordionItem", () => {
  describe("rendering", () => {
    it("renders a heading holding a button named by its title, inside the item's div", () => {
      const { container } = renderItem();
      const item = container.querySelector<HTMLElement>(".accordion__item");
      expect(item).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: title })).toContainElement(button());
      expect(item).toContainElement(button());
      expect(button()).toHaveAttribute("type", "button");
      expect(button()).toHaveClass("disclosure__trigger", "accordion__trigger");
      expect(screen.getByText(title)).toHaveClass("disclosure__label");
    });

    it("draws a chevron, hidden from screen readers so the button's name is only its title", () => {
      renderItem();
      const icon = button().querySelector("svg");
      expect(icon).toHaveClass("disclosure__icon");
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(icon).toHaveAttribute("focusable", "false");
      expect(icon?.querySelector("path")).toHaveAttribute("d", "m9 18 6-6-6-6");
      expect(button()).toHaveAccessibleName(title);
    });

    it("never puts its title on the button as an HTML title, which would show a tooltip", () => {
      renderItem();
      expect(button()).toHaveTextContent(title);
      expect(button()).not.toHaveAttribute("title");
    });

    it("keeps its content in the page while closed, hidden until found", () => {
      renderItem();
      expect(button()).toHaveAttribute("aria-expanded", "false");
      expect(panel()).toHaveAttribute("hidden", "until-found");
      expect(panel()).toHaveClass("disclosure__panel", "accordion__panel");
      expect(screen.getByText(words)).toHaveClass("accordion__content");
    });

    it("points its button at its panel only while it's open", async () => {
      const user = userEvent.setup();
      renderItem();
      expect(button()).not.toHaveAttribute("aria-controls");
      await user.click(button());
      expect(button()).toHaveAttribute("aria-controls", panel().id);
    });
  });

  describe("opening and closing", () => {
    it("opens and closes when its button is clicked", async () => {
      const user = userEvent.setup();
      renderItem();
      await user.click(button());
      expect(button()).toHaveAttribute("aria-expanded", "true");
      expect(panel()).not.toHaveAttribute("hidden");
      await user.click(button());
      expect(button()).toHaveAttribute("aria-expanded", "false");
    });

    it.each([
      ["Enter", "{Enter}"],
      ["Space", " "],
    ])("opens and closes with %s", async (_, key) => {
      const user = userEvent.setup();
      renderItem();
      await user.tab();
      expect(button()).toHaveFocus();
      await user.keyboard(key);
      expect(button()).toHaveAttribute("aria-expanded", "true");
      await user.keyboard(key);
      expect(button()).toHaveAttribute("aria-expanded", "false");
    });

    it("leaves Up, Down, Home, and End to the page: each section's button is its own Tab stop", async () => {
      const user = userEvent.setup();
      render(
        <Accordion>
          <AccordionItem title="How do I apply?">Send your resume.</AccordionItem>
          <AccordionItem title={title}>{words}</AccordionItem>
        </Accordion>,
      );
      await user.tab();
      expect(button("How do I apply?")).toHaveFocus();
      await user.keyboard("{ArrowDown}{End}");
      expect(button("How do I apply?")).toHaveFocus();
      await user.tab();
      expect(button()).toHaveFocus();
    });

    it("opens when find-in-page finds words inside it", () => {
      renderItem();
      expect(panel()).toHaveAttribute("hidden", "until-found");
      act(() => {
        fireEvent(panel(), new Event("beforematch", { bubbles: true }));
      });
      expect(button()).toHaveAttribute("aria-expanded", "true");
    });
  });

  describe("props", () => {
    it("puts className on the item's div only", () => {
      const { container } = renderItem({ className: "mt-4" });
      expect(container.querySelector(".accordion__item")).toHaveClass("mt-4");
      expect(button()).not.toHaveClass("mt-4");
    });

    it("passes other props through to the button, and a page's id still names the panel", async () => {
      const onFocus = vi.fn();
      const user = userEvent.setup();
      renderItem({ id: "remote", onFocus, ...extra({ "data-testid": "remote", "aria-describedby": "help" }) });
      expect(screen.getByTestId("remote")).toBe(button());
      expect(button()).toHaveAttribute("id", "remote");
      expect(button()).toHaveAttribute("aria-describedby", "help");
      await user.click(button());
      expect(onFocus).toHaveBeenCalled();
      expect(button()).toHaveAttribute("aria-controls", panel().id);
    });

    it("forwards its ref to the button", () => {
      const ref = createRef<HTMLButtonElement>();
      renderItem({ ref });
      expect(ref.current).toBe(button());
    });

    it("drops props passed anyway that would rename the button, change its state, or hide it", () => {
      renderItem(
        extra({
          "aria-label": "Something else",
          "aria-labelledby": "elsewhere",
          "aria-expanded": true,
          "aria-controls": "elsewhere",
          "aria-pressed": true,
          "aria-disabled": true,
          "aria-hidden": true,
          hidden: true,
          inert: true,
          role: "link",
          tabIndex: -1,
          dangerouslySetInnerHTML: { __html: "Replaced" },
          defaultValue: "x",
          defaultChecked: true,
        }),
      );
      const trigger = button();
      expect(trigger).toHaveAccessibleName(title);
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      for (const attribute of ["aria-label", "aria-labelledby", "aria-controls", "aria-pressed", "aria-disabled", "aria-hidden", "hidden", "inert", "role", "value", "checked"]) {
        expect(trigger, attribute).not.toHaveAttribute(attribute);
      }
      expect(trigger).not.toHaveAttribute("tabindex", "-1");
      expect(trigger).not.toHaveTextContent("Replaced");
    });
  });

  describe("where it works", () => {
    it("throws Base UI's error outside an Accordion, so the page breaks at once rather than quietly", () => {
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      expect(() => render(<AccordionItem title={title}>{words}</AccordionItem>)).toThrow(/Accordion/);
      error.mockRestore();
    });
  });

  describe("warnings", () => {
    it.each([
      ["an empty string", ""],
      ["only spaces", "   "],
    ])("warns when its title is %s, since its button would have no name", (_, blank) => {
      render(
        <Accordion>
          <AccordionItem title={blank}>{words}</AccordionItem>
        </Accordion>,
      );
      expect(screen.getByRole("button")).toBeInTheDocument();
      expect(takeWarnings()).toEqual([unnamedWarning]);
    });

    it("stays quiet with a title", () => {
      renderItem();
      expect(button()).toBeInTheDocument();
      expect(takeWarnings()).toEqual([]);
    });
  });

  describe("types", () => {
    it("requires a title and content", () => {
      expectTypeOf<{ title: string; children: string }>().toExtend<AccordionItemProps>();
      expectTypeOf<{ children: string }>().not.toExtend<AccordionItemProps>();
      expectTypeOf<{ title: string }>().not.toExtend<AccordionItemProps>();
    });

    it("rejects a title that renders nothing", () => {
      expectTypeOf<{ title: undefined; children: string }>().not.toExtend<AccordionItemProps>();
      expectTypeOf<{ title: null; children: string }>().not.toExtend<AccordionItemProps>();
      expectTypeOf<{ title: boolean; children: string }>().not.toExtend<AccordionItemProps>();
      expectTypeOf<{ title: ReactNode; children: string }>().not.toExtend<AccordionItemProps>();
    });

    it("takes its value as a string", () => {
      expectTypeOf<AccordionItemProps["value"]>().toEqualTypeOf<string | undefined>();
    });

    it("leaves out props that would rename the button, change its state, or hide it", () => {
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("aria-label");
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("aria-labelledby");
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("aria-expanded");
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("aria-controls");
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("aria-pressed");
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("aria-disabled");
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("aria-hidden");
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("hidden");
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("inert");
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("role");
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("tabIndex");
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("dangerouslySetInnerHTML");
      expectTypeOf<AccordionItemProps>().not.toHaveProperty("disabled");
    });

    it("types its ref for the button", () => {
      expectTypeOf<AccordionItemProps["ref"]>().toEqualTypeOf<Ref<HTMLButtonElement> | undefined>();
    });
  });
});
