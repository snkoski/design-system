import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Field } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import { useMemo, useRef } from "react";
import type { ReactNode, Ref } from "react";
import { ChipGroupContext } from "@/components/ChipGroup/context";
import { cx } from "@/internal/cx";
import { FieldError } from "@/internal/FieldError";
import { ReadOnlyNote } from "@/internal/ReadOnlyNote";
import { useResettableValues } from "@/internal/useResettableValues";
import { warnIfUnnamed } from "@/internal/warn";

/** A group needs a name a screen reader can announce: a visible label, or an `aria-label`. */
type Labelled =
  | {
      /** The visible label above the chips, naming the question they answer. Required unless `aria-label` is set. */
      label: Exclude<ReactNode, undefined | null | boolean>;
      /** Names the group for screen readers. Usually not needed when there is a `label`, which names it already. */
      "aria-label"?: string;
    }
  | {
      /** The visible label above the chips, naming the question they answer. Required unless `aria-label` is set. */
      label?: undefined;
      /** Names the group for screen readers when there's no visible label. Required without `label`. */
      "aria-label": string;
    };

interface OwnProps {
  /** The values of the chosen chips. Use with `onValueChange` to control the group. */
  value?: string[];
  /** The values of the chips that start chosen, when you don't control the group. Default: none. */
  defaultValue?: string[];
  /** Called when a chip is chosen or unchosen, with the values of every chosen chip. Not called by a form reset. */
  onValueChange?: (value: string[], eventDetails: BaseCheckboxGroup.ChangeEventDetails) => void;
  /** Identifies the field when the form is submitted. Every chosen chip submits its `value` under this name. */
  name?: string;
  /** Help text between the label and the chips, read before choosing. Linked to the group and to each chip. */
  description?: ReactNode;
  /** The message shown between the description and the chips when `invalid` is true, with an icon. Linked to the group and to each chip. */
  error?: ReactNode;
  /**
   * Marks every chip as failing validation. Pair it with `error` so the problem is in words, not just color.
   * There's no `required` prop: to ask for at least one choice, say "(required)" in the label, check the value,
   * and set `invalid` and `error`.
   */
  invalid?: boolean;
  /** Blocks all interaction with every chip and removes them from the tab order. A disabled group isn't submitted. */
  disabled?: boolean;
  /** Keeps every chip focusable, readable, and submitted, but blocks changes. Shows "Read only" beside the group's label. */
  readOnly?: boolean;
  /**
   * The id of the element with the `group` role, so a link can reach the group, such as an error summary's. A summary's link
   * focuses the group's Tab stop.
   */
  id?: string;
  /** Applied to the outer wrapper, so it's the place for layout classes such as margin. */
  className?: string;
  /** Reaches the element with the group role. */
  ref?: Ref<HTMLDivElement>;
  /** The chips: a `Chip` with a `value` for each option. */
  children?: ReactNode;
}

export type ChipGroupProps = Labelled &
  OwnProps &
  Omit<BaseCheckboxGroup.Props, "className" | "render" | "aria-label" | "allValues" | keyof OwnProps>;

/**
 * A labelled set of chips, any number of which can be chosen: "Skills: CSS, React, TypeScript". It's a group of
 * checkboxes drawn as pills that wrap into rows, for many short options where a list of checkboxes would be too tall:
 * skills, tags, filters. Each chip is a Tab stop, and Space chooses it. Built on Base UI's CheckboxGroup, Fieldset, and
 * Field, so the label, description, and error are linked to the group and every chip, and each chosen chip submits
 * its value under `name`. Put a `Chip` with a `value` inside for each option. For one choice, use a SegmentedControl
 * or RadioGroup; for a few options or long labels, a CheckboxGroup.
 */
export function ChipGroup({
  label,
  description,
  error,
  invalid,
  disabled,
  readOnly = false,
  name,
  value,
  defaultValue,
  onValueChange,
  className,
  ref,
  children,
  ...rest
}: ChipGroupProps) {
  const context = useMemo(() => ({ readOnly }), [readOnly]);
  warnIfUnnamed("ChipGroup", label, rest, "Give it a label or an aria-label.");

  // Base UI is always given the value, so a form reset can put it back (see useResettableValues)
  const groupRef = useRef<HTMLDivElement | null>(null);
  const { controlled, shown, setOwnValue } = useResettableValues({ value, defaultValue, groupRef });
  const handleValueChange = (next: string[], eventDetails: BaseCheckboxGroup.ChangeEventDetails) => {
    if (!controlled) setOwnValue(next);
    onValueChange?.(next, eventDetails);
  };

  return (
    <Field.Root ref={groupRef} className={cx("choice-group", "chip-group", className)} name={name} disabled={disabled} invalid={invalid}>
      <Fieldset.Root
        className="choice-group__group chip-group__group"
        render={<BaseCheckboxGroup {...rest} value={shown} onValueChange={handleValueChange} ref={ref} />}
      >
        {label !== undefined && (
          <Fieldset.Legend className="field-label chip-group__label">
            {label}
            {readOnly && !disabled && <ReadOnlyNote />}
          </Fieldset.Legend>
        )}
        {description && <Field.Description className="field-description chip-group__description">{description}</Field.Description>}
        {error && (
          <FieldError className="chip-group__error" match={invalid}>
            {error}
          </FieldError>
        )}
        <div className="chip-group__options">
          <ChipGroupContext.Provider value={context}>{children}</ChipGroupContext.Provider>
        </div>
      </Fieldset.Root>
    </Field.Root>
  );
}
