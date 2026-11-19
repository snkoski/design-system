import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Field } from "@base-ui/react/field";
import { useContext } from "react";
import type { ReactNode, Ref } from "react";
import { ChipGroupContext } from "@/components/ChipGroup/context";
import { cx } from "@/internal/cx";
import { warnIfUnnamed } from "@/internal/warn";

interface OwnProps {
  /** The chip's words, shown inside it. They name it for screen readers, so keep them to one to three words. Required. */
  children: Exclude<ReactNode, undefined | null | boolean>;
  /** What the group's value lists, and what the form submits, when this chip is chosen. Unique within its group. Required. */
  value: string;
  /** Blocks this chip only: it can't be chosen, leaves the tab order, and isn't submitted. Disable them all on the ChipGroup. */
  disabled?: boolean;
  /** Applied to the chip's wrapper, so it's the place for layout classes. */
  className?: string;
  /** Reaches the focusable chip element, which has the checkbox role. */
  ref?: Ref<HTMLElement>;
}

export type ChipProps = OwnProps &
  Omit<
    BaseCheckbox.Root.Props,
    | "className"
    | "render"
    | "nativeButton"
    | "children"
    | "aria-label"
    | "aria-labelledby"
    | "checked"
    | "defaultChecked"
    | "onCheckedChange"
    | "indeterminate"
    | "parent"
    | "uncheckedValue"
    | "name"
    | "required"
    | "readOnly"
    | "form"
    | "id"
    | "inputRef"
    | keyof OwnProps
  >;

/** Lucide's plus and check, both always drawn, so a chip is as wide chosen as not. CSS shows one of them. */
function Icons() {
  const svg = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    focusable: "false",
  } as const;
  return (
    <span className="chip__icons" aria-hidden="true">
      <svg className="chip__plus" {...svg}>
        <path d="M5 12h14M12 5v14" />
      </svg>
      <svg className="chip__check" {...svg}>
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  );
}

/**
 * One option in a ChipGroup: a pill with a plus that turns into a check when it's chosen. It's a checkbox, so a screen
 * reader hears "TypeScript, checkbox, checked", and Space chooses it. Its words are its name. Only works inside a
 * ChipGroup, which owns the name, the chosen values, and whether the chips are invalid or read-only.
 */
export function Chip({ children, value, disabled, className, ...rest }: ChipProps) {
  // Left out of the type, and dropped if passed anyway: either would replace the chip's words as its name
  const { "aria-label": _label, "aria-labelledby": _labelledBy, ...props } = rest as typeof rest & {
    "aria-label"?: string;
    "aria-labelledby"?: string;
  };
  const group = useContext(ChipGroupContext);
  warnIfUnnamed("Chip", children, {}, "Give it label text (children).");

  return (
    <Field.Item className={cx("chip", className)} disabled={disabled}>
      <BaseCheckbox.Root {...props} className="chip__control" value={value} disabled={disabled} readOnly={group?.readOnly}>
        <Icons />
        <span className="chip__label">{children}</span>
      </BaseCheckbox.Root>
    </Field.Item>
  );
}
