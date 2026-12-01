import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MockInstance } from "vitest";
import { Checkbox } from "@/components/Checkbox";
import { CheckboxGroup } from "@/components/CheckboxGroup";
import { ChipGroup, Chip } from "@/components/ChipGroup";
import { DatePicker } from "@/components/DatePicker";
import { FileInput } from "@/components/FileInput";
import { Input } from "@/components/Input";
import { NativeSelect } from "@/components/NativeSelect";
import { NumberField } from "@/components/NumberField";
import { Radio, RadioGroup } from "@/components/RadioGroup";
import { Rating } from "@/components/Rating";
import { RatingSlider } from "@/components/RatingSlider";
import { Segment, SegmentedControl } from "@/components/SegmentedControl";
import { Switch } from "@/components/Switch";
import { TextArea } from "@/components/TextArea";
import { focusField } from "@/internal/focusField";

let scroll: MockInstance<Element["scrollIntoView"]>;
beforeEach(() => {
  scroll = vi.spyOn(Element.prototype, "scrollIntoView");
});

/** Runs focusField on the element with this id, which must exist */
function go(id: string) {
  const element = document.getElementById(id);
  expect(element).not.toBeNull();
  return focusField(element!);
}

/** The elements scrollIntoView was called on, in order, with the options of each call */
const scrolls = () => scroll.mock.contexts.map((element, i) => ({ element, options: scroll.mock.calls[i]![0] }));

