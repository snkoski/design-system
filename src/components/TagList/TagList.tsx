import { useCallback, useLayoutEffect, useRef } from "react";
import type { HTMLAttributes, ReactNode, Ref, RefObject } from "react";
import { cx } from "@/internal/cx";
import { useMergedRef } from "@/internal/useMergedRef";
import { warnIfUnnamed } from "@/internal/warn";

/** A tag list needs a name a screen reader can announce: an `aria-label`, or the id of a visible heading. */
type Named =
  | {
      /** Names the list for screen readers, such as "Skills". Required unless `aria-labelledby` is set. */
      "aria-label": string;
      /** The id of a visible heading or text the page owns that names the list, such as an `<h3>` above it. */
      "aria-labelledby"?: string;
    }
  | {
      /** Names the list for screen readers, such as "Skills". */
      "aria-label"?: string;
      /**
       * The id of a visible heading or text the page owns that names the list, such as an `<h3 id="skills">` above it.
       * Required unless `aria-label` is set. Not the add field's label: it names the field, not the list.
       */
      "aria-labelledby": string;
    };

interface OwnProps {
  /**
   * The tags: a `Tag` for each, keyed by a stable value such as its id, never its position. Only Tags go inside; a
   * button or field that adds tags goes beside the list. Keep the list rendered when it has no tags, so it can move
   * focus when the last one is removed.
   */
  children?: ReactNode;
  /**
   * Where focus goes when the last tag is removed, such as the field that adds tags. If it's missing, or can't take
   * focus, focus goes to the list itself.
   */
  emptyFocusRef?: RefObject<HTMLElement | null>;
  /** Applied to the `<ul>`, for layout such as margin. */
  className?: string;
  /** Reaches the `<ul>`. */
  ref?: Ref<HTMLUListElement>;
}

export type TagListProps = Omit<
  HTMLAttributes<HTMLUListElement>,
  keyof OwnProps | "role" | "tabIndex" | "aria-label" | "aria-labelledby"
> &
  OwnProps &
  Named;

/** The remove button that last had focus in this list, and its place among the list's remove buttons */
interface Remembered {
  button: HTMLElement;
  index: number;
}

const removeButtonsIn = (list: HTMLElement) => [...list.querySelectorAll<HTMLElement>(".tag-list__remove")];

/**
 * A list of tags: short labels for things a person added and can take away, such as skills on a profile, each with a
 * remove button. When a tag's remove button is pressed and the page removes the tag, the list moves focus to the next
 * tag's remove button, else the previous one's, else `emptyFocusRef`, else the list itself, so focus never falls to
 * the top of the page.
 */
export function TagList({ children, emptyFocusRef, className, ref, ...rest }: TagListProps) {
  // Left out of the type, and dropped if passed anyway: it's always a list, and never a Tab stop
  const { role: _role, tabIndex: _tabIndex, ...props } = rest as typeof rest & { role?: string; tabIndex?: number };
  const own = useRef<HTMLUListElement>(null);
  const mergedRef = useMergedRef(own, ref);
  const remembered = useRef<Remembered | null>(null);
  const emptyFocus = useRef(emptyFocusRef);

  warnIfUnnamed("TagList", undefined, rest, "Pass a non-empty aria-label, or aria-labelledby with the id of a visible heading.");

  // Runs after every change to the list: its own renders, and tags a page component inside it removed by itself
  const check = useCallback(() => {
    const list = own.current;
    const last = remembered.current;
    if (!list || !last) return;
    if (list.contains(last.button)) {
      // Still here: keep its place up to date, in case tags before it were removed
      last.index = removeButtonsIn(list).indexOf(last.button);
      return;
    }
    remembered.current = null;
    // Only move focus that was lost with the button. If it's somewhere else, the person has moved on.
    const active = document.activeElement;
    if (active && active !== document.body && active !== list) return;
    const buttons = removeButtonsIn(list);
    const next = buttons[last.index] ?? buttons.at(-1);
    if (next) {
      next.focus();
      return;
    }
    const fallback = emptyFocus.current?.current;
    if (fallback) {
      fallback.focus();
      if (document.activeElement === fallback) return;
    }
    list.focus();
  }, []);

  // Subscribed in a layout effect, so the list is listening from the moment it's on the page. A passive effect runs a
  // moment later, and a tag removed before then would drop focus to <body>.
  useLayoutEffect(() => {
    const list = own.current;
    if (!list) return;
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      // A click on a gap or a tag's words focuses the list itself: keep the place
      if (target === list) return;
      if (target instanceof HTMLElement && target.matches(".tag-list__remove") && list.contains(target)) {
        remembered.current = { button: target, index: removeButtonsIn(list).indexOf(target) };
      } else {
        remembered.current = null; // focus left the list: the person moved on
      }
    };
    const observer = new MutationObserver(check);
    observer.observe(list, { childList: true, subtree: true });
    document.addEventListener("focusin", onFocusIn);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [check]);

  // No dependency list: every render of the list checks, in the same commit as the removal
  useLayoutEffect(() => {
    emptyFocus.current = emptyFocusRef;
    check();
  });

  return (
    <ul {...props} ref={mergedRef} className={cx("tag-list", className)} role="list" tabIndex={-1}>
      {children}
    </ul>
  );
}
