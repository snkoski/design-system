import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { useLayoutEffect, useRef } from "react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "@/internal/cx";
import { useMergedRef } from "@/internal/useMergedRef";
import { warn } from "@/internal/warn";

interface OwnProps {
  /** A `TabList` holding a `Tab` for each section, and a `TabPanel` for each, matched by `value`. */
  children: ReactNode;
  /** The `value` of the selected tab. Use with `onValueChange` to control it. */
  value?: string;
  /**
   * The `value` of the tab selected at the start, when you don't control it. Default: the first tab that isn't
   * disabled. Set it when the first tab is disabled and the page is rendered on the server, which can't tell which tabs
   * are. Its tab must be there from the first render, or the first tab is shown instead (a dev warning says so).
   */
  defaultValue?: string;
  /**
   * Called with the selected tab's `value` whenever it changes. `eventDetails.reason` says why: `"none"` when a person
   * picks a tab. When you don't control it, Tabs also picks a tab itself: `"initial"` on the first render with no
   * `defaultValue`, `"missing"` when `defaultValue` matches no tab or the selected tab is removed, and `"disabled"` when
   * the selected tab becomes disabled. Check for `"none"` to hear only a person's choices. If every tab is removed or
   * disabled, nothing is selected (and this isn't called) until a person picks one.
   */
  onValueChange?: (value: string, eventDetails: BaseTabs.Root.ChangeEventDetails) => void;
  /** Applied to the outer `<div>`, for layout such as margin. */
  className?: string;
  /** Reaches the outer `<div>`. */
  ref?: Ref<HTMLDivElement>;
}

/** Every other attribute goes to the outer `<div>`, except `role`, which would change what it is. */
export type TabsProps = Omit<HTMLAttributes<HTMLDivElement>, keyof OwnProps | "role" | "defaultChecked"> & OwnProps;

/**
 * A row of tabs above their panels: choosing a tab shows its panel in the same place and hides the others. For two to
 * about six sections of one thing that people look at one at a time. Made of a `TabList` of `Tab`s and a `TabPanel`
 * for each. Hidden panels stay in the page, so what's typed in them is kept. The arrow keys move between tabs and show
 * each one's panel as they go.
 */
export function Tabs({
  children,
  value,
  defaultValue,
  onValueChange,
  onPointerDownCapture,
  onKeyDownCapture,
  className,
  ref,
  ...rest
}: TabsProps) {
  // Left out of the type, and dropped if passed anyway: it's a plain container
  const { role: _role, ...props } = rest as typeof rest & { role?: string };

  // A click on a tab focuses it first, and the arrow keys' "show on focus" reports that, then the click reports the
  // same change again. A page that takes the change never hears the second, but one that turns it down (an "unsaved
  // changes" check) would hear every click twice. So a click repeating the change its own focus just reported is
  // dropped. A new press of a key or pointer forgets it, so a later click on a tab the page turned down asks again.
  const focusChange = useRef<{ value: string; trigger: Element | undefined } | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const setRef = useMergedRef(rootRef, ref);

  // Whether one of this Tabs' own tabs has ever been selected, so the warning below can tell a defaultValue that
  // never matched (Base UI's "missing" before anything was selected) from a selected tab removed later (also
  // "missing"). Tabs nested in a panel are skipped: they have their own root.
  const everSelected = useRef(false);
  useLayoutEffect(() => {
    if (process.env.NODE_ENV === "production" || everSelected.current) return;
    const root = rootRef.current;
    if (!root) return;
    for (const tab of root.querySelectorAll('[role="tab"][aria-selected="true"]')) {
      if (tab.closest(".tabs") === root) everSelected.current = true;
    }
  });

  return (
    <BaseTabs.Root
      {...props}
      ref={setRef}
      onPointerDownCapture={(event) => {
        focusChange.current = null;
        onPointerDownCapture?.(event);
      }}
      onKeyDownCapture={(event) => {
        focusChange.current = null;
        onKeyDownCapture?.(event);
      }}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next: string | null, eventDetails) => {
        // Base UI sends null only when no tab is left to pick; a person's choice is never null
        if (next === null) return;
        if (eventDetails.reason === "none") {
          const last = focusChange.current;
          focusChange.current = null;
          const type = eventDetails.event?.type;
          if (type === "click" && last?.value === next && last.trigger === eventDetails.trigger) return;
          if (type === "focusin" || type === "focus") focusChange.current = { value: next, trigger: eventDetails.trigger };
        }
        if (eventDetails.reason === "missing" && defaultValue !== undefined && value === undefined && !everSelected.current) {
          warn(
            "Tabs",
            `defaultValue "${defaultValue}" matches no tab when it first renders, so it shows the first tab instead. Render that tab from the start, or control the value.`,
          );
        }
        onValueChange?.(next, eventDetails);
      }}
      className={cx("tabs", className)}
    >
      {children}
    </BaseTabs.Root>
  );
}
