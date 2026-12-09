import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import type { Ref } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, expectTypeOf, it, onTestFinished, vi } from "vitest";
import { takeWarnings } from "@tests/warnings";
import { Tab } from "@/components/Tabs/Tab";
import { TabList } from "@/components/Tabs/TabList";
import { TabPanel } from "@/components/Tabs/TabPanel";
import { Tabs } from "@/components/Tabs/Tabs";
import type { TabsProps } from "@/components/Tabs/Tabs";

/** Hyphenated attributes compile whatever the props type says, so this passes ones the type leaves out */
const extra = (attributes: Record<string, unknown>) => attributes as Partial<TabsProps>;

const SECTIONS = [
  { value: "overview", label: "Overview", words: "Senior product designer, applied Nov 12, 2026." },
  { value: "notes", label: "Notes", words: "Call with the hiring manager on Friday." },
  { value: "files", label: "Files", words: "Resume and cover letter." },
];

type Section = (typeof SECTIONS)[number];

/** A job application's tabs: the sections given (all three by default), with any `disabled` values disabled */
function Application({
  sections = SECTIONS,
  disabled = [],
  ...props
}: Partial<TabsProps> & { sections?: Section[]; disabled?: string[] }) {
  return (
    <Tabs {...props}>
      <TabList aria-label="Application">
        {sections.map((section) => (
          <Tab key={section.value} value={section.value} disabled={disabled.includes(section.value)}>
            {section.label}
          </Tab>
        ))}
      </TabList>
      {sections.map((section) => (
        <TabPanel key={section.value} value={section.value}>
          {section.words}
        </TabPanel>
      ))}
    </Tabs>
  );
}

const tab = (name: string) => screen.getByRole("tab", { name });
const selected = () => screen.getAllByRole("tab").filter((element) => element.getAttribute("aria-selected") === "true");
/** The panel holding these words, shown or hidden */
const panelOf = (words: string) => {
  const element = screen.getByText(words).closest<HTMLElement>(".tabs__panel");
  expect(element).not.toBeNull();
  return element!;
};

const [overview, notes, files] = SECTIONS as [Section, Section, Section];

const missingWarning = (value: string) =>
  `[design-system] Tabs: defaultValue "${value}" matches no tab when it first renders, so it shows the first tab instead. Render that tab from the start, or control the value.`;

