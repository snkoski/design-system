import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Check, ChevronDown, CircleCheck, Clock, FileText, Send, UserX } from "lucide-react";
import { NativeSelect } from "@/components/NativeSelect";
import { Option, Options, Themes } from "@/experiments/Revisit/Compare";
import "@/experiments/Mocks/list-popup.css";
import "@/experiments/Mocks/select.css";

const meta = {
  title: "Mocks/Select",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const currencies = [
  { value: "usd", label: "US dollar" },
  { value: "eur", label: "Euro" },
  { value: "gbp", label: "British pound" },
];

/** The real NativeSelect, closed, above the open mock, so the two fields can be compared */
function Currency({ id }: { id: string }) {
  return <NativeSelect label="Currency" name={`${id}-currency`} options={currencies} defaultValue="usd" />;
}

/**
 * The open field: a button drawn with NativeSelect's own classes, with the list hanging from it. Not a real select:
 * nothing opens, closes, or chooses.
 */
function OpenField({
  id,
  label,
  value,
  place,
  children,
}: {
  id: string;
  label: string;
  value: ReactNode;
  place?: "over";
  children: ReactNode;
}) {
  const labelId = `${id}-label`;
  return (
    <div className="text-field native-select">
      <span id={labelId} className="field-label">
        {label}
      </span>
      <div
        className="native-select__box mock-list-popup-anchor mock-select-anchor"
        data-width="trigger"
        data-place={place}
      >
        <button
          type="button"
          className="text-field__control native-select__control mock-select__trigger"
          id={`${id}-trigger`}
          aria-labelledby={`${labelId} ${id}-trigger`}
        >
          {value}
        </button>
        <ChevronDown className="native-select__icon" aria-hidden="true" />
        <div className="mock-list-popup">{children}</div>
      </div>
    </div>
  );
}

function Row({
  children,
  start,
  end,
  description,
  highlighted,
  selected,
}: {
  children: ReactNode;
  start?: ReactNode;
  end?: ReactNode;
  description?: string;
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
      <span className="mock-list-popup__text">
        <span>{children}</span>
        {description && <span className="mock-list-popup__description">{description}</span>}
      </span>
      {end}
    </button>
  );
}

const check = (on: boolean) => <Check className="mock-list-popup__check" data-hidden={on ? undefined : ""} />;
const box = (on: boolean) => (
  <span className="mock-list-popup__box" data-checked={on ? "" : undefined} aria-hidden="true">
    {on && <Check />}
  </span>
);
const avatar = (initials: string) => (
  <span className="mock-select__avatar" data-initials={initials} aria-hidden="true" />
);

function Stage({ children }: { children: ReactNode }) {
  return (
    <div className="mock-list-popup-stage" data-height="tall">
      {children}
      <div className="mock-list-popup-stage__block" aria-hidden="true" />
      <div className="mock-list-popup-stage__block" data-size="lg" aria-hidden="true" />
    </div>
  );
}

/** Option A: an icon on each option, the list below the field, a check at the end */
function StatusSelect({ id }: { id: string }) {
  return (
    <Stage>
      <Currency id={id} />
      <OpenField
        id={id}
        label="Status"
        value={
          <>
            <Send />
            <span className="mock-select__value">Sent</span>
          </>
        }
      >
        <Row start={<FileText className="mock-list-popup__icon" />} end={check(false)}>
          Draft
        </Row>
        <Row start={<Send className="mock-list-popup__icon" />} end={check(true)} selected>
          Sent
        </Row>
        <Row start={<CircleCheck className="mock-list-popup__icon" />} end={check(false)} highlighted>
          Paid
        </Row>
        <Row start={<Clock className="mock-list-popup__icon" />} end={check(false)}>
          Overdue
        </Row>
      </OpenField>
    </Stage>
  );
}

/** Option B: a picture and a second line, the list over the field, a check at the start, and a "No one" row */
function AssigneeSelect({ id }: { id: string }) {
  const people = [
    ["PS", "Priya Shah", "Designer"],
    ["ML", "Marcus Lee", "Developer"],
    ["AT", "Ana Torres", "Project manager"],
  ] as const;
  return (
    <Stage>
      <Currency id={id} />
      <OpenField
        id={id}
        label="Assignee"
        place="over"
        value={
          <>
            {avatar("PS")}
            <span className="mock-select__value">Priya Shah</span>
          </>
        }
      >
        <Row
          start={
            <>
              {check(false)}
              <span className="mock-select__avatar" aria-hidden="true">
                <UserX />
              </span>
            </>
          }
        >
          No one
        </Row>
        {people.map(([initials, name, role], index) => (
          <Row
            key={name}
            start={
              <>
                {check(index === 0)}
                {avatar(initials)}
              </>
            }
            description={role}
            selected={index === 0}
            highlighted={index === 1}
          >
            {name}
          </Row>
        ))}
      </OpenField>
    </Stage>
  );
}

const projects = ["Website redesign", "Brand refresh", "Annual report", "Mobile app", "Office move"];

/** Options C and D: several chosen. The list stays open while you choose. */
function ProjectsSelect({ id, value, mark }: { id: string; value: string; mark: "box" | "check" }) {
  return (
    <Stage>
      <Currency id={id} />
      <OpenField id={id} label="Projects" value={<span className="mock-select__value">{value}</span>}>
        {projects.map((name, index) => (
          <Row
            key={name}
            start={mark === "box" ? box(index < 3) : check(index < 3)}
            selected={index < 3}
            highlighted={index === 3}
          >
            {name}
          </Row>
        ))}
      </OpenField>
    </Stage>
  );
}

/**
 * Draft looks for Select (Linear SHA-20), Base UI's select for options that need more than plain text, side by side in
 * every theme. Each list is drawn open and static under a closed NativeSelect, so the two fields can be compared:
 * the open one uses NativeSelect's own field classes. The list is the look Menu and Combobox's mocks share. Nothing
 * here is decided.
 */
export const Options_: Story = {
  name: "Options",
  render: () => (
    <Themes>
      {(theme) => (
        <Options>
          <Option
            title="A. Icons, list below, check at the end"
            note="Questions 2, 6, and 10: each option has an icon, which the field repeats, the list always opens below the field, as wide as it, and a check at the end marks the chosen option."
          >
            <StatusSelect id={`a-${theme}`} />
          </Option>
          <Option
            title="B. Second line, list over the field"
            note="Questions 2, 5, 6, and 10: a picture and a second line, the list opens over the field with the chosen option where its value was (Base UI’s default), a check at the start, and a “No one” option clears it. The list covers the field’s own label."
          >
            <AssigneeSelect id={`b-${theme}`} />
          </Option>
          <Option
            title="C. Several, a count in the field"
            note="Questions 4 and 10: choosing several, each option has a checkbox, and the closed field says how many are chosen."
          >
            <ProjectsSelect id={`c-${theme}`} value="3 projects" mark="box" />
          </Option>
          <Option
            title="D. Several, the first and how many more"
            note="Questions 4 and 10: choosing several, a check marks each chosen option, and the field shows the first one and a count of the rest."
          >
            <ProjectsSelect id={`d-${theme}`} value="Website redesign and 2 more" mark="check" />
          </Option>
        </Options>
      )}
    </Themes>
  ),
};
