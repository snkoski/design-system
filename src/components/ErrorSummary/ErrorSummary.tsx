import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { FocusEvent, HTMLAttributes, MouseEvent, Ref } from "react";
import { cx } from "@/internal/cx";
import { ErrorIcon } from "@/internal/ErrorIcon";
import { focusField, scrollThenFocus } from "@/internal/focusField";
import { warn } from "@/internal/warn";

/** One error in the summary: the field it's about, and the words of its error. */
export interface ErrorSummaryItem {
  /** The `id` of the field the error is about, as the field's own `id` prop sets it. The item links to it. */
  id: string;
  /** The words of the field's error, the same as the message shown next to the field. Plain text: it's a link's text. */
  message: string;
}

/** What `ref` gives the page: a way to move focus to the summary again on a later failed submit. */
export interface ErrorSummaryHandle {
  /** Focuses the summary's heading (2 or more items), its one field (1 item), or nothing (0), once the latest items have rendered. */
  focus(): void;
}

/** The heading's level. No `1`: a page has one `<h1>`. */
export type ErrorSummaryHeadingLevel = 2 | 3 | 4 | 5 | 6;

export type ErrorSummaryProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  | "children"
  | "role"
  | "tabIndex"
  | "aria-label"
  | "aria-labelledby"
  | "aria-hidden"
  | "aria-live"
  | "aria-atomic"
  | "autoFocus"
  | "className"
> & {
  /**
   * The errors from the last time the form was sent, in the order of their fields on the page. Keep them in state
   * when the form is sent, and change them only when it's sent again, not as fields are fixed. With 2 or more, the
   * summary shows them as links to their fields. With 1, it shows nothing and that field takes focus instead.
   */
  items: ReadonlyArray<ErrorSummaryItem>;
  /** The heading's words. Default: "There was a problem". */
  heading?: string;
  /** The heading's level, so no level is skipped: `2` under a page's `<h1>`, `3` under an `<h2>`. Default: `2`. */
  headingLevel?: ErrorSummaryHeadingLevel;
  /**
   * Moves focus when the summary appears (when `items` stops being empty): to its heading, or with one item to that
   * field. Turn it off only for a summary shown without a submit, such as in docs. Default: `true`.
   */
  focusOnAppear?: boolean;
  /** Applied to the outer `<div>`, for layout such as margin. */
  className?: string;
  /** Gets `{ focus() }`: call it on every failed submit, in the same handler that sets the new items. */
  ref?: Ref<ErrorSummaryHandle>;
};

/** Attributes left out of the props type, since each would break the summary. TypeScript can't stop hyphenated ones. */
type Stray = {
  role?: unknown;
  tabIndex?: unknown;
  "aria-label"?: unknown;
  "aria-labelledby"?: unknown;
  "aria-hidden"?: unknown;
  "aria-live"?: unknown;
  "aria-atomic"?: unknown;
  autoFocus?: unknown;
};

/** Focuses the field an item is about, if it's on the page. */
function focusItem(item: ErrorSummaryItem) {
  const element = document.getElementById(item.id);
  if (element) focusField(element);
}

/**
 * The problems with a form, listed at its top after a submit fails with two or more errors, each a link to its
 * field. It takes focus when it appears, so keyboard and screen reader users hear "There was a problem" and can jump
 * to each field; a link scrolls the field's label and error into view and focuses its control. With one error it
 * shows nothing and moves focus to that field instead. Follows GOV.UK's error summary.
 *
 * The page decides what's wrong and when: keep the items from the last submit in state, and on every failed submit
 * after the first, call `ref.current.focus()` in the same handler that sets them. Add "Error: " to the start of the
 * page's `<title>` while errors are showing. Plain HTML: there's no Base UI part for it.
 */
