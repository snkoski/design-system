import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ReactNode } from "react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { takeWarnings } from "@tests/warnings";
import { Chip } from "@/components/ChipGroup/Chip";
import type { ChipProps } from "@/components/ChipGroup/Chip";
import { ChipGroup } from "@/components/ChipGroup/ChipGroup";

const getChip = (name: string) => screen.getByRole("checkbox", { name });

/** Hyphenated attributes compile whatever the props type says, so this passes ones the type leaves out */
const extra = (attributes: Record<string, string>) => attributes as object;

describe("Chip", () => {
  describe("rendering", () => {
    it("renders a focusable span with the checkbox role, named by its words", () => {
      render(
        <ChipGroup label="Skills">
          <Chip value="css">CSS</Chip>
        </ChipGroup>,
      );
      const chip = getChip("CSS");
      expect(chip.tagName).toBe("SPAN");
      expect(chip).toHaveAttribute("tabindex", "0");
      expect(chip).toHaveClass("chip__control");
    });

    it("puts its words in its label part", () => {
      render(
        <ChipGroup label="Skills">
          <Chip value="css">CSS</Chip>
        </ChipGroup>,
      );
      const label = getChip("CSS").querySelector(".chip__label");
      expect(label).toHaveTextContent("CSS");
    });

    it("draws a plus and a check, hidden from screen readers so its name is only its words", () => {
      render(
        <ChipGroup label="Skills">
          <Chip value="css">CSS</Chip>
        </ChipGroup>,
      );
      const icons = getChip("CSS").querySelector(".chip__icons");
      expect(icons).toHaveAttribute("aria-hidden", "true");
      expect(icons?.querySelector("svg.chip__plus path")).toHaveAttribute("d", "M5 12h14M12 5v14");
      expect(icons?.querySelector("svg.chip__check path")).toHaveAttribute("d", "M20 6 9 17l-5-5");
      for (const svg of icons?.querySelectorAll("svg") ?? []) {
        expect(svg).toHaveAttribute("focusable", "false");
        expect(svg).toHaveAttribute("stroke", "currentColor");
      }
      expect(getChip("CSS")).toHaveAccessibleName("CSS");
    });

    it("keeps both icons whether it's chosen or not, so CSS can switch them without changing its width", () => {
      render(
        <ChipGroup label="Skills" defaultValue={["css"]}>
          <Chip value="css">CSS</Chip>
          <Chip value="react">React</Chip>
        </ChipGroup>,
      );
      for (const name of ["CSS", "React"]) {
        expect(getChip(name).querySelector(".chip__plus")).toBeInTheDocument();
        expect(getChip(name).querySelector(".chip__check")).toBeInTheDocument();
      }
    });

    it("is marked chosen or not with aria-checked", () => {
      render(
        <ChipGroup label="Skills" defaultValue={["css"]}>
          <Chip value="css">CSS</Chip>
          <Chip value="react">React</Chip>
        </ChipGroup>,
      );
      expect(getChip("CSS")).toHaveAttribute("aria-checked", "true");
      expect(getChip("React")).toHaveAttribute("aria-checked", "false");
    });

    it("tells the group which value it stands for", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <ChipGroup label="Skills" onValueChange={onValueChange}>
          <Chip value="typescript">TypeScript</Chip>
        </ChipGroup>,
      );
      await user.click(getChip("TypeScript"));
      expect(onValueChange).toHaveBeenCalledWith(["typescript"], expect.anything());
    });

    it("applies className to its wrapper, next to its own class", () => {
      render(
        <ChipGroup label="Skills">
          <Chip value="css" className="ml-2">
            CSS
          </Chip>
        </ChipGroup>,
      );
      const wrapper = getChip("CSS").closest(".chip");
      expect(wrapper).toHaveClass("chip", "ml-2");
      expect(getChip("CSS")).not.toHaveClass("ml-2");
    });

    it("passes other props through to the chip element", () => {
      const onFocus = vi.fn();
      render(
        <ChipGroup label="Skills">
          <Chip value="css" data-testid="css" title="Cascading Style Sheets" onFocus={onFocus}>
            CSS
          </Chip>
        </ChipGroup>,
      );
      expect(screen.getByTestId("css")).toBe(getChip("CSS"));
      expect(getChip("CSS")).toHaveAttribute("title", "Cascading Style Sheets");
      getChip("CSS").focus();
      expect(onFocus).toHaveBeenCalledTimes(1);
    });
  });

  describe("its words are its name", () => {
    it("ignores an aria-label passed anyway", () => {
      render(
        <ChipGroup label="Skills">
          <Chip value="css" {...extra({ "aria-label": "Style sheets" })}>
            CSS
          </Chip>
        </ChipGroup>,
      );
      expect(getChip("CSS")).not.toHaveAttribute("aria-label");
    });

    it("ignores an aria-labelledby passed anyway", () => {
      render(
        <>
          <span id="other">Style sheets</span>
          <ChipGroup label="Skills">
            <Chip value="css" {...extra({ "aria-labelledby": "other" })}>
              CSS
            </Chip>
          </ChipGroup>
        </>,
      );
      expect(getChip("CSS")).not.toHaveAttribute("aria-labelledby");
    });
  });

  describe("where it works", () => {
    it("throws Base UI's error outside a ChipGroup, so the page breaks at once rather than quietly", () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      expect(() => render(<Chip value="css">CSS</Chip>)).toThrow(/Field parts must be placed within <Field.Root>/);
    });

    it("keeps the group's description and error when given its own aria-describedby", () => {
      render(
        <>
          <p id="hint">Most teams ask for this.</p>
          <ChipGroup label="Skills" description="Pick any you use at work." invalid error="Choose at least one skill.">
            <Chip value="css" aria-describedby="hint">
              CSS
            </Chip>
          </ChipGroup>
        </>,
      );
      expect(getChip("CSS")).toHaveAccessibleDescription(expect.stringContaining("Most teams ask for this."));
      expect(getChip("CSS")).toHaveAccessibleDescription(expect.stringContaining("Pick any you use at work."));
      expect(getChip("CSS")).toHaveAccessibleDescription(expect.stringContaining("Choose at least one skill."));
    });
  });

  describe("disabled on its own", () => {
    const skills = (
      <>
        <Chip value="css">CSS</Chip>
        <Chip value="react" disabled>
          React
        </Chip>
        <Chip value="typescript">TypeScript</Chip>
      </>
    );

    it("is disabled, but not the others", () => {
      render(<ChipGroup label="Skills">{skills}</ChipGroup>);
      expect(getChip("React")).toHaveAttribute("aria-disabled", "true");
      expect(getChip("React")).toHaveAttribute("data-disabled");
      expect(getChip("React").closest(".chip")).toHaveAttribute("data-disabled");
      expect(getChip("CSS")).not.toHaveAttribute("data-disabled");
      expect(getChip("TypeScript")).not.toHaveAttribute("data-disabled");
    });

    it("can't be chosen, while the others can", async () => {
      const user = userEvent.setup();
      render(<ChipGroup label="Skills">{skills}</ChipGroup>);
      await user.click(getChip("React"));
      expect(getChip("React")).toHaveAttribute("aria-checked", "false");
      await user.click(getChip("TypeScript"));
      expect(getChip("TypeScript")).toHaveAttribute("aria-checked", "true");
    });

    it("isn't submitted, even when chosen", () => {
      render(
        <form data-testid="form">
          <ChipGroup label="Skills" name="skills" defaultValue={["css", "react"]}>
            {skills}
          </ChipGroup>
        </form>,
      );
      expect(getChip("React")).toHaveAttribute("aria-checked", "true");
      expect(new FormData(screen.getByTestId("form") as HTMLFormElement).getAll("skills")).toEqual(["css"]);
    });

    it("is not disabled by default", () => {
      render(
        <ChipGroup label="Skills">
          <Chip value="css">CSS</Chip>
        </ChipGroup>,
      );
      expect(getChip("CSS")).not.toHaveAttribute("aria-disabled", "true");
    });
  });

  describe("refs", () => {
    it("forwards ref to the chip element", () => {
      const ref = createRef<HTMLElement>();
      render(
        <ChipGroup label="Skills">
          <Chip value="css" ref={ref}>
            CSS
          </Chip>
        </ChipGroup>,
      );
      expect(ref.current).toBe(getChip("CSS"));
    });
  });

  describe("dev warnings", () => {
    it("warns when its words are empty", () => {
      render(
        <ChipGroup label="Skills">
          <Chip value="css">{""}</Chip>
        </ChipGroup>,
      );
      expect(screen.getAllByRole("checkbox")).toHaveLength(1);
      expect(takeWarnings()).toEqual([
        "[design-system] Chip: has no accessible name, so screen readers announce it without one. Give it label text (children).",
      ]);
    });

    it("still warns when its words are empty and an aria-label is passed anyway, since that's dropped", () => {
      render(
        <ChipGroup label="Skills">
          <Chip value="css" {...extra({ "aria-label": "CSS" })}>
            {" "}
          </Chip>
        </ChipGroup>,
      );
      expect(screen.getAllByRole("checkbox")).toHaveLength(1);
      expect(takeWarnings()).toEqual([
        "[design-system] Chip: has no accessible name, so screen readers announce it without one. Give it label text (children).",
      ]);
    });
  });

  describe("types", () => {
    it("requires its words and a value", () => {
      expectTypeOf<ChipProps["children"]>().toEqualTypeOf<Exclude<ReactNode, undefined | null | boolean>>();
      expectTypeOf<ChipProps["value"]>().toEqualTypeOf<string>();
      expectTypeOf<{ value: string }>().not.toExtend<ChipProps>();
      expectTypeOf<{ children: string }>().not.toExtend<ChipProps>();
      expectTypeOf<{ children: string; value: string }>().toExtend<ChipProps>();
    });

    it("has no aria-label or aria-labelledby: its words are its name", () => {
      expectTypeOf<ChipProps>().not.toHaveProperty("aria-label");
      expectTypeOf<ChipProps>().not.toHaveProperty("aria-labelledby");
    });

    it("leaves out what the group owns", () => {
      expectTypeOf<ChipProps>().not.toHaveProperty("name");
      expectTypeOf<ChipProps>().not.toHaveProperty("required");
      expectTypeOf<ChipProps>().not.toHaveProperty("readOnly");
      expectTypeOf<ChipProps>().not.toHaveProperty("form");
      expectTypeOf<ChipProps>().not.toHaveProperty("checked");
      expectTypeOf<ChipProps>().not.toHaveProperty("defaultChecked");
      expectTypeOf<ChipProps>().not.toHaveProperty("onCheckedChange");
      expectTypeOf<ChipProps>().not.toHaveProperty("uncheckedValue");
    });

    it("has no select-all chip, so no indeterminate or parent", () => {
      expectTypeOf<ChipProps>().not.toHaveProperty("indeterminate");
      expectTypeOf<ChipProps>().not.toHaveProperty("parent");
    });

    it("keeps Base UI's render, nativeButton, id, and inputRef out, and takes className as a string", () => {
      expectTypeOf<ChipProps>().not.toHaveProperty("render");
      expectTypeOf<ChipProps>().not.toHaveProperty("nativeButton");
      expectTypeOf<ChipProps>().not.toHaveProperty("id");
      expectTypeOf<ChipProps>().not.toHaveProperty("inputRef");
      expectTypeOf<ChipProps["className"]>().toEqualTypeOf<string | undefined>();
    });

    it("takes disabled", () => {
      expectTypeOf<ChipProps["disabled"]>().toEqualTypeOf<boolean | undefined>();
    });
  });
});
