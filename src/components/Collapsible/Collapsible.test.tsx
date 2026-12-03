import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import type { ReactNode, Ref } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, expectTypeOf, it, onTestFinished, vi } from "vitest";
import { takeWarnings } from "@tests/warnings";
import { Collapsible } from "@/components/Collapsible/Collapsible";
import type { CollapsibleProps } from "@/components/Collapsible/Collapsible";

/** Hyphenated attributes compile whatever the props type says, so this passes ones the type leaves out */
const extra = (attributes: Record<string, unknown>) => attributes as Partial<CollapsibleProps>;

const label = "Show salary details";
const words = "The range is set by the hiring team.";

const button = (name = label) => screen.getByRole("button", { name });

/** The panel: found by its words, which stay in the page while it's closed */
function panel() {
  const element = screen.getByText(words).closest<HTMLElement>(".collapsible__panel");
  expect(element).not.toBeNull();
  return element!;
}

const unnamedWarning =
  "[design-system] Collapsible: has no accessible name, so screen readers announce it without one. Give it a non-empty label; its button is named from it.";

function renderCollapsible(props: Partial<CollapsibleProps> = {}) {
  return render(
    <Collapsible label={label} {...props}>
      {words}
    </Collapsible>,
  );
}

describe("Collapsible", () => {
  describe("rendering", () => {
    it("renders a button named by its label, inside an outer div", () => {
      const { container } = renderCollapsible();
      const root = container.firstElementChild as HTMLElement;
      expect(root.tagName).toBe("DIV");
      expect(root).toHaveClass("collapsible");
      expect(root).toContainElement(button());
      expect(button()).toHaveAttribute("type", "button");
      expect(button()).toHaveClass("disclosure__trigger", "collapsible__trigger");
      expect(screen.getByText(label)).toHaveClass("disclosure__label");
    });

    it("draws a chevron, hidden from screen readers so the button's name is only its label", () => {
      renderCollapsible();
      const icon = button().querySelector("svg");
      expect(icon).toHaveClass("disclosure__icon");
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(icon).toHaveAttribute("focusable", "false");
      expect(icon).toHaveAttribute("stroke", "currentColor");
      expect(icon?.querySelector("path")).toHaveAttribute("d", "m9 18 6-6-6-6");
      expect(button()).toHaveAccessibleName(label);
    });

    it("is closed at first, with its content still in the page, hidden until found", () => {
      renderCollapsible();
      expect(button()).toHaveAttribute("aria-expanded", "false");
      expect(panel()).toHaveAttribute("hidden", "until-found");
      expect(panel()).toHaveClass("disclosure__panel", "collapsible__panel");
      expect(screen.getByText(words)).toHaveClass("collapsible__content");
    });

    it("points the button at its panel only while it's open", async () => {
      const user = userEvent.setup();
      renderCollapsible();
      expect(panel()).toHaveAttribute("id");
      expect(button()).not.toHaveAttribute("aria-controls");
      await user.click(button());
      expect(button()).toHaveAttribute("aria-controls", panel().id);
    });

    it("starts open with defaultOpen", () => {
      renderCollapsible({ defaultOpen: true });
      expect(button()).toHaveAttribute("aria-expanded", "true");
      expect(panel()).not.toHaveAttribute("hidden");
    });
  });

  describe("opening and closing", () => {
    it("opens and closes when its button is clicked", async () => {
      const user = userEvent.setup();
      renderCollapsible();
      await user.click(button());
      expect(button()).toHaveAttribute("aria-expanded", "true");
      expect(panel()).not.toHaveAttribute("hidden");
      await user.click(button());
      expect(button()).toHaveAttribute("aria-expanded", "false");
      expect(panel()).toHaveAttribute("hidden", "until-found");
    });

    it.each([
      ["Enter", "{Enter}"],
      ["Space", " "],
    ])("opens and closes with %s", async (_, key) => {
      const user = userEvent.setup();
      renderCollapsible();
      await user.tab();
      expect(button()).toHaveFocus();
      await user.keyboard(key);
      expect(button()).toHaveAttribute("aria-expanded", "true");
      await user.keyboard(key);
      expect(button()).toHaveAttribute("aria-expanded", "false");
    });

    it("calls onOpenChange with the new state each time", async () => {
      const onOpenChange = vi.fn();
      const user = userEvent.setup();
      renderCollapsible({ onOpenChange });
      await user.click(button());
      expect(onOpenChange).toHaveBeenLastCalledWith(true, expect.objectContaining({ reason: "trigger-press" }));
      await user.click(button());
      expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything());
      expect(onOpenChange).toHaveBeenCalledTimes(2);
    });

    it("can be controlled with open and onOpenChange", async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [open, setOpen] = useState(false);
        return (
          <>
            <Collapsible label={label} open={open} onOpenChange={setOpen}>
              {words}
            </Collapsible>
            <p>{open ? "Open" : "Closed"}</p>
          </>
        );
      }
      render(<Controlled />);
      expect(screen.getByText("Closed")).toBeInTheDocument();
      await user.click(button());
      expect(screen.getByText("Open")).toBeInTheDocument();
      expect(button()).toHaveAttribute("aria-expanded", "true");
    });

    it("stays as the page says when controlled, even when its button is pressed", async () => {
      const onOpenChange = vi.fn();
      const user = userEvent.setup();
      renderCollapsible({ open: false, onOpenChange });
      await user.click(button());
      expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
      expect(button()).toHaveAttribute("aria-expanded", "false");
    });

    it("opens when find-in-page finds words inside it", () => {
      const onOpenChange = vi.fn();
      renderCollapsible({ onOpenChange });
      expect(panel()).toHaveAttribute("hidden", "until-found");
      act(() => {
        fireEvent(panel(), new Event("beforematch", { bubbles: true }));
      });
      expect(button()).toHaveAttribute("aria-expanded", "true");
      expect(panel()).not.toHaveAttribute("hidden");
      expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    });

    it("doesn't submit a form around it", async () => {
      const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
      const user = userEvent.setup();
      render(
        <form onSubmit={(event) => onSubmit(event.nativeEvent as SubmitEvent)}>
          <Collapsible label={label}>{words}</Collapsible>
        </form>,
      );
      await user.click(button());
      expect(button()).toHaveAttribute("aria-expanded", "true");
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });

  describe("on the server", () => {
    it("puts the closed content's words in the server HTML, hidden", () => {
      const html = renderToString(<Collapsible label={label}>{words}</Collapsible>);
      const host = document.createElement("div");
      host.innerHTML = html;
      document.body.append(host);
      onTestFinished(() => host.remove());
      const serverPanel = host.querySelector(".collapsible__panel");
      expect(serverPanel).toHaveTextContent(words);
      expect(serverPanel).toHaveAttribute("hidden");
    });

    it("hydrates without errors, then hides the closed content until found", () => {
      const host = document.createElement("div");
      host.innerHTML = renderToString(<Collapsible label={label}>{words}</Collapsible>);
      document.body.append(host);
      onTestFinished(() => host.remove());
      const errors = vi.spyOn(console, "error");
      let root: ReturnType<typeof hydrateRoot> | undefined;
      act(() => {
        root = hydrateRoot(host, <Collapsible label={label}>{words}</Collapsible>);
      });
      onTestFinished(() => act(() => root?.unmount()));
      expect(errors).not.toHaveBeenCalled();
      expect(host.querySelector(".collapsible__panel")).toHaveAttribute("hidden", "until-found");
    });
  });

  describe("props", () => {
    it("puts className on the outer div only", () => {
      const { container } = renderCollapsible({ className: "mt-4" });
      expect(container.firstElementChild).toHaveClass("collapsible", "mt-4");
      expect(button()).not.toHaveClass("mt-4");
    });

    it("passes other props through to the button", () => {
      const onFocus = vi.fn();
      renderCollapsible({ id: "salary", title: "Salary", onFocus, ...extra({ "data-testid": "salary", "aria-describedby": "help" }) });
      expect(screen.getByTestId("salary")).toBe(button());
      expect(button()).toHaveAttribute("id", "salary");
      expect(button()).toHaveAttribute("title", "Salary");
      expect(button()).toHaveAttribute("aria-describedby", "help");
      act(() => button().focus());
      expect(onFocus).toHaveBeenCalledTimes(1);
    });

    it("forwards its ref to the button", () => {
      const ref = createRef<HTMLButtonElement>();
      renderCollapsible({ ref });
      expect(ref.current).toBe(button());
    });

    it("drops props passed anyway that would rename the button, change its state, or hide it", () => {
      renderCollapsible(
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
      expect(trigger).toHaveAccessibleName(label);
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      for (const attribute of ["aria-label", "aria-labelledby", "aria-controls", "aria-pressed", "aria-disabled", "aria-hidden", "hidden", "inert", "role", "value", "checked"]) {
        expect(trigger, attribute).not.toHaveAttribute(attribute);
      }
      expect(trigger).not.toHaveAttribute("tabindex", "-1");
      expect(trigger).not.toHaveTextContent("Replaced");
    });
  });

  describe("warnings", () => {
    it.each([
      ["an empty string", ""],
      ["only spaces", "   "],
    ])("warns when its label is %s, since its button would have no name", (_, blank) => {
      render(<Collapsible label={blank}>{words}</Collapsible>);
      expect(screen.getByRole("button")).toBeInTheDocument();
      expect(takeWarnings()).toEqual([unnamedWarning]);
    });

    it("stays quiet with a label, including the number 0", () => {
      render(
        <>
          <Collapsible label={label}>{words}</Collapsible>
          <Collapsible label={0}>Zero</Collapsible>
        </>,
      );
      expect(button("0")).toBeInTheDocument();
      expect(takeWarnings()).toEqual([]);
    });
  });

  describe("types", () => {
    it("requires a label and content", () => {
      expectTypeOf<{ label: string; children: string }>().toExtend<CollapsibleProps>();
      expectTypeOf<{ children: string }>().not.toExtend<CollapsibleProps>();
      expectTypeOf<{ label: string }>().not.toExtend<CollapsibleProps>();
    });

    it("rejects a label that renders nothing", () => {
      expectTypeOf<{ label: undefined; children: string }>().not.toExtend<CollapsibleProps>();
      expectTypeOf<{ label: null; children: string }>().not.toExtend<CollapsibleProps>();
      expectTypeOf<{ label: boolean; children: string }>().not.toExtend<CollapsibleProps>();
      expectTypeOf<{ label: ReactNode; children: string }>().not.toExtend<CollapsibleProps>();
    });

    it("leaves out props that would rename the button, change its state, or hide it", () => {
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("aria-label");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("aria-labelledby");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("aria-expanded");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("aria-controls");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("aria-pressed");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("aria-disabled");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("aria-hidden");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("hidden");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("inert");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("role");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("tabIndex");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("dangerouslySetInnerHTML");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("defaultValue");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("defaultChecked");
    });

    it("has no disabled, type, or form props: it isn't a form button", () => {
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("disabled");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("type");
      expectTypeOf<CollapsibleProps>().not.toHaveProperty("form");
    });

    it("types its ref for the button", () => {
      expectTypeOf<CollapsibleProps["ref"]>().toEqualTypeOf<Ref<HTMLButtonElement> | undefined>();
    });
  });
});