describe("focusField", () => {
  describe("each form control", () => {
    // [control, what renders it with id="field", the element that should take focus]
    it.each<[string, ReactElement, () => HTMLElement]>([
      ["Input", <Input label="Email" id="field" />, () => screen.getByRole("textbox", { name: "Email" })],
      ["TextArea", <TextArea label="Cover note" id="field" />, () => screen.getByRole("textbox", { name: "Cover note" })],
      [
        "NativeSelect",
        <NativeSelect label="Country" id="field" options={[{ value: "ca", label: "Canada" }]} />,
        () => screen.getByRole("combobox", { name: "Country" }),
      ],
      ["NumberField", <NumberField label="Salary" id="field" />, () => screen.getByRole("textbox", { name: "Salary" })],
      ["DatePicker", <DatePicker label="Start date" id="field" />, () => screen.getByRole("textbox", { name: "Start date" })],
      ["FileInput", <FileInput label="Résumé" id="field" />, () => screen.getByLabelText("Résumé")],
      ["RatingSlider", <RatingSlider label="Fit" id="field" />, () => screen.getByRole("slider")],
      ["Checkbox with a label", <Checkbox id="field">I agree to the terms</Checkbox>, () => screen.getByRole("checkbox", { name: "I agree to the terms" })],
      ["Checkbox with only aria-label", <Checkbox id="field" aria-label="I agree to the terms" />, () => screen.getByRole("checkbox", { name: "I agree to the terms" })],
      ["Switch", <Switch id="field">Email alerts</Switch>, () => screen.getByRole("switch", { name: "Email alerts" })],
      [
        "CheckboxGroup",
        <CheckboxGroup label="Services" id="field">
          <Checkbox value="design">Design</Checkbox>
          <Checkbox value="build">Build</Checkbox>
        </CheckboxGroup>,
        () => screen.getByRole("checkbox", { name: "Design" }),
      ],
      [
        "CheckboxGroup with a select-all box",
        <CheckboxGroup label="Services" id="field" allValues={["design", "build"]}>
          <Checkbox parent>All services</Checkbox>
          <Checkbox value="design">Design</Checkbox>
          <Checkbox value="build">Build</Checkbox>
        </CheckboxGroup>,
        () => screen.getByRole("checkbox", { name: "All services" }),
      ],
      [
        "RadioGroup with a choice",
        <RadioGroup label="Plan" id="field" defaultValue="team">
          <Radio value="free">Free</Radio>
          <Radio value="team">Team</Radio>
        </RadioGroup>,
        () => screen.getByRole("radio", { name: "Team" }),
      ],
      [
        "RadioGroup with no choice",
        <RadioGroup label="Plan" id="field">
          <Radio value="free">Free</Radio>
          <Radio value="team">Team</Radio>
        </RadioGroup>,
        () => screen.getByRole("radio", { name: "Free" }),
      ],
      [
        "SegmentedControl",
        <SegmentedControl label="Billing" id="field" defaultValue="yearly">
          <Segment value="monthly">Monthly</Segment>
          <Segment value="yearly">Yearly</Segment>
        </SegmentedControl>,
        () => screen.getByRole("radio", { name: "Yearly" }),
      ],
      [
        "ChipGroup",
        <ChipGroup label="Skills" id="field">
          <Chip value="css">CSS</Chip>
          <Chip value="react">React</Chip>
        </ChipGroup>,
        () => screen.getByRole("checkbox", { name: "CSS" }),
      ],
      ["Rating", <Rating label="Interest" id="field" defaultValue={3} />, () => screen.getByRole("radio", { name: "3 stars" })],
    ])("%s: focuses its control and scrolls its whole field into view first", (_name, ui, target) => {
      const { container } = render(ui);
      const field = container.firstElementChild;
      expect(field).not.toBeNull();

      const focused = go("field");

      expect(target()).toHaveFocus();
      expect(focused).toBe(target());
      // The whole field (label, description, error, and control) to the top, then the control into view if needed
      expect(scrolls()).toEqual([
        { element: field, options: { block: "start", behavior: "instant" } },
        { element: target(), options: { block: "nearest", behavior: "instant" } },
      ]);
    });
  });

  describe("groups", () => {
    it("skips a link in the group's description and focuses the first option", () => {
      render(
        <CheckboxGroup label="Services" id="field" description={<a href="/services">What each service includes</a>}>
          <Checkbox value="design">Design</Checkbox>
        </CheckboxGroup>,
      );
      expect(screen.getByRole("link")).toBeInTheDocument();
      go("field");
      expect(screen.getByRole("checkbox", { name: "Design" })).toHaveFocus();
    });

    it("doesn't choose the radio it focuses", () => {
      render(
        <RadioGroup label="Plan" id="field">
          <Radio value="free">Free</Radio>
          <Radio value="team">Team</Radio>
        </RadioGroup>,
      );
      go("field");
      expect(screen.getByRole("radio", { name: "Free" })).toHaveFocus();
      expect(screen.getByRole("radio", { name: "Free" })).not.toBeChecked();
    });
  });

  describe("fields that aren't the system's", () => {
    it("focuses a plain input and scrolls the input itself, with no wrapper to find", () => {
      render(
        <label>
          Name <input id="field" />
        </label>,
      );
      const input = screen.getByRole("textbox", { name: "Name" });
      go("field");
      expect(input).toHaveFocus();
      expect(scrolls()).toEqual([
        { element: input, options: { block: "start", behavior: "instant" } },
        { element: input, options: { block: "nearest", behavior: "instant" } },
      ]);
    });

    it("focuses the checked radio in a native radio group", () => {
      render(
        <fieldset id="field">
          <legend>Size</legend>
          <input type="radio" name="size" value="s" aria-label="Small" />
          <input type="radio" name="size" value="m" aria-label="Medium" defaultChecked />
        </fieldset>,
      );
      go("field");
      expect(screen.getByRole("radio", { name: "Medium" })).toHaveFocus();
      expect(scrolls()[0]).toEqual({ element: screen.getByRole("group", { name: "Size" }), options: { block: "start", behavior: "instant" } });
    });

    it("falls back to the first Tab stop of any kind inside the element", () => {
      render(
        <div id="field">
          <span>Choose a colour</span>
          <button type="button">Pick colour</button>
        </div>,
      );
      go("field");
      expect(screen.getByRole("button", { name: "Pick colour" })).toHaveFocus();
    });
  });

  describe("what isn't a Tab stop", () => {
    it("scrolls to a disabled field but focuses nothing, and returns null", () => {
      const { container } = render(<Input label="Email" id="field" disabled />);
      expect(screen.getByRole("textbox", { name: "Email" })).toBeDisabled();
      expect(go("field")).toBeNull();
      expect(document.body).toHaveFocus();
      expect(scrolls()).toEqual([{ element: container.firstElementChild, options: { block: "start", behavior: "instant" } }]);
    });

    it("scrolls to a disabled group but focuses nothing", () => {
      const { container } = render(
        <RadioGroup label="Plan" id="field" disabled>
          <Radio value="free">Free</Radio>
        </RadioGroup>,
      );
      expect(screen.getByRole("radio", { name: "Free" })).toHaveAttribute("aria-disabled", "true");
      expect(go("field")).toBeNull();
      expect(document.body).toHaveFocus();
      expect(scrolls()).toEqual([{ element: container.firstElementChild, options: { block: "start", behavior: "instant" } }]);
    });

    it.each([
      ["inside an aria-hidden element", { "aria-hidden": true }],
      ["inside an inert element", { inert: true }],
      ["inside a hidden element", { hidden: true }],
    ])("skips a control %s", (_where, attributes) => {
      render(
        <div id="field">
          <div {...attributes}>
            <button type="button">Hidden away</button>
          </div>
          <button type="button">In view</button>
        </div>,
      );
      go("field");
      expect(screen.getByRole("button", { name: "In view" })).toHaveFocus();
    });

    it("skips an input of type hidden", () => {
      render(
        <div id="field">
          <input type="hidden" name="token" value="a" />
          <input aria-label="Code" />
        </div>,
      );
      go("field");
      expect(screen.getByRole("textbox", { name: "Code" })).toHaveFocus();
    });
  });
});
