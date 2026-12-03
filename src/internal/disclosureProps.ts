import type { HTMLAttributes } from "react";

/**
 * The button attributes a Collapsible's or an AccordionItem's props leave out, since everything else they're given goes
 * to their button: they'd give it a name other than its words, contradict Base UI's state, hide it or take it out of
 * the Tab order, or replace its words.
 */
export type DisclosureLeftOut =
  | "aria-label"
  | "aria-labelledby"
  | "aria-expanded"
  | "aria-controls"
  | "aria-pressed"
  | "aria-disabled"
  | "aria-hidden"
  | "hidden"
  | "inert"
  | "role"
  | "tabIndex"
  | "dangerouslySetInnerHTML"
  | "defaultValue"
  | "defaultChecked";

/**
 * Takes the left-out props off whatever was passed, so a prop the type doesn't allow, passed anyway from JavaScript or
 * with a cast, never reaches the button.
 */
export function withoutLeftOut(rest: object) {
  const {
    "aria-label": _label,
    "aria-labelledby": _labelledBy,
    "aria-expanded": _expanded,
    "aria-controls": _controls,
    "aria-pressed": _pressed,
    "aria-disabled": _disabled,
    "aria-hidden": _hidden,
    hidden: _hiddenAttribute,
    inert: _inert,
    role: _role,
    tabIndex: _tabIndex,
    dangerouslySetInnerHTML: _html,
    defaultValue: _defaultValue,
    defaultChecked: _defaultChecked,
    ...props
  } = rest as HTMLAttributes<HTMLButtonElement> & { inert?: boolean };
  return props;
}
