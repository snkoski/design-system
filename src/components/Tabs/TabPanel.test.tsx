import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ReactNode, Ref } from "react";
import { describe, expect, expectTypeOf, it } from "vitest";
import { Tab } from "@/components/Tabs/Tab";
import { TabList } from "@/components/Tabs/TabList";
import { TabPanel } from "@/components/Tabs/TabPanel";
import type { TabPanelProps } from "@/components/Tabs/TabPanel";
import { Tabs } from "@/components/Tabs/Tabs";

/** Hyphenated attributes compile whatever the props type says, so this passes ones the type leaves out */
const extra = (attributes: Record<string, unknown>) => attributes as Partial<TabPanelProps>;

const words = "Call with the hiring manager on Friday.";

/** A "Notes" panel with the given props, its tab selected unless `defaultValue` says otherwise */
function renderPanel(props: Partial<TabPanelProps> = {}, defaultValue = "notes") {
  return render(
    <Tabs defaultValue={defaultValue}>
      <TabList aria-label="Application">
        <Tab value="overview">Overview</Tab>
        <Tab value="notes">Notes</Tab>
      </TabList>
      <TabPanel value="overview">Senior product designer.</TabPanel>
      <TabPanel value="notes" {...props}>
        {words}
      </TabPanel>
    </Tabs>,
  );
}

const panel = () => {
  const element = screen.getByText(words).closest<HTMLElement>(".tabs__panel");
  expect(element).not.toBeNull();
  return element!;
};

describe("TabPanel", () => {
  describe("rendering", () => {
    it("renders a div with the tabpanel role, named by its tab", () => {
      renderPanel();
      const shown = screen.getByRole("tabpanel");
      expect(shown).toBe(panel());
      expect(shown.tagName).toBe("DIV");
      expect(shown).toHaveAccessibleName("Notes");
      expect(shown).toHaveAttribute("aria-labelledby", screen.getByRole("tab", { name: "Notes" }).id);
    });

    it("is a Tab stop while shown, so a panel with nothing focusable can still be reached", () => {
      renderPanel();
      expect(panel()).toHaveAttribute("tabindex", "0");
    });

    it("stays in the page while its tab isn't selected: hidden, inert, and out of the Tab order", () => {
      renderPanel({}, "overview");
      expect(panel()).toHaveTextContent(words);
      expect(panel()).toHaveAttribute("hidden");
      expect(panel()).toHaveAttribute("inert");
      expect(panel()).toHaveAttribute("tabindex", "-1");
    });

    it("shows when its tab is selected", async () => {
      const user = userEvent.setup();
      renderPanel({}, "overview");
      await user.click(screen.getByRole("tab", { name: "Notes" }));
      expect(panel()).not.toHaveAttribute("hidden");
      expect(panel()).not.toHaveAttribute("inert");
    });
  });

  describe("props", () => {
    it("puts className on the panel", () => {
      renderPanel({ className: "mt-4" });
      expect(panel()).toHaveClass("tabs__panel", "mt-4");
    });

    it("passes other props through to the panel", () => {
      renderPanel({ title: "Notes", ...extra({ "data-testid": "notes", "aria-describedby": "help" }) });
      expect(screen.getByTestId("notes")).toBe(panel());
      expect(panel()).toHaveAttribute("title", "Notes");
      expect(panel()).toHaveAttribute("aria-describedby", "help");
    });

    it("forwards its ref to the panel", () => {
      const ref = createRef<HTMLDivElement>();
      renderPanel({ ref });
      expect(panel()).toBeInTheDocument();
      expect(ref.current).toBe(panel());
    });

    it("drops props passed anyway that would rename it, hide it, change its Tab stop, or cut it off from its tab", () => {
      renderPanel(
        extra({
          role: "region",
          hidden: true,
          inert: true,
          tabIndex: -1,
          "aria-label": "Something else",
          "aria-labelledby": "elsewhere",
          "aria-hidden": true,
          id: "notes-panel",
        }),
      );
      const shown = panel();
      expect(shown).toHaveAttribute("role", "tabpanel");
      expect(shown).toHaveAccessibleName("Notes");
      expect(shown).toHaveAttribute("tabindex", "0");
      for (const attribute of ["hidden", "inert", "aria-label", "aria-hidden"]) expect(shown, attribute).not.toHaveAttribute(attribute);
      expect(shown).not.toHaveAttribute("id", "notes-panel");
      expect(screen.getByRole("tab", { name: "Notes" })).toHaveAttribute("aria-controls", shown.id);
    });
  });

  describe("types", () => {
    it("requires a value and content", () => {
      expectTypeOf<{ value: string; children: string }>().toExtend<TabPanelProps>();
      expectTypeOf<{ children: string }>().not.toExtend<TabPanelProps>();
      expectTypeOf<{ value: string }>().not.toExtend<TabPanelProps>();
      expectTypeOf<TabPanelProps["children"]>().toEqualTypeOf<ReactNode>();
    });

    it("leaves out props that would rename it, hide it, change its Tab stop, or cut it off from its tab", () => {
      expectTypeOf<TabPanelProps>().not.toHaveProperty("role");
      expectTypeOf<TabPanelProps>().not.toHaveProperty("hidden");
      expectTypeOf<TabPanelProps>().not.toHaveProperty("inert");
      expectTypeOf<TabPanelProps>().not.toHaveProperty("tabIndex");
      expectTypeOf<TabPanelProps>().not.toHaveProperty("aria-label");
      expectTypeOf<TabPanelProps>().not.toHaveProperty("aria-labelledby");
      expectTypeOf<TabPanelProps>().not.toHaveProperty("aria-hidden");
      expectTypeOf<TabPanelProps>().not.toHaveProperty("id");
    });

    it("types its ref for the panel", () => {
      expectTypeOf<TabPanelProps["ref"]>().toEqualTypeOf<Ref<HTMLDivElement> | undefined>();
    });
  });
});