export function ErrorSummary({
  items,
  heading = "There was a problem",
  headingLevel = 2,
  focusOnAppear = true,
  className,
  ref,
  onFocus,
  onBlur,
  ...rest
}: ErrorSummaryProps) {
  // Drop what the type leaves out, in case it's passed anyway
  const {
    role: _role,
    tabIndex: _tabIndex,
    "aria-label": _label,
    "aria-labelledby": _labelledBy,
    "aria-hidden": _hidden,
    "aria-live": _live,
    "aria-atomic": _atomic,
    autoFocus: _autoFocus,
    ...attributes
  } = rest as typeof rest & Stray;

  const shows = items.length >= 2;
  for (const item of items) {
    if (!item.message.trim()) {
      warn(
        "ErrorSummary",
        'has an item with no message, so its link has no name. Give each item the same words as its field\'s error, such as "Enter an email address like name@example.com."',
      );
    }
    if (!item.id.trim()) {
      warn("ErrorSummary", "has an item with no id, so its link goes nowhere. Give each item the id of the field it's about.");
    }
  }
  if (shows && !heading.trim()) {
    warn("ErrorSummary", 'has an empty heading, so the summary has no name. Leave heading out for "There was a problem".');
  }

  const boxRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Focuses the heading (2+ items), the one field (1), or nothing (0), for these items
  const moveFocus = (current: ReadonlyArray<ErrorSummaryItem>) => {
    if (current.length >= 2) {
      if (boxRef.current && headingRef.current) scrollThenFocus(boxRef.current, headingRef.current);
    } else if (current.length === 1) {
      focusItem(current[0]!);
    }
  };

  // focus() bumps a counter in this component's state, and an effect keyed to it moves focus. React renders state
  // set in the same handler (or the same continuation after an await) together, so the page's new items arrive in
  // the same render, and the effect sees them. The effect is keyed to the counter alone: only a new request moves
  // focus, with that render's items.
  const [focusRequest, setFocusRequest] = useState(0);
  useImperativeHandle(ref, () => ({ focus: () => setFocusRequest((count) => count + 1) }), []);
  useEffect(() => {
    if (focusRequest > 0) moveFocus(items);
  }, [focusRequest]);

  // Appearing, when the items stop being empty, files the same request rather than moving focus at once: a field
  // rendered with the summary may not have its id yet (Base UI sets a field's id one render after its first, and
  // RatingSlider in a layout effect), and the request's render comes after theirs. Any other change to the items
  // moves nothing, so a page rebuilding them as someone types can't steal focus. Keyed to the items alone:
  // focusOnAppear turning on while it shows isn't appearing.
  const hadItems = useRef(false);
  useEffect(() => {
    const hasItems = items.length > 0;
    if (hasItems && !hadItems.current && focusOnAppear) setFocusRequest((count) => count + 1);
    hadItems.current = hasItems;
  }, [items]);

  // When it stops showing while focus is inside it (2+ items down to 1), the one field left takes focus, so focus
  // doesn't drop to <body>. React sends no blur for an element it removes, so the flag still says "had focus" here.
  const focusInside = useRef(false);
  const showed = useRef(shows);
  useLayoutEffect(() => {
    if (showed.current && !shows && focusInside.current && items.length === 1) focusItem(items[0]!);
    if (!shows) focusInside.current = false;
    showed.current = shows;
  }, [shows, items]);

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    focusInside.current = true;
    onFocus?.(event);
  };
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) focusInside.current = false;
    onBlur?.(event);
  };

  // A plain click (or Enter) on a link: scroll the field's label and error into view, then focus its control,
  // instead of the browser's jump, which would hide them above the window's top edge. A click with a modifier key
  // (a new tab, a download) stays the browser's.
  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const element = document.getElementById(id);
    if (!element) {
      warn("ErrorSummary", `links to "#${id}", but nothing on the page has that id. Give the field id="${id}", or fix the item's id.`);
      return;
    }
    event.preventDefault();
    focusField(element);
  };

  if (!shows) return null;
  const Heading = `h${headingLevel}` as const;
  return (
    <div {...attributes} ref={boxRef} className={cx("error-summary", className)} onFocus={handleFocus} onBlur={handleBlur}>
      <Heading ref={headingRef} className="error-summary__heading" tabIndex={-1}>
        <ErrorIcon className="error-summary__icon" />
        {heading}
      </Heading>
      <ul className="error-summary__list">
        {items.map((item) => (
          <li key={item.id} className="error-summary__item">
            <a className="error-summary__link" href={`#${encodeURIComponent(item.id)}`} onClick={(event) => handleLinkClick(event, item.id)}>
              {item.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
