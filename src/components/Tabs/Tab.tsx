import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "@/internal/cx";
import { warnIfUnnamed } from "@/internal/warn";

/**
 * The button attributes a Tab's props leave out, since everything else goes to its button: they'd give it a name other
 * than its label, contradict Base UI's state, hide it or take it out of the Tab order, or replace its label.
 */
export type TabLeftOut =
  | "aria-label"
  | "aria-labelledby"
  | "aria-selected"
  | "aria-controls"
  | "aria-disabled"
  | "aria-hidden"
  | "aria-pressed"
  | "aria-expanded"
  | "aria-checked"
  | "hidden"
  | "inert"
  | "role"
  | "tabIndex"
  | "dangerouslySetInnerHTML"
  | "autoFocus"
  | "defaultValue"
  | "defaultChecked";

interface OwnProps {
  /** Identifies the tab, and the `TabPanel` with the same `value` that it shows. Unique within its Tabs. */
  value: string;
  /**
   * The tab's label: a word or two, in sentence case, with no period. Required: the tab is named from it. Text and
   * inline content only, such as a Badge with a count.
   */
  children: Exclude<ReactNode, undefined | null | boolean>;
  /**
   * Stops the tab being selected. It can still be focused with the arrow keys, and is announced as unavailable. Prefer
   * removing a tab, or saying in its panel why it's empty.
   */
  disabled?: boolean;
  /** Applied to the tab's button, for layout. */
  className?: string;
  /** Reaches the tab's button. */
  ref?: Ref<HTMLButtonElement>;
}

/** Everything else goes to the tab's button, less what would rename it, change its state, or hide it. */
export type TabProps = Omit<HTMLAttributes<HTMLButtonElement>, keyof OwnProps | TabLeftOut> & OwnProps;

/** One tab in a `TabList`: a button that shows the `TabPanel` with the same `value`. The selected tab is underlined. */
export function Tab({ value, children, disabled, className, ref, onClick, ...rest }: TabProps) {
  warnIfUnnamed("Tab", children, {}, "Give it a non-empty label; the tab is named from it.");

  return (
    <BaseTabs.Tab
      {...withoutLeftOut(rest)}
      ref={ref}
      value={value}
      disabled={disabled}
      className={cx("tabs__tab", className)}
      onClick={(event) => {
        onClick?.(event);
        // Base UI scrolls a tab the arrow keys reach into view, but not one that's clicked: bring a tab cut off at the
        // row's edge into view, clear of its fade (the row's scroll-padding). Nearest, so nothing moves if it's in view.
        if (!disabled) event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
      }}
    >
      <span className="tabs__label">{children}</span>
    </BaseTabs.Tab>
  );
}

/**
 * Takes the left-out props off whatever was passed, so a prop the type doesn't allow, passed anyway from JavaScript or
 * with a cast, never reaches the button. `type` too: a tab is always a plain button, never a form's submit button.
 */
function withoutLeftOut(rest: object) {
  const {
    "aria-label": _label,
    "aria-labelledby": _labelledBy,
    "aria-selected": _selected,
    "aria-controls": _controls,
    "aria-disabled": _disabled,
    "aria-hidden": _hidden,
    "aria-pressed": _pressed,
    "aria-expanded": _expanded,
    "aria-checked": _checked,
    hidden: _hiddenAttribute,
    inert: _inert,
    role: _role,
    tabIndex: _tabIndex,
    dangerouslySetInnerHTML: _html,
    autoFocus: _autoFocus,
    defaultValue: _defaultValue,
    defaultChecked: _defaultChecked,
    type: _type,
    ...props
  } = rest as HTMLAttributes<HTMLButtonElement> & { inert?: boolean; type?: string };
  return props;
}