describe("Tabs", () => {
  describe("rendering", () => {
    it("renders a tab list and the panels inside an outer div", () => {
      const { container } = render(<Application />);
      const root = container.firstElementChild as HTMLElement;
      expect(root.tagName).toBe("DIV");
      expect(root).toHaveClass("tabs");
      expect(root).toContainElement(screen.getByRole("tablist", { name: "Application" }));
      expect(screen.getAllByRole("tab")).toHaveLength(3);
      expect(root.querySelectorAll(".tabs__panel")).toHaveLength(3);
    });

    it("selects the first tab when nothing says otherwise, and shows its panel", () => {
      render(<Application />);
      expect(selected()).toEqual([tab("Overview")]);
      expect(panelOf(overview.words)).toBeVisible();
      expect(panelOf(overview.words)).not.toHaveAttribute("hidden");
    });

    it("selects the tab named by defaultValue", () => {
      render(<Application defaultValue="notes" />);
      expect(selected()).toEqual([tab("Notes")]);
      expect(panelOf(notes.words)).not.toHaveAttribute("hidden");
    });

    it("keeps every panel in the page, hiding the ones whose tab isn't selected", () => {
      render(<Application />);
      for (const { words } of [notes, files]) {
        expect(panelOf(words)).toHaveAttribute("hidden");
        expect(panelOf(words)).toHaveAttribute("inert");
      }
    });

    it("selects the first tab that isn't disabled when nothing says otherwise", () => {
      render(<Application disabled={["overview"]} />);
      expect(selected()).toEqual([tab("Notes")]);
    });

    it("keeps a defaultValue that names a disabled tab, so it can show a tab that can't be chosen again", () => {
      render(<Application defaultValue="notes" disabled={["notes"]} />);
      expect(selected()).toEqual([tab("Notes")]);
      expect(tab("Notes")).toHaveAttribute("aria-disabled", "true");
      expect(takeWarnings()).toEqual([]);
    });
  });

  describe("switching", () => {
    it("shows a tab's panel and hides the last one when the tab is clicked", async () => {
      const user = userEvent.setup();
      render(<Application />);
      await user.click(tab("Files"));
      expect(selected()).toEqual([tab("Files")]);
      expect(panelOf(files.words)).not.toHaveAttribute("hidden");
      expect(panelOf(overview.words)).toHaveAttribute("hidden");
    });

    it("selects as the arrow keys move, wrapping at both ends", async () => {
      const user = userEvent.setup();
      render(<Application />);
      await user.tab();
      expect(tab("Overview")).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(tab("Notes")).toHaveFocus();
      expect(selected()).toEqual([tab("Notes")]);
      expect(panelOf(notes.words)).not.toHaveAttribute("hidden");
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(tab("Overview")).toHaveFocus();
      expect(selected()).toEqual([tab("Overview")]);
      await user.keyboard("{ArrowLeft}");
      expect(tab("Files")).toHaveFocus();
      expect(selected()).toEqual([tab("Files")]);
    });

    it("goes to the first and last tabs with Home and End", async () => {
      const user = userEvent.setup();
      render(<Application defaultValue="notes" />);
      await user.tab();
      await user.keyboard("{End}");
      expect(tab("Files")).toHaveFocus();
      expect(selected()).toEqual([tab("Files")]);
      await user.keyboard("{Home}");
      expect(tab("Overview")).toHaveFocus();
      expect(selected()).toEqual([tab("Overview")]);
    });

    it("leaves Up and Down to the page", async () => {
      const user = userEvent.setup();
      render(<Application />);
      await user.tab();
      await user.keyboard("{ArrowDown}{ArrowUp}");
      expect(tab("Overview")).toHaveFocus();
      expect(selected()).toEqual([tab("Overview")]);
    });

    it("keeps what's typed in a hidden panel's field when its tab comes back", async () => {
      const user = userEvent.setup();
      render(
        <Tabs>
          <TabList aria-label="Application">
            <Tab value="notes">Notes</Tab>
            <Tab value="files">Files</Tab>
          </TabList>
          <TabPanel value="notes">
            <label>
              Note <input />
            </label>
          </TabPanel>
          <TabPanel value="files">Resume and cover letter.</TabPanel>
        </Tabs>,
      );
      await user.type(screen.getByRole("textbox", { name: "Note" }), "Ask about the team");
      await user.click(tab("Files"));
      await user.click(tab("Notes"));
      expect(screen.getByRole("textbox", { name: "Note" })).toHaveValue("Ask about the team");
    });
  });

  describe("the Tab order", () => {
    it("is one Tab stop for the tabs, on the selected one, then the panel, then what's inside it", async () => {
      const user = userEvent.setup();
      render(
        <>
          <button type="button">Before</button>
          <Tabs defaultValue="notes">
            <TabList aria-label="Application">
              <Tab value="overview">Overview</Tab>
              <Tab value="notes">Notes</Tab>
            </TabList>
            <TabPanel value="overview">Senior product designer.</TabPanel>
            <TabPanel value="notes">
              Call on Friday. <a href="#calendar">Open the calendar</a>
            </TabPanel>
          </Tabs>
        </>,
      );
      await user.tab();
      expect(screen.getByRole("button", { name: "Before" })).toHaveFocus();
      await user.tab();
      expect(tab("Notes")).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("tabpanel")).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("link", { name: "Open the calendar" })).toHaveFocus();
    });
  });

  describe("disabled tabs", () => {
    it("lets the arrow keys reach a disabled tab without selecting it", async () => {
      const user = userEvent.setup();
      render(<Application disabled={["notes"]} />);
      await user.tab();
      await user.keyboard("{ArrowRight}");
      expect(tab("Notes")).toHaveFocus();
      expect(selected()).toEqual([tab("Overview")]);
      await user.keyboard("{Enter}");
      await user.keyboard(" ");
      expect(selected()).toEqual([tab("Overview")]);
    });

    it("never selects a disabled tab on a click", async () => {
      const user = userEvent.setup();
      render(<Application disabled={["notes"]} />);
      await user.click(tab("Notes"));
      expect(selected()).toEqual([tab("Overview")]);
      expect(panelOf(notes.words)).toHaveAttribute("hidden");
    });

    it("keeps a selected, disabled tab as the Tab stop, so the tabs stay in the Tab order", async () => {
      const user = userEvent.setup();
      render(<Application defaultValue="notes" disabled={["notes"]} />);
      await user.tab();
      expect(tab("Notes")).toHaveFocus();
    });
  });

  describe("controlled", () => {
    it("shows the tab in value, and changes only when the page updates it", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      const { rerender } = render(<Application value="notes" onValueChange={onValueChange} />);
      expect(selected()).toEqual([tab("Notes")]);
      await user.click(tab("Files"));
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange.mock.calls[0]?.[0]).toBe("files");
      expect(selected()).toEqual([tab("Notes")]);
      rerender(<Application value="files" onValueChange={onValueChange} />);
      expect(selected()).toEqual([tab("Files")]);
      expect(panelOf(files.words)).not.toHaveAttribute("hidden");
    });

    it("calls onValueChange once per click, even when the page turns the change down", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(<Application value="overview" onValueChange={onValueChange} />);
      await user.click(tab("Files"));
      expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(["files"]);
      expect(selected()).toEqual([tab("Overview")]);
    });

    it("asks again when a tab the page turned down is clicked later", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(<Application value="overview" onValueChange={onValueChange} />);
      await user.tab();
      await user.keyboard("{ArrowRight}");
      expect(tab("Notes")).toHaveFocus();
      expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(["notes"]);
      await user.click(tab("Notes"));
      expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(["notes", "notes"]);
    });

    it("works with the page's own state", async () => {
      const user = userEvent.setup();
      function Page() {
        const [value, setValue] = useState("overview");
        return (
          <>
            <p>Showing {value}</p>
            <Application value={value} onValueChange={setValue} />
          </>
        );
      }
      render(<Page />);
      await user.click(tab("Files"));
      expect(screen.getByText("Showing files")).toBeInTheDocument();
      expect(selected()).toEqual([tab("Files")]);
    });

    it("selects nothing for a value that matches no tab, and keeps the first tab as the Tab stop", async () => {
      const user = userEvent.setup();
      render(<Application value="archive" />);
      expect(screen.getAllByRole("tab")).toHaveLength(3);
      expect(selected()).toEqual([]);
      await user.tab();
      expect(tab("Overview")).toHaveFocus();
    });

    it("never moves off a selected tab that becomes disabled", () => {
      const onValueChange = vi.fn();
      const { rerender } = render(<Application value="notes" onValueChange={onValueChange} />);
      rerender(<Application value="notes" onValueChange={onValueChange} disabled={["notes"]} />);
      expect(selected()).toEqual([tab("Notes")]);
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe("onValueChange", () => {
    const reasons = (onValueChange: ReturnType<typeof vi.fn>) =>
      onValueChange.mock.calls.map(([value, details]) => `${String(value)} ${(details as { reason: string }).reason}`);

    it('reports a person\'s choice with the reason "none"', async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(<Application defaultValue="overview" onValueChange={onValueChange} />);
      await user.click(tab("Notes"));
      expect(reasons(onValueChange)).toEqual(["notes none"]);
    });

    it('reports the first tab, on mount, with the reason "initial" when there\'s no defaultValue', () => {
      const onValueChange = vi.fn();
      render(<Application onValueChange={onValueChange} />);
      expect(reasons(onValueChange)).toEqual(["overview initial"]);
    });

    it('reports nothing on mount when defaultValue matches a tab', () => {
      const onValueChange = vi.fn();
      render(<Application defaultValue="notes" onValueChange={onValueChange} />);
      expect(selected()).toEqual([tab("Notes")]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('reports the next tab with the reason "disabled" when the selected one becomes disabled', () => {
      const onValueChange = vi.fn();
      const { rerender } = render(<Application defaultValue="notes" onValueChange={onValueChange} />);
      rerender(<Application defaultValue="notes" onValueChange={onValueChange} disabled={["notes"]} />);
      expect(selected()).toEqual([tab("Overview")]);
      expect(reasons(onValueChange)).toEqual(["overview disabled"]);
    });

    it('reports the next tab with the reason "missing" when the selected one is removed', () => {
      const onValueChange = vi.fn();
      const { rerender } = render(<Application defaultValue="notes" onValueChange={onValueChange} />);
      rerender(<Application defaultValue="notes" onValueChange={onValueChange} sections={[overview, files]} />);
      expect(selected()).toEqual([tab("Overview")]);
      expect(reasons(onValueChange)).toEqual(["overview missing"]);
    });

    it("is never called with null, and leaves nothing selected once every tab is disabled, until a tab comes back and is picked", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      const { rerender } = render(<Application defaultValue="notes" onValueChange={onValueChange} />);
      rerender(<Application defaultValue="notes" onValueChange={onValueChange} disabled={["overview", "notes", "files"]} />);
      expect(screen.getAllByRole("tab")).toHaveLength(3);
      expect(onValueChange.mock.calls.every(([value]) => value !== null)).toBe(true);
      rerender(<Application defaultValue="notes" onValueChange={onValueChange} />);
      expect(selected()).toEqual([]);
      await user.click(tab("Files"));
      expect(selected()).toEqual([tab("Files")]);
      expect(reasons(onValueChange).at(-1)).toBe("files none");
    });
  });

  describe("on the server", () => {
    it("puts every panel's words in the server HTML, the hidden ones hidden and inert", () => {
      const host = document.createElement("div");
      host.innerHTML = renderToString(<Application defaultValue="notes" />);
      document.body.append(host);
      onTestFinished(() => host.remove());
      const panels = [...host.querySelectorAll(".tabs__panel")];
      expect(panels.map((panel) => panel.textContent)).toEqual(SECTIONS.map((section) => section.words));
      expect(panels.map((panel) => panel.hasAttribute("hidden"))).toEqual([true, false, true]);
      expect(panels.map((panel) => panel.hasAttribute("inert"))).toEqual([true, false, true]);
      expect(host.querySelector('[role="tab"][aria-selected="true"]')).toHaveTextContent("Notes");
    });

    it("hydrates without errors, then makes the selected tab the Tab stop", () => {
      const host = document.createElement("div");
      host.innerHTML = renderToString(<Application defaultValue="notes" />);
      document.body.append(host);
      onTestFinished(() => host.remove());
      expect(host.querySelector('[role="tab"][tabindex="0"]')).toBeNull();
      const errors = vi.spyOn(console, "error");
      let root: ReturnType<typeof hydrateRoot> | undefined;
      act(() => {
        root = hydrateRoot(host, <Application defaultValue="notes" />);
      });
      onTestFinished(() => act(() => root?.unmount()));
      expect(errors).not.toHaveBeenCalled();
      expect(host.querySelector('[role="tab"][tabindex="0"]')).toHaveTextContent("Notes");
    });
  });

  describe("props", () => {
    it("puts className on the outer div", () => {
      const { container } = render(<Application className="mt-4" />);
      expect(container.firstElementChild).toHaveClass("tabs", "mt-4");
    });

    it("passes other props through to the outer div", () => {
      const { container } = render(<Application id="application" title="Application" {...extra({ "data-testid": "tabs" })} />);
      const root = container.firstElementChild;
      expect(screen.getByTestId("tabs")).toBe(root);
      expect(root).toHaveAttribute("id", "application");
      expect(root).toHaveAttribute("title", "Application");
    });

    it("forwards its ref to the outer div", () => {
      const ref = createRef<HTMLDivElement>();
      const { container } = render(<Application ref={ref} />);
      expect(container.firstElementChild).toHaveClass("tabs");
      expect(ref.current).toBe(container.firstElementChild);
    });

    it("drops a role passed anyway, so it stays a plain container", () => {
      const { container } = render(<Application {...extra({ role: "navigation" })} />);
      expect(container.firstElementChild).toHaveClass("tabs");
      expect(container.firstElementChild).not.toHaveAttribute("role");
    });
  });

  describe("warnings", () => {
    it("warns when defaultValue matches no tab, such as a typo", () => {
      render(<Application defaultValue="note" />);
      expect(selected()).toEqual([tab("Overview")]);
      expect(takeWarnings()).toEqual([missingWarning("note")]);
    });

    it("warns when defaultValue's tab arrives after the others, since the first tab is shown by then", () => {
      const { rerender } = render(<Application defaultValue="files" sections={[overview, notes]} />);
      rerender(<Application defaultValue="files" />);
      expect(selected()).toEqual([tab("Overview")]);
      expect(takeWarnings()).toEqual([missingWarning("files")]);
    });

    it("warns when tabs arrive after the first render and none matches defaultValue", () => {
      const { rerender } = render(<Application defaultValue="archive" sections={[]} />);
      rerender(<Application defaultValue="archive" />);
      expect(selected()).toEqual([tab("Overview")]);
      expect(takeWarnings()).toEqual([missingWarning("archive")]);
    });

    it("stays quiet when every tab arrives after the first render and one matches defaultValue", () => {
      const { rerender } = render(<Application defaultValue="files" sections={[]} />);
      rerender(<Application defaultValue="files" />);
      expect(selected()).toEqual([tab("Files")]);
      expect(takeWarnings()).toEqual([]);
    });

    it("stays quiet when defaultValue matches a tab", () => {
      render(<Application defaultValue="notes" />);
      expect(selected()).toEqual([tab("Notes")]);
      expect(takeWarnings()).toEqual([]);
    });

    it("stays quiet when the selected tab is removed later", () => {
      const onValueChange = vi.fn();
      const { rerender } = render(<Application defaultValue="notes" onValueChange={onValueChange} />);
      rerender(<Application defaultValue="notes" onValueChange={onValueChange} sections={[overview, files]} />);
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(takeWarnings()).toEqual([]);
    });

    it("stays quiet without a defaultValue, even when the selected tab is removed", () => {
      const onValueChange = vi.fn();
      const { rerender } = render(<Application onValueChange={onValueChange} />);
      rerender(<Application onValueChange={onValueChange} sections={[notes, files]} />);
      expect(onValueChange).toHaveBeenCalledTimes(2);
      expect(takeWarnings()).toEqual([]);
    });

    it("isn't fooled by a Tabs nested in a hidden panel", () => {
      const { rerender } = render(
        <Tabs defaultValue="archive">
          <TabList aria-label="Application">{[]}</TabList>
          <TabPanel value="overview">
            <Application />
          </TabPanel>
        </Tabs>,
      );
      rerender(
        <Tabs defaultValue="archive">
          <TabList aria-label="Application">
            <Tab value="overview">Summary</Tab>
          </TabList>
          <TabPanel value="overview">
            <Application />
          </TabPanel>
        </Tabs>,
      );
      expect(tab("Summary")).toHaveAttribute("aria-selected", "true");
      expect(takeWarnings()).toEqual([missingWarning("archive")]);
    });
  });

  describe("types", () => {
    it("takes its values as strings, never null", () => {
      expectTypeOf<TabsProps["value"]>().toEqualTypeOf<string | undefined>();
      expectTypeOf<TabsProps["defaultValue"]>().toEqualTypeOf<string | undefined>();
      expectTypeOf<Parameters<NonNullable<TabsProps["onValueChange"]>>[0]>().toEqualTypeOf<string>();
    });

    it("requires its children", () => {
      expectTypeOf<{ children: string }>().toExtend<TabsProps>();
      expectTypeOf<{ defaultValue: string }>().not.toExtend<TabsProps>();
    });

    it("leaves out role", () => {
      expectTypeOf<TabsProps>().not.toHaveProperty("role");
    });

    it("types its ref for the outer div", () => {
      expectTypeOf<TabsProps["ref"]>().toEqualTypeOf<Ref<HTMLDivElement> | undefined>();
    });
  });
});
