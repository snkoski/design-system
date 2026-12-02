/**
 * A warning triangle with an exclamation mark, drawn as Lucide's triangle-alert: the icon beside every form
 * control's error (FieldError) and an error summary's heading (ErrorSummary). Hidden from screen readers, because
 * the words beside it carry the meaning. Its size and line width come from the CSS of the part that draws it.
 * Internal: not exported from the package.
 */
export function ErrorIcon({
  className,
}: {
  /** The class of the part that draws it, such as `field-error__icon`. */
  className: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}
