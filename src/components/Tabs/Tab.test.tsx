import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ReactNode, Ref } from "react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { takeWarnings } from "@tests/warnings";
import { Badge } from "@/components/Badge";
import { Tab } from "@/components/Tabs/Tab";
import type { TabProps } from "@/components/Tabs/Tab";
import { TabList } from "@/components/Tabs/TabList";
import { TabPanel } from "@/components/Tabs/TabPanel";
import { Tabs } from "@/components/Tabs/Tabs";

/** Hyphenated attributes compile whatever the props type says, so this passes ones the type leaves out */
const extra = (attributes: Record<string, unknown>) => attributes as Partial<TabProps>;

const words = "Call with the hiring manager on Friday.";

/** A "Notes" tab with the given props, after an "Overview" tab, inside the Tabs every Tab needs */
function renderTab(props: Partial<TabProps> = {}, label: TabProps["children"] = "Notes") {
  return render(
    <Tabs>
      <TabList aria-label="Application">
        <Tab value="overview">Overview</Tab>
        <Tab value="notes" {...props}>
          {label}
        </Tab>
      </TabList>
      <TabPanel value="overview">Senior product designer.</TabPanel>
      <TabPanel value="notes">{words}</TabPanel>
    </Tabs>,
  );
}

const notesTab = () => screen.getByRole("tab", { name: "Notes" });

const unnamedWarning =
  "[design-system] Tab: has no accessible name, so screen readers announce it without one. Give it a non-empty label; the tab is named from it.";

