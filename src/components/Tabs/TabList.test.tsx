import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { Ref } from "react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { takeWarnings } from "@tests/warnings";
import { Tab } from "@/components/Tabs/Tab";
import { TabList } from "@/components/Tabs/TabList";
import type { TabListProps } from "@/components/Tabs/TabList";
import { TabPanel } from "@/components/Tabs/TabPanel";
import { Tabs } from "@/components/Tabs/Tabs";

/** Hyphenated attributes compile whatever the props type says, so this passes ones the type leaves out */
const extra = (attributes: Record<string, unknown>) => attributes as Partial<TabListProps>;

/** Two tabs in a list with the given props, inside the Tabs every TabList needs */
function renderList(props: Partial<TabListProps> = { "aria-label": "Application" }) {
  return render(
    <>
      <h2 id="application-heading">Application</h2>
      <Tabs>
        <TabList {...(props as TabListProps)}>
          <Tab value="overview">Overview</Tab>
          <Tab value="notes">Notes</Tab>
        </TabList>
        <TabPanel value="overview">Senior product designer.</TabPanel>
        <TabPanel value="notes">Call on Friday.</TabPanel>
      </Tabs>
    </>,
  );
}

const list = () => screen.getByRole("tablist");

const unnamedWarning =
  "[design-system] TabList: has no accessible name, so screen readers announce it without one. Pass a non-empty aria-label, or aria-labelledby with the id of a visible heading.";

describe("TabList", () => {
  describe("rendering", () => {
    it("renders the row with the tablist role, holding the tabs", () => {
      renderList();
      expect(list().tagName).toBe("DIV");
      expect(list()).toHaveClass("tabs__list");
      expect(list()).toContainElement(screen.getByRole("tab", { name: "Notes" }));
    });

    it("is named by its aria-label", () => {
      renderList({ "aria-label": "Application" });
      expect(list()).toHaveAccessibleName("Application");
    });

    it("is named by a visible heading through aria-labelledby", () => {
      renderList({ "aria-labelledby": "application-heading" });
      expect(list()).toHaveAccessibleName("Application");
    });

    it("never says it's vertical: Left and Right are its keys", () => {
      renderList();
      expect(list()).toHaveAccessibleName("Application");
      expect(list()).not.toHaveAttribute("aria-orientation");
    });
  });

  describe("props", () => {
    it("puts className on the row", () => {
      renderList({ "aria-label": "Application", className: "mt-4" });
      expect(list()).toHaveClass("tabs__list", "mt-4");
    });

    it("passes other props through to the row", async () => {
      const onKeyDown = vi.fn();
      const user = userEvent.setup();
      renderList({ "aria-label": "Application", id: "application-tabs", onKeyDown, ...extra({ "data-testid": "row" }) });
      expect(screen.getByTestId("row")).toBe(list());
      expect(list()).toHaveAttribute("id", "application-tabs");
      await user.tab();
      await user.keyboard("{ArrowRight}");
      expect(onKeyDown).toHaveBeenCalled();
    });

    it("forwards its ref to the row", () => {
      const ref = createRef<HTMLDivElement>();
      renderList({ "aria-label": "Application", ref });
      expect(list()).toBeInTheDocument();
      expect(ref.current).toBe(list());
    });

    it("drops a role, aria-orientation, or tabIndex passed anyway", async () => {
      const user = userEvent.setup();
      renderList({ "aria-label": "Application", ...extra({ role: "menu", "aria-orientation": "vertical", tabIndex: 0 }) });
      expect(list()).toHaveAttribute("role", "tablist");
      expect(list()).not.toHaveAttribute("aria-orientation");
      expect(list()).not.toHaveAttribute("tabindex");
      await user.tab();
      expect(screen.getByRole("tab", { name: "Overview" })).toHaveFocus();
    });
  });

  describe("warnings", () => {
    it.each([
      ["an empty aria-label", { "aria-label": "" }],
      ["an aria-label of only spaces", { "aria-label": "   " }],
      ["an empty aria-labelledby", { "aria-labelledby": "" }],
    ])("warns with %s, since the list would have no name", (_, props) => {
      renderList(props);
      expect(list()).toBeInTheDocument();
      expect(takeWarnings()).toEqual([unnamedWarning]);
    });

    it("stays quiet with a name", () => {
      renderList({ "aria-labelledby": "application-heading" });
      expect(list()).toBeInTheDocument();
      expect(takeWarnings()).toEqual([]);
    });
  });

  describe("types", () => {
    it("requires an aria-label or an aria-labelledby", () => {
      expectTypeOf<{ "aria-label": string; children: string }>().toExtend<TabListProps>();
      expectTypeOf<{ "aria-labelledby": string; children: string }>().toExtend<TabListProps>();
      expectTypeOf<{ "aria-label": string; "aria-labelledby": string; children: string }>().toExtend<TabListProps>();
      expectTypeOf<{ children: string }>().not.toExtend<TabListProps>();
    });

    it("requires its tabs", () => {
      expectTypeOf<{ "aria-label": string }>().not.toExtend<TabListProps>();
    });

    it("leaves out role, aria-orientation, and tabIndex", () => {
      expectTypeOf<TabListProps>().not.toHaveProperty("role");
      expectTypeOf<TabListProps>().not.toHaveProperty("aria-orientation");
      expectTypeOf<TabListProps>().not.toHaveProperty("tabIndex");
    });

    it("types its ref for the row", () => {
      expectTypeOf<TabListProps["ref"]>().toEqualTypeOf<Ref<HTMLDivElement> | undefined>();
    });
  });
});
