import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Check, ChevronDown, Plus, X } from "lucide-react";
import { Input } from "@/components/Input";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/list-popup.css";
import "@/experiments/Mocks/combobox.css";

const meta = {
  title: "Mocks/Combobox",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Row({
  children,
  start,
  highlighted,
  selected,
}: {
  children: ReactNode;
  start?: ReactNode;
  highlighted?: boolean;
  selected?: boolean;
}) {
  return (
    <button
      type="button"
      className="mock-list-popup__item"
      data-highlighted={highlighted ? "" : undefined}
      data-selected={selected ? "" : undefined}
    >
      {start}
      <span className="mock-list-popup__text">{children}</span>
    </button>
  );
}

const check = (on: boolean) => <Check className="mock-list-popup__check" data-hidden={on ? undefined : ""} />;

function InsetButton({ slot, label, icon }: { slot: "clear" | "trigger"; label: string; icon: ReactNode }) {
  return (
    <button type="button" className="inset-button mock-combobox__button" data-slot={slot} aria-label={label}>
      {icon}
    </button>
  );
}

const chevron = <ChevronDown className="inset-button__icon" />;
const cross = <X className="inset-button__icon" />;

function Stage({ children, phone }: { children: ReactNode; phone?: boolean }) {
  return (
    <div
      className={phone ? "mock-list-popup-stage mock-combobox-phone" : "mock-list-popup-stage"}
      data-pointer={phone ? "coarse" : undefined}
      data-height="tall"
    >
      {children}
      <div className="mock-list-popup-stage__block" aria-hidden="true" />
      <div className="mock-list-popup-stage__block" data-size="lg" aria-hidden="true" />
    </div>
  );
}

/** A one-line field: the real Input's classes, with an inset clear button and list button over its end */
function TypedField({
  id,
  label,
  typed,
  clear,
  children,
}: {
  id: string;
  label: string;
  typed: string;
  clear?: boolean;
  children: ReactNode;
}) {
  const inputId = `${id}-input`;
  return (
    <div className="text-field input">
      <label htmlFor={inputId} className="field-label">
        {label}
      </label>
      <div className="input__box mock-list-popup-anchor" data-width="trigger">
        <input
          id={inputId}
          className="text-field__control input__control mock-combobox__input"
          data-buttons={clear ? "2" : "1"}
          defaultValue={typed}
          autoComplete="off"
        />
        {clear && <InsetButton slot="clear" label={`Clear ${label.toLowerCase()}`} icon={cross} />}
        <InsetButton slot="trigger" label={`Show all ${label.toLowerCase()}s`} icon={chevron} />
        <div className="mock-list-popup">{children}</div>
      </div>
    </div>
  );
}

/** A field with the chosen items inside it, before the words being typed */
function ChipsField({
  id,
  label,
  chips,
  typed,
  children,
}: {
  id: string;
  label: string;
  chips: { name: string; remove: string }[];
  typed: string;
  children: ReactNode;
}) {
  const inputId = `${id}-input`;
  return (
    <div className="text-field input">
      <label htmlFor={inputId} className="field-label">
        {label}
      </label>
      <div className="input__box mock-list-popup-anchor" data-width="trigger">
        <div className="text-field__control mock-combobox__chips">
          {chips.map(({ name, remove }) => (
            <span key={name} className="mock-combobox__chip">
              {name}
              <button type="button" className="mock-combobox__chip-remove" aria-label={remove}>
                <X />
              </button>
            </span>
          ))}
          <input id={inputId} className="mock-combobox__chips-input" defaultValue={typed} autoComplete="off" />
        </div>
        <InsetButton slot="trigger" label="Show all people" icon={chevron} />
        <div className="mock-list-popup">{children}</div>
      </div>
    </div>
  );
}

/** The real Input, closed, above the open mock, so the two fields can be compared */
function Closed({ id, label, value }: { id: string; label: string; value: string }) {
  return <Input label={label} name={`${id}-closed`} defaultValue={value} />;
}

/** Option A: one value, clear and list buttons, the first match highlighted */
function ClientCombobox({ id }: { id: string }) {
  return (
    <Stage>
      <Closed id={id} label="Invoice number" value="INV-1042" />
      <TypedField id={id} label="Client" typed="ac" clear>
        <Row highlighted>Acme Corp</Row>
        <Row>Acorn Studio</Row>
        <Row>Pacific Trading</Row>
      </TypedField>
    </Stage>
  );
}

const people = ["Priya Shah", "Marcus Lee", "Ana Torres", "Hannah Moss"];

/** Option B: several, each chosen person a chip in the field */
function ChipsCombobox({ id }: { id: string }) {
  return (
    <Stage>
      <Closed id={id} label="Project name" value="Website redesign" />
      <ChipsField
        id={id}
        label="Team members"
        typed="a"
        chips={[
          { name: "Priya Shah", remove: "Remove Priya Shah" },
          { name: "Marcus Lee", remove: "Remove Marcus Lee" },
        ]}
      >
        {people.map((name, index) => (
          <Row key={name} start={check(index < 2)} selected={index < 2} highlighted={index === 2}>
            {name}
          </Row>
        ))}
      </ChipsField>
    </Stage>
  );
}

/** Option C: several, a count in the field, the chosen people first in the list */
function CountCombobox({ id }: { id: string }) {
  return (
    <Stage>
      <Closed id={id} label="Project name" value="Website redesign" />
      <ChipsField
        id={id}
        label="Team members"
        typed="a"
        chips={[{ name: "2 chosen", remove: "Remove all 2 team members" }]}
      >
        <p className="mock-list-popup__group-label">Chosen</p>
        {people.slice(0, 2).map((name) => (
          <Row key={name} start={check(true)} selected>
            {name}
          </Row>
        ))}
        <p className="mock-list-popup__group-label">Everyone else</p>
        {people.slice(2).map((name, index) => (
          <Row key={name} start={check(false)} highlighted={index === 0}>
            {name}
          </Row>
        ))}
      </ChipsField>
    </Stage>
  );
}

/** Option D: on a phone, nothing matches, and a row offers to create it */
function CreateCombobox({ id }: { id: string }) {
  return (
    <Stage phone>
      <TypedField id={id} label="Client" typed="Northwind" clear>
        <p className="mock-list-popup__message">No clients match “Northwind”.</p>
        <Row start={<Plus className="mock-list-popup__icon" />} highlighted>
          Create client “Northwind”
        </Row>
      </TypedField>
    </Stage>
  );
}

/**
 * Draft looks for Combobox (Linear SHA-22), a text field that filters a list as you type, side by side in every theme.
 * Each list is drawn open and static under a closed Input, so the fields can be compared: the open one uses Input's own
 * field classes and the inset buttons NumberField and DatePicker use. The list is the look Menu and Select's mocks
 * share.
 *
 * ## Four styling options to choose between
 *
 * These are four different looks for the same component, not four components. Each is drawn below in light, dark, and
 * hot dog. Nothing is decided: pick one, or mix parts of them.
 *
 * - **Option A. One value, clear and list buttons:** A × clears the field and a chevron shows the whole list, inside
 *   the field’s end, and the first match is highlighted while you type, so Enter picks it. _(answers Q11 and Q13)_
 * - **Option B. Several, chips in the field:** Choosing several, each chosen person is a gray chip with a × inside the
 *   field, before the words being typed, and a check marks them in the list. _(answers Q2 and Q3)_
 * - **Option C. Several, a count in the field:** Choosing several, one chip says how many are chosen and its × clears
 *   them all, and the list shows the chosen people first (Carbon). _(answers Q2 and Q3)_
 * - **Option D. No matches, a row to create one, on a phone:** When nothing matches, a line says so in words and a row
 *   offers to create it, and at 320px on touch the list is as wide as the field, with 44px rows. _(answers Q6, Q9, and
 *   Q14)_
 *
 * ## Open questions
 *
 * Still open on the Linear ticket. Where an option above draws an answer to a question, its letter follows the
 * question.
 *
 * - **Q1.** Combobox, Autocomplete, or both?
 * - **Q2.** Several choices: a `multiple` prop, or a separate component? _(Options B and C)_
 * - **Q3.** Chosen items: Base UI chips with Tag's look; a TagList beside the field; or a count? _(Options B and C)_
 * - **Q4.** Options as data (like NativeSelect) or as children?
 * - **Q5.** Typed text that matches nothing: dropped (Base UI) or kept for the page to check (like DatePicker)?
 * - **Q6.** Creating an option: none; a "Create '…'" row with `onCreate`; or a Dialog pattern? _(Option D)_
 * - **Q7.** Loading: a `loading` prop with words in Status, or the page's job?
 * - **Q8.** Result counts: always announced, only "no results", or the page's job?
 * - **Q9.** No-results words: fixed, required prop, or a default with a prop? _(Option D)_
 * - **Q10.** Escape while closed clears the value: keep or stop?
 * - **Q11.** Clear and Trigger buttons: which, and Tab stops or not? _(Option A)_
 * - **Q12.** Read-only: let the list open to browse, or not?
 * - **Q13.** Highlight the first match while typing (`autoHighlight`)? _(Option A)_
 * - **Q14.** At 320px on touch: popup as wide as the field or the screen; `modal` or not? _(Option D)_
 * - **Q15.** Which of Select and Combobox is built first, and what goes in `src/internal/`?
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <Themes>
      {(theme) => (
        <Options>
          <Option
            title="A. One value, clear and list buttons"
            note="Questions 11 and 13: a × clears the field and a chevron shows the whole list, inside the field’s end, and the first match is highlighted while you type, so Enter picks it."
          >
            <ClientCombobox id={`a-${theme}`} />
          </Option>
          <Option
            title="B. Several, chips in the field"
            note="Questions 2 and 3: choosing several, each chosen person is a gray chip with a × inside the field, before the words being typed, and a check marks them in the list."
          >
            <ChipsCombobox id={`b-${theme}`} />
          </Option>
          <Option
            title="C. Several, a count in the field"
            note="Questions 2 and 3: choosing several, one chip says how many are chosen and its × clears them all, and the list shows the chosen people first (Carbon)."
          >
            <CountCombobox id={`c-${theme}`} />
          </Option>
          <Option
            title="D. No matches, a row to create one, on a phone"
            note="Questions 6, 9, and 14: when nothing matches, a line says so in words and a row offers to create it, and at 320px on touch the list is as wide as the field, with 44px rows."
          >
            <CreateCombobox id={`d-${theme}`} />
          </Option>
        </Options>
      )}
    </Themes>
  ),
};