describe("Tab", () => {
  describe("rendering", () => {
    it("renders a button with the tab role, named by its label", () => {
      renderTab();
      const tab = notesTab();
      expect(tab.tagName).toBe("BUTTON");
      expect(tab).toHaveAttribute("type", "button");
      expect(tab).toHaveClass("tabs__tab");
      expect(tab).toHaveAccessibleName("Notes");
    });

    it("wraps its label in the label span", () => {
      renderTab();
      expect(screen.getByText("Notes")).toHaveClass("tabs__label");
      expect(notesTab()).toContainElement(screen.getByText("Notes"));
    });

    it("can hold a Badge with a count, read as part of its name", () => {
      renderTab({}, <>Notes <Badge>3</Badge></>);
      const tab = screen.getByRole("tab", { name: "Notes 3" });
      expect(tab.querySelector(".tabs__label .badge")).toHaveTextContent("3");
    });

    it("says whether it's selected, and always points at its own panel, which stays in the page", async () => {
      const user = userEvent.setup();
      renderTab();
      const panel = screen.getByText(words);
      expect(panel.id).not.toBe("");
      expect(notesTab()).toHaveAttribute("aria-selected", "false");
      expect(notesTab()).toHaveAttribute("aria-controls", panel.id);
      await user.click(notesTab());
      expect(notesTab()).toHaveAttribute("aria-selected", "true");
      expect(notesTab()).toHaveAttribute("aria-controls", panel.id);
    });

    it("never puts a value attribute on its button", () => {
      renderTab();
      expect(notesTab()).toHaveAttribute("type", "button");
      expect(notesTab()).not.toHaveAttribute("value");
    });
  });

  describe("disabled", () => {
    it("is announced as unavailable, stays focusable, and can't be selected", async () => {
      const user = userEvent.setup();
      renderTab({ disabled: true });
      const tab = notesTab();
      expect(tab).toHaveAttribute("aria-disabled", "true");
      expect(tab).not.toBeDisabled();
      await user.click(tab);
      expect(tab).toHaveAttribute("aria-selected", "false");
      tab.focus();
      expect(tab).toHaveFocus();
    });
  });

  describe("scrolling into view", () => {
    it("scrolls a clicked tab into view, nearest on both axes, and still calls a page's onClick", async () => {
      const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
      const onClick = vi.fn();
      const user = userEvent.setup();
      renderTab({ onClick });
      await user.click(notesTab());
      expect(notesTab()).toHaveAttribute("aria-selected", "true");
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(scroll).toHaveBeenCalledTimes(1);
      expect(scroll.mock.contexts[0]).toBe(notesTab());
      expect(scroll).toHaveBeenCalledWith({ block: "nearest", inline: "nearest", behavior: "instant" });
    });

    it("doesn't scroll a disabled tab that's clicked", async () => {
      const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
      const onClick = vi.fn();
      const user = userEvent.setup();
      renderTab({ disabled: true, onClick });
      await user.click(notesTab());
      expect(notesTab()).toHaveAttribute("aria-disabled", "true");
      expect(scroll).not.toHaveBeenCalled();
    });
  });

  describe("props", () => {
    it("puts className on its button", () => {
      renderTab({ className: "mt-4" });
      expect(notesTab()).toHaveClass("tabs__tab", "mt-4");
    });

    it("passes other props through to the button, and a page's id still names the panel", async () => {
      const onFocus = vi.fn();
      const user = userEvent.setup();
      renderTab({ id: "notes-tab", title: "Notes", onFocus, ...extra({ "data-testid": "notes", "aria-describedby": "help" }) });
      expect(screen.getByTestId("notes")).toBe(notesTab());
      expect(notesTab()).toHaveAttribute("id", "notes-tab");
      expect(notesTab()).toHaveAttribute("title", "Notes");
      expect(notesTab()).toHaveAttribute("aria-describedby", "help");
      await user.click(notesTab());
      expect(onFocus).toHaveBeenCalled();
      expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", "notes-tab");
    });

    it("forwards its ref to the button", () => {
      const ref = createRef<HTMLButtonElement>();
      renderTab({ ref });
      expect(notesTab()).toBeInTheDocument();
      expect(ref.current).toBe(notesTab());
    });

    it("drops props passed anyway that would rename it, change its state, or hide it", () => {
      renderTab(
        extra({
          "aria-label": "Something else",
          "aria-labelledby": "elsewhere",
          "aria-selected": true,
          "aria-controls": "elsewhere",
          "aria-disabled": true,
          "aria-hidden": true,
          "aria-pressed": true,
          "aria-expanded": true,
          "aria-checked": true,
          hidden: true,
          inert: true,
          role: "link",
          tabIndex: 5,
          dangerouslySetInnerHTML: { __html: "Replaced" },
          autoFocus: true,
          defaultValue: "x",
          defaultChecked: true,
          type: "submit",
        }),
      );
      const tab = notesTab();
      expect(tab).toHaveAccessibleName("Notes");
      expect(tab).toHaveAttribute("aria-selected", "false");
      expect(tab).toHaveAttribute("aria-disabled", "false");
      expect(tab).toHaveAttribute("type", "button");
      expect(tab).toHaveAttribute("tabindex", "-1");
      expect(tab).toHaveAttribute("aria-controls", screen.getByText(words).id);
      for (const attribute of ["aria-label", "aria-labelledby", "aria-hidden", "aria-pressed", "aria-expanded", "aria-checked", "hidden", "inert", "value", "checked"]) {
        expect(tab, attribute).not.toHaveAttribute(attribute);
      }
      expect(tab).not.toHaveFocus();
      expect(tab).toHaveTextContent("Notes");
    });
  });

  describe("warnings", () => {
    it.each([
      ["an empty string", ""],
      ["only spaces", "   "],
    ])("warns when its label is %s, since the tab would have no name", (_, blank) => {
      renderTab({}, blank);
      expect(screen.getAllByRole("tab")).toHaveLength(2);
      expect(takeWarnings()).toEqual([unnamedWarning]);
    });

    it("stays quiet with a label", () => {
      renderTab();
      expect(notesTab()).toBeInTheDocument();
      expect(takeWarnings()).toEqual([]);
    });
  });

  describe("types", () => {
    it("requires a value and a label", () => {
      expectTypeOf<{ value: string; children: string }>().toExtend<TabProps>();
      expectTypeOf<{ children: string }>().not.toExtend<TabProps>();
      expectTypeOf<{ value: string }>().not.toExtend<TabProps>();
    });

    it("rejects a label that renders nothing", () => {
      expectTypeOf<{ value: string; children: undefined }>().not.toExtend<TabProps>();
      expectTypeOf<{ value: string; children: null }>().not.toExtend<TabProps>();
      expectTypeOf<{ value: string; children: boolean }>().not.toExtend<TabProps>();
      expectTypeOf<{ value: string; children: ReactNode }>().not.toExtend<TabProps>();
    });

    it("leaves out props that would rename it, change its state, or hide it", () => {
      expectTypeOf<TabProps>().not.toHaveProperty("aria-label");
      expectTypeOf<TabProps>().not.toHaveProperty("aria-labelledby");
      expectTypeOf<TabProps>().not.toHaveProperty("aria-selected");
      expectTypeOf<TabProps>().not.toHaveProperty("aria-controls");
      expectTypeOf<TabProps>().not.toHaveProperty("aria-disabled");
      expectTypeOf<TabProps>().not.toHaveProperty("aria-hidden");
      expectTypeOf<TabProps>().not.toHaveProperty("aria-pressed");
      expectTypeOf<TabProps>().not.toHaveProperty("aria-expanded");
      expectTypeOf<TabProps>().not.toHaveProperty("aria-checked");
      expectTypeOf<TabProps>().not.toHaveProperty("hidden");
      expectTypeOf<TabProps>().not.toHaveProperty("inert");
      expectTypeOf<TabProps>().not.toHaveProperty("role");
      expectTypeOf<TabProps>().not.toHaveProperty("tabIndex");
      expectTypeOf<TabProps>().not.toHaveProperty("dangerouslySetInnerHTML");
      expectTypeOf<TabProps>().not.toHaveProperty("autoFocus");
      expectTypeOf<TabProps>().not.toHaveProperty("defaultChecked");
      expectTypeOf<TabProps>().not.toHaveProperty("defaultValue");
    });

    it("takes its value as a string", () => {
      expectTypeOf<TabProps["value"]>().toEqualTypeOf<string>();
    });

    it("types its ref for the button", () => {
      expectTypeOf<TabProps["ref"]>().toEqualTypeOf<Ref<HTMLButtonElement> | undefined>();
    });
  });
});
