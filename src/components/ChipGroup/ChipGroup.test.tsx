import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { takeWarnings } from "@tests/warnings";
import { Chip } from "@/components/ChipGroup/Chip";
import { ChipGroup } from "@/components/ChipGroup/ChipGroup";
import type { ChipGroupProps } from "@/components/ChipGroup/ChipGroup";

const options = (
  <>
    <Chip value="css">CSS</Chip>
    <Chip value="react">React</Chip>
    <Chip value="typescript">TypeScript</Chip>
  </>
);

const getGroup = () => screen.getByRole("group");
const getChip = (name: string) => screen.getByRole("checkbox", { name });
const getChips = () => {
  const chips = screen.getAllByRole("checkbox");
  expect(chips.length).toBeGreaterThan(0);
  return chips;
};
/** The names of the chosen chips, in page order */
const chosen = () =>
  getChips()
    .filter((chip) => chip.getAttribute("aria-checked") === "true")
    .map((chip) => chip.textContent);
const getForm = () => screen.getByTestId("form") as HTMLFormElement;
const submitted = (name = "skills") => new FormData(getForm()).getAll(name);

describe("ChipGroup", () => {
  describe("rendering", () => {
    it("renders a group named by its label, with a checkbox for each chip", () => {
      render(<ChipGroup label="Skills">{options}</ChipGroup>);
      expect(getGroup()).toHaveAccessibleName("Skills");
      expect(getChips().map((chip) => chip.textContent)).toEqual(["CSS", "React", "TypeScript"]);
    });

    it("renders the label as the group's legend, with the shared label class", () => {
      render(<ChipGroup label="Skills">{options}</ChipGroup>);
      const legend = screen.getByText("Skills");
      expect(legend).toHaveClass("field-label", "chip-group__label");
      expect(getGroup().getAttribute("aria-labelledby")).toBe(legend.id);
    });

    it("can be named by aria-label alone, with no visible label", () => {
      const { container } = render(<ChipGroup aria-label="Skills">{options}</ChipGroup>);
      expect(getGroup()).toHaveAccessibleName("Skills");
      expect(getChips()).toHaveLength(3);
      expect(container.querySelector(".chip-group__label")).toBeNull();
    });

    it("chooses nothing by default", () => {
      render(<ChipGroup label="Skills">{options}</ChipGroup>);
      expect(getChips().map((chip) => chip.getAttribute("aria-checked"))).toEqual(["false", "false", "false"]);
    });

    it("puts the shared group classes next to its own, so choice-group.css and field.css draw what the groups share", () => {
      const { container } = render(<ChipGroup label="Skills">{options}</ChipGroup>);
      expect(container.firstElementChild).toHaveClass("choice-group", "chip-group");
      expect(getGroup()).toHaveClass("choice-group__group", "chip-group__group");
    });

    it("puts the chips in a row of their own, not the shared stack of options", () => {
      const { container } = render(<ChipGroup label="Skills">{options}</ChipGroup>);
      const row = container.querySelector(".chip-group__options");
      expect(row).toBeInTheDocument();
      expect(row).not.toHaveClass("choice-group__options");
      expect(getGroup()).toContainElement(row as HTMLElement);
      expect([...(row?.children ?? [])].map((chip) => chip.textContent)).toEqual(["CSS", "React", "TypeScript"]);
    });

    it("gives each chip its own id", () => {
      render(<ChipGroup label="Skills">{options}</ChipGroup>);
      const ids = getChips().map((chip) => chip.id);
      expect(ids.every(Boolean)).toBe(true);
      expect(new Set(ids).size).toBe(3);
    });

    it("applies className to the outer wrapper, next to its own class", () => {
      const { container } = render(
        <ChipGroup label="Skills" className="mt-4">
          {options}
        </ChipGroup>,
      );
      expect(container.firstElementChild).toHaveClass("chip-group", "mt-4");
      expect(getGroup()).not.toHaveClass("mt-4");
    });

    it("puts its id on the group element, keeping the group's name, description, and error", () => {
      render(
        <ChipGroup label="Skills" id="field-chipgroup" description="Pick any you use at work." invalid error="Choose a skill.">
          {options}
        </ChipGroup>,
      );
      const group = getGroup();
      expect(group).toHaveAttribute("id", "field-chipgroup");
      expect(document.getElementById("field-chipgroup")).toBe(group);
      expect(group).toHaveAccessibleName("Skills");
      expect(group).toHaveAccessibleDescription(expect.stringContaining("Pick any you use at work."));
      expect(group).toHaveAccessibleDescription(expect.stringContaining("Choose a skill."));
    });

    it("passes other props through to the group element", () => {
      render(
        <ChipGroup label="Skills" data-testid="skills" title="Pick any">
          {options}
        </ChipGroup>,
      );
      expect(screen.getByTestId("skills")).toBe(getGroup());
      expect(getGroup()).toHaveAttribute("title", "Pick any");
    });

    it("never uses modifier classes", () => {
      const { container } = render(
        <ChipGroup label="Skills" invalid disabled readOnly defaultValue={["css"]}>
          {options}
        </ChipGroup>,
      );
      expect(getChips()).toHaveLength(3);
      for (const element of container.querySelectorAll("*")) {
        for (const name of element.classList) expect(name).not.toMatch(/--/);
      }
    });
  });

  describe("choosing", () => {
    it("starts with the defaultValue chips chosen", () => {
      render(
        <ChipGroup label="Skills" defaultValue={["typescript", "css"]}>
          {options}
        </ChipGroup>,
      );
      expect(chosen()).toEqual(["CSS", "TypeScript"]);
    });

    it("chooses and unchooses chips with clicks, reporting every chosen value", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <ChipGroup label="Skills" onValueChange={onValueChange}>
          {options}
        </ChipGroup>,
      );
      await user.click(getChip("React"));
      expect(chosen()).toEqual(["React"]);
      expect(onValueChange).toHaveBeenLastCalledWith(["react"], expect.anything());
      await user.click(getChip("CSS"));
      expect(chosen()).toEqual(["CSS", "React"]);
      expect(onValueChange).toHaveBeenLastCalledWith(["react", "css"], expect.anything());
      await user.click(getChip("React"));
      expect(chosen()).toEqual(["CSS"]);
      expect(onValueChange).toHaveBeenLastCalledWith(["css"], expect.anything());
      expect(onValueChange).toHaveBeenCalledTimes(3);
    });

    it("passes Base UI's event details to onValueChange", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <ChipGroup label="Skills" onValueChange={onValueChange}>
          {options}
        </ChipGroup>,
      );
      await user.click(getChip("CSS"));
      expect(onValueChange.mock.calls[0]?.[1]).toEqual(expect.objectContaining({ event: expect.any(Event) }));
    });

    it("chooses a chip when its words are clicked", async () => {
      const user = userEvent.setup();
      render(<ChipGroup label="Skills">{options}</ChipGroup>);
      await user.click(screen.getByText("TypeScript"));
      expect(chosen()).toEqual(["TypeScript"]);
    });

    it("chooses nothing when the group's own label is clicked", async () => {
      const user = userEvent.setup();
      render(<ChipGroup label="Skills">{options}</ChipGroup>);
      await user.click(screen.getByText("Skills"));
      expect(getChips()).toHaveLength(3);
      expect(chosen()).toEqual([]);
    });

    it("follows the value prop when controlled, and doesn't change by itself", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      const { rerender } = render(
        <ChipGroup label="Skills" value={["css"]} onValueChange={onValueChange}>
          {options}
        </ChipGroup>,
      );
      await user.click(getChip("React"));
      expect(onValueChange).toHaveBeenCalledWith(["css", "react"], expect.anything());
      expect(chosen()).toEqual(["CSS"]);
      rerender(
        <ChipGroup label="Skills" value={["react", "typescript"]} onValueChange={onValueChange}>
          {options}
        </ChipGroup>,
      );
      expect(chosen()).toEqual(["React", "TypeScript"]);
    });

    it("works as a controlled group driven by state", async () => {
      function Controlled() {
        const [value, setValue] = useState<string[]>([]);
        return (
          <>
            <ChipGroup label="Skills" value={value} onValueChange={setValue}>
              {options}
            </ChipGroup>
            <output>{value.join(",")}</output>
          </>
        );
      }
      const user = userEvent.setup();
      render(<Controlled />);
      await user.click(getChip("TypeScript"));
      await user.click(getChip("CSS"));
      expect(chosen()).toEqual(["CSS", "TypeScript"]);
      expect(screen.getByRole("status")).toHaveTextContent("typescript,css");
    });
  });

  describe("keyboard", () => {
    it("makes every chip a Tab stop, in order", async () => {
      const user = userEvent.setup();
      render(<ChipGroup label="Skills">{options}</ChipGroup>);
      await user.tab();
      expect(getChip("CSS")).toHaveFocus();
      await user.tab();
      expect(getChip("React")).toHaveFocus();
      await user.tab();
      expect(getChip("TypeScript")).toHaveFocus();
    });

    it("chooses and unchooses the focused chip with Space", async () => {
      const user = userEvent.setup();
      render(<ChipGroup label="Skills">{options}</ChipGroup>);
      await user.tab();
      await user.tab();
      expect(getChip("React")).toHaveFocus();
      await user.keyboard(" ");
      expect(chosen()).toEqual(["React"]);
      await user.keyboard(" ");
      expect(chosen()).toEqual([]);
    });

    it("doesn't choose with Enter", async () => {
      const user = userEvent.setup();
      render(<ChipGroup label="Skills">{options}</ChipGroup>);
      await user.tab();
      expect(getChip("CSS")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(chosen()).toEqual([]);
    });

    it("does nothing with the arrow keys, Home, or End", async () => {
      const user = userEvent.setup();
      render(<ChipGroup label="Skills">{options}</ChipGroup>);
      await user.tab();
      await user.keyboard("{ArrowRight}{ArrowDown}{End}{Home}{ArrowLeft}");
      expect(getChip("CSS")).toHaveFocus();
      expect(chosen()).toEqual([]);
    });

    it("skips a disabled chip", async () => {
      const user = userEvent.setup();
      render(
        <ChipGroup label="Skills">
          <Chip value="css">CSS</Chip>
          <Chip value="react" disabled>
            React
          </Chip>
          <Chip value="typescript">TypeScript</Chip>
        </ChipGroup>,
      );
      await user.tab();
      expect(getChip("CSS")).toHaveFocus();
      await user.tab();
      expect(getChip("TypeScript")).toHaveFocus();
    });
  });

  describe("description and error", () => {
    it("links the description to the group and to every chip", () => {
      render(
        <ChipGroup label="Skills" description="Pick any you use at work.">
          {options}
        </ChipGroup>,
      );
      expect(getGroup()).toHaveAccessibleDescription("Pick any you use at work.");
      for (const chip of getChips()) expect(chip).toHaveAccessibleDescription("Pick any you use at work.");
    });

    it("puts the description between the label and the chips", () => {
      const { container } = render(
        <ChipGroup label="Skills" description="Pick any you use at work.">
          {options}
        </ChipGroup>,
      );
      const description = screen.getByText("Pick any you use at work.");
      expect(description).toHaveClass("field-description", "chip-group__description");
      const label = screen.getByText("Skills");
      const row = container.querySelector(".chip-group__options") as HTMLElement;
      expect(label.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(description.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it("shows the error before the chips, linked to the group and every chip, when invalid", () => {
      const { container } = render(
        <ChipGroup label="Skills (required)" invalid error="Choose at least one skill.">
          {options}
        </ChipGroup>,
      );
      const error = container.querySelector(".chip-group__error") as HTMLElement;
      expect(error).toHaveTextContent("Choose at least one skill.");
      const row = container.querySelector(".chip-group__options") as HTMLElement;
      expect(error.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(getGroup()).toHaveAccessibleDescription(expect.stringContaining("Choose at least one skill."));
      for (const chip of getChips()) {
        expect(chip).toHaveAccessibleDescription(expect.stringContaining("Choose at least one skill."));
      }
    });

    it("gives the error an icon that is hidden from screen readers", () => {
      const { container } = render(
        <ChipGroup label="Skills" invalid error="Choose at least one skill.">
          {options}
        </ChipGroup>,
      );
      const icon = container.querySelector(".chip-group__error svg");
      expect(icon).toBeInTheDocument();
      expect(icon?.closest("[aria-hidden='true']")).toBeInTheDocument();
    });

    it("reads the description and the error together", () => {
      render(
        <ChipGroup label="Skills" description="Pick any you use at work." invalid error="Choose at least one skill.">
          {options}
        </ChipGroup>,
      );
      expect(getChip("CSS")).toHaveAccessibleDescription(expect.stringContaining("Pick any you use at work."));
      expect(getChip("CSS")).toHaveAccessibleDescription(expect.stringContaining("Choose at least one skill."));
    });

    it("keeps its own description and error linked when given an aria-describedby", () => {
      render(
        <>
          <p id="hint">Your profile shows these.</p>
          <ChipGroup
            label="Skills"
            description="Pick any you use at work."
            invalid
            error="Choose at least one skill."
            aria-describedby="hint"
          >
            {options}
          </ChipGroup>
        </>,
      );
      expect((getGroup().getAttribute("aria-describedby") ?? "").split(" ")).toContain("hint");
      expect(getGroup()).toHaveAccessibleDescription(expect.stringContaining("Your profile shows these."));
      expect(getGroup()).toHaveAccessibleDescription(expect.stringContaining("Pick any you use at work."));
      expect(getGroup()).toHaveAccessibleDescription(expect.stringContaining("Choose at least one skill."));
    });

    it("hides the error when the group is valid", () => {
      render(
        <ChipGroup label="Skills" error="Choose at least one skill.">
          {options}
        </ChipGroup>,
      );
      expect(getChips()).toHaveLength(3);
      expect(screen.queryByText("Choose at least one skill.")).not.toBeInTheDocument();
    });

    it("marks every chip invalid when the group is", () => {
      render(
        <ChipGroup label="Skills" invalid>
          {options}
        </ChipGroup>,
      );
      for (const chip of getChips()) expect(chip).toHaveAttribute("aria-invalid", "true");
    });

    it("is valid by default", () => {
      render(<ChipGroup label="Skills">{options}</ChipGroup>);
      for (const chip of getChips()) expect(chip).not.toHaveAttribute("aria-invalid", "true");
    });
  });

  describe("disabled", () => {
    it("disables every chip, and marks the wrapper and the group", () => {
      const { container } = render(
        <ChipGroup label="Skills" disabled>
          {options}
        </ChipGroup>,
      );
      for (const chip of getChips()) {
        expect(chip).toHaveAttribute("aria-disabled", "true");
        expect(chip).toHaveAttribute("data-disabled");
      }
      expect(container.firstElementChild).toHaveAttribute("data-disabled");
      expect(getGroup()).toHaveAttribute("data-disabled");
    });

    it("blocks clicks and takes every chip out of the Tab order", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <>
          <ChipGroup label="Skills" disabled onValueChange={onValueChange}>
            {options}
          </ChipGroup>
          <button type="button">After</button>
        </>,
      );
      await user.click(getChip("CSS"));
      expect(chosen()).toEqual([]);
      expect(onValueChange).not.toHaveBeenCalled();
      await user.tab();
      expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
    });

    it("still links its description, which can say why the chips can't change", () => {
      render(
        <ChipGroup label="Skills" description="Editing opens in May." disabled>
          {options}
        </ChipGroup>,
      );
      expect(getGroup()).toHaveAccessibleDescription("Editing opens in May.");
      expect(getChip("CSS")).toHaveAccessibleDescription("Editing opens in May.");
    });
  });

  describe("read only", () => {
    it('says "Read only" beside the label, hidden from screen readers and left out of the name', () => {
      render(
        <ChipGroup label="Skills" readOnly>
          {options}
        </ChipGroup>,
      );
      const legend = screen.getByText("Skills");
      expect(legend).toHaveTextContent("Read only");
      expect(screen.getByText("Read only").closest("[aria-hidden='true']")).toBeInTheDocument();
      expect(getGroup()).toHaveAccessibleName("Skills");
    });

    it("has no note when it isn't read-only, or when it's disabled as well", () => {
      const { rerender } = render(<ChipGroup label="Skills">{options}</ChipGroup>);
      expect(getGroup()).toBeInTheDocument();
      expect(screen.queryByText("Read only")).not.toBeInTheDocument();
      rerender(
        <ChipGroup label="Skills" readOnly disabled>
          {options}
        </ChipGroup>,
      );
      expect(getGroup()).toBeInTheDocument();
      expect(screen.queryByText("Read only")).not.toBeInTheDocument();
    });

    it("marks every chip read-only, and doesn't repeat the note on them", () => {
      render(
        <ChipGroup label="Skills" readOnly>
          {options}
        </ChipGroup>,
      );
      for (const chip of getChips()) {
        expect(chip).toHaveAttribute("aria-readonly", "true");
        expect(chip).not.toHaveTextContent("Read only");
      }
    });

    it("keeps the chips in the Tab order, but blocks clicks and Space", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <ChipGroup label="Skills" readOnly defaultValue={["react"]} onValueChange={onValueChange}>
          {options}
        </ChipGroup>,
      );
      await user.click(getChip("CSS"));
      await user.click(getChip("React"));
      await user.tab();
      expect(getChip("TypeScript")).toHaveFocus();
      await user.keyboard(" ");
      expect(chosen()).toEqual(["React"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("is not read-only by default", () => {
      render(<ChipGroup label="Skills">{options}</ChipGroup>);
      for (const chip of getChips()) expect(chip).not.toHaveAttribute("aria-readonly", "true");
    });
  });

  describe("in a form", () => {
    it("submits each chosen chip's value under the group's name, in page order", () => {
      render(
        <form data-testid="form">
          <ChipGroup label="Skills" name="skills" defaultValue={["typescript", "css"]}>
            {options}
          </ChipGroup>
        </form>,
      );
      expect(submitted()).toEqual(["css", "typescript"]);
    });

    it("submits nothing when nothing is chosen", () => {
      render(
        <form data-testid="form">
          <ChipGroup label="Skills" name="skills">
            {options}
          </ChipGroup>
        </form>,
      );
      expect(getForm().querySelectorAll("input[name=skills]")).toHaveLength(3);
      expect(submitted()).toEqual([]);
    });

    it("starts submitting a chip once it's chosen", async () => {
      const user = userEvent.setup();
      render(
        <form data-testid="form">
          <ChipGroup label="Skills" name="skills">
            {options}
          </ChipGroup>
        </form>,
      );
      await user.click(getChip("React"));
      expect(submitted()).toEqual(["react"]);
    });

    it("doesn't submit when disabled", () => {
      render(
        <form data-testid="form">
          <ChipGroup label="Skills" name="skills" disabled defaultValue={["css"]}>
            {options}
          </ChipGroup>
        </form>,
      );
      const input = getForm().querySelector<HTMLInputElement>("input[name=skills][value=css]");
      expect(input).toBeChecked();
      expect(submitted()).toEqual([]);
    });

    it("submits when read-only", () => {
      render(
        <form data-testid="form">
          <ChipGroup label="Skills" name="skills" readOnly defaultValue={["css"]}>
            {options}
          </ChipGroup>
        </form>,
      );
      expect(submitted()).toEqual(["css"]);
    });
  });

  describe("form reset", () => {
    const resetForm = async (user: ReturnType<typeof userEvent.setup>) => {
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await act(() => new Promise((resolve) => setTimeout(resolve, 10)));
    };

    it("goes back to its starting chips, shown and submitted, without calling onValueChange", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <form data-testid="form">
          <ChipGroup label="Skills" name="skills" defaultValue={["css"]} onValueChange={onValueChange}>
            {options}
          </ChipGroup>
          <button type="reset">Reset</button>
        </form>,
      );
      await user.click(getChip("CSS"));
      await user.click(getChip("React"));
      await user.click(getChip("TypeScript"));
      await user.click(getChip("TypeScript"));
      expect(chosen()).toEqual(["React"]);
      expect(submitted()).toEqual(["react"]);
      onValueChange.mockClear();

      await resetForm(user);
      expect(chosen()).toEqual(["CSS"]);
      expect(submitted()).toEqual(["css"]);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("unchooses everything when it started with nothing", async () => {
      const user = userEvent.setup();
      render(
        <form data-testid="form">
          <ChipGroup label="Skills" name="skills">
            {options}
          </ChipGroup>
          <button type="reset">Reset</button>
        </form>,
      );
      await user.click(getChip("React"));
      await user.click(getChip("CSS"));
      await user.click(getChip("CSS"));
      expect(chosen()).toEqual(["React"]);

      await resetForm(user);
      expect(chosen()).toEqual([]);
      expect(getForm().querySelectorAll("input[name=skills]")).toHaveLength(3);
      expect(submitted()).toEqual([]);
    });

    it("keeps its chips when the page cancels the form reset", async () => {
      const user = userEvent.setup();
      render(
        <form data-testid="form">
          <ChipGroup label="Skills" name="skills" defaultValue={["css"]}>
            {options}
          </ChipGroup>
          <button type="reset">Reset</button>
        </form>,
      );
      getForm().addEventListener("reset", (event) => event.preventDefault());
      await user.click(getChip("TypeScript"));
      expect(chosen()).toEqual(["CSS", "TypeScript"]);

      await resetForm(user);
      expect(chosen()).toEqual(["CSS", "TypeScript"]);
      expect(submitted()).toEqual(["css", "typescript"]);
    });

    it("keeps a controlled value, shown and submitted, through a form reset", async () => {
      function Controlled() {
        const [value, setValue] = useState(["typescript"]);
        return (
          <form data-testid="form">
            <ChipGroup label="Skills" name="skills" value={value} onValueChange={setValue}>
              {options}
            </ChipGroup>
            <button type="reset">Reset</button>
          </form>
        );
      }
      const user = userEvent.setup();
      render(<Controlled />);
      await user.click(getChip("TypeScript"));
      await user.click(getChip("CSS"));
      expect(chosen()).toEqual(["CSS"]);

      await resetForm(user);
      expect(chosen()).toEqual(["CSS"]);
      expect(submitted()).toEqual(["css"]);
    });
  });

  describe("refs", () => {
    it("forwards ref to the group element", () => {
      const ref = createRef<HTMLDivElement>();
      render(
        <ChipGroup label="Skills" ref={ref}>
          {options}
        </ChipGroup>,
      );
      expect(ref.current).toBe(getGroup());
    });
  });

  describe("dev warnings", () => {
    it("warns when the label is empty and there's no aria-label", () => {
      render(<ChipGroup label="">{options}</ChipGroup>);
      expect(getGroup()).toBeInTheDocument();
      expect(takeWarnings()).toEqual([
        "[design-system] ChipGroup: has no accessible name, so screen readers announce it without one. Give it a label or an aria-label.",
      ]);
    });

    it("stays quiet when aria-labelledby names it", () => {
      render(
        <>
          <h2 id="skills-heading">Skills</h2>
          <ChipGroup aria-label="" aria-labelledby="skills-heading">
            {options}
          </ChipGroup>
        </>,
      );
      expect(screen.getByRole("group", { name: "Skills" })).toBeInTheDocument();
      expect(takeWarnings()).toEqual([]);
    });
  });

  describe("types", () => {
    it("takes an id for links to the group", () => {
      expectTypeOf<ChipGroupProps["id"]>().toEqualTypeOf<string | undefined>();
    });

    it("requires a visible label or an aria-label", () => {
      expectTypeOf<{ label: string }>().toExtend<ChipGroupProps>();
      expectTypeOf<{ "aria-label": string }>().toExtend<ChipGroupProps>();
      expectTypeOf<object>().not.toExtend<ChipGroupProps>();
      expectTypeOf<{ description: string }>().not.toExtend<ChipGroupProps>();
      expectTypeOf<{ label: undefined }>().not.toExtend<ChipGroupProps>();
      expectTypeOf<{ label: null }>().not.toExtend<ChipGroupProps>();
      expectTypeOf<{ label: false }>().not.toExtend<ChipGroupProps>();
      expectTypeOf<{ label: string | undefined }>().not.toExtend<ChipGroupProps>();
    });

    it("takes a list of string values", () => {
      expectTypeOf<ChipGroupProps["value"]>().toEqualTypeOf<string[] | undefined>();
      expectTypeOf<ChipGroupProps["defaultValue"]>().toEqualTypeOf<string[] | undefined>();
      expectTypeOf<NonNullable<ChipGroupProps["onValueChange"]>>().parameter(0).toEqualTypeOf<string[]>();
    });

    it("has no select-all chip, so no allValues", () => {
      expectTypeOf<ChipGroupProps>().not.toHaveProperty("allValues");
    });

    it("keeps Base UI's render out of the public props, and takes className as a string", () => {
      expectTypeOf<ChipGroupProps>().not.toHaveProperty("render");
      expectTypeOf<ChipGroupProps["className"]>().toEqualTypeOf<string | undefined>();
    });

    it("has no required prop", () => {
      expectTypeOf<ChipGroupProps>().not.toHaveProperty("required");
    });
  });
});
