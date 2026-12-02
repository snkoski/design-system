import { Field } from "@base-ui/react/field";
import type { ReactNode } from "react";
import { cx } from "@/internal/cx";
import { ErrorIcon } from "@/internal/ErrorIcon";

/**
 * The error message every form control shows when it's invalid: an icon and words, so the problem is never
 * only a color. Built on Base UI's Field.Error, so it's linked to the field's control for screen readers.
 * The message starts with a visually hidden "Error:", so a screen reader, which hears the field's description and
 * error one after the other, can tell where the problem starts. Each control renders it between its label (and
 * description) and the control itself. Place it inside a Field.Root. Internal: not exported from the package.
 */
export function FieldError({
  className,
  match,
  children,
}: {
  /** The component's own class for this part, such as `checkbox__error`, added next to `field-error`. */
  className?: string;
  /** Shows the message when true. Pass the control's `invalid` prop. */
  match: boolean | undefined;
  /** The message. */
  children: ReactNode;
}) {
  return (
    <Field.Error className={cx("field-error", className)} match={match}>
      <ErrorIcon className="field-error__icon" />
      {/* The space between them is its own text node: a space inside the prefix is trimmed when screen readers
          join the parts, which would read "Error:Enter". Between flex items it takes no room on screen. */}
      <span className="visually-hidden field-error__prefix">Error:</span> <span>{children}</span>
    </Field.Error>
  );
}
