import { useId } from "react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "@/internal/cx";
import { warnIfUnnamed } from "@/internal/warn";

/** Plain text and numbers, alone or mixed, as in `{count} years`. */
export type TagText = string | number | ReadonlyArray<string | number>;

interface OwnProps {
  /**
   * The words: what the person added, such as "TypeScript" or "Remote". Plain text and numbers only, so nothing
   * clickable ends up inside. The remove button is named from them: "Remove TypeScript".
   */
  children: TagText;
  /**
   * Called when the remove button is pressed, by a click, Enter, or Space. Remove the tag from your data here: the
   * tag doesn't remove itself. To ask first in a dialog, remove it after the dialog has closed, so focus can move on
   * to the next tag.
   */
  onRemove: () => void;
  /** Applied to the `<li>`, for layout such as margin. */
  className?: string;
  /** Reaches the `<li>`. */
  ref?: Ref<HTMLLIElement>;
}

export type TagProps = Omit<
  HTMLAttributes<HTMLLIElement>,
  keyof OwnProps | "role" | "tabIndex" | "aria-label" | "aria-labelledby"
> &
  OwnProps;

/** Lucide's X, drawn inline like FileInput's and Rating's, so the package doesn't depend on an icon library */
function RemoveIcon() {
  return (
    <svg
      className="tag-list__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

/**
 * One tag in a `TagList`: its words, and a remove button named "Remove" and the words, such as "Remove TypeScript".
 * Use it only inside a TagList, which moves focus to the next tag after one is removed.
 */
export function Tag({ children, onRemove, className, ref, ...rest }: TagProps) {
  // Left out of the type, and dropped if passed anyway: the item isn't a Tab stop, and a name on it would name the
  // item, not its button
  const {
    role: _role,
    tabIndex: _tabIndex,
    "aria-label": _label,
    "aria-labelledby": _labelledBy,
    ...props
  } = rest as typeof rest & { role?: string; tabIndex?: number; "aria-label"?: string; "aria-labelledby"?: string };
  const removeId = useId();
  const labelId = useId();

  warnIfUnnamed("Tag", children as ReactNode, {}, "Give it non-empty words as its children; its remove button is named from them.");

  return (
    <li {...props} ref={ref} className={cx("tag-list__tag", className)}>
      <span className="tag-list__label" id={labelId}>
        {children}
      </span>
      {/* Named "Remove" and the words, read from the words themselves, so a screen reader hears them once */}
      <button type="button" className="tag-list__remove" aria-labelledby={`${removeId} ${labelId}`} onClick={() => onRemove()}>
        <span className="visually-hidden" id={removeId}>
          Remove
        </span>
        <RemoveIcon />
      </button>
    </li>
  );
}
