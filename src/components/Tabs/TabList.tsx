import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "@/internal/cx";
import { warnIfUnnamed } from "@/internal/warn";

/** A tab list needs a name a screen reader can announce: an `aria-label`, or the id of a visible heading. */
type Named =
  | {
      /** Names the tab list for screen readers, such as "Application". Required unless `aria-labelledby` is set. */
      "aria-label": string;
      /** The id of a visible heading or text the page owns that names the tab list, such as an `<h2>` above it. */
      "aria-labelledby"?: string;
    }
  | {
      /** Names the tab list for screen readers, such as "Application". */
      "aria-label"?: string;
      /**
       * The id of a visible heading or text the page owns that names the tab list, such as an `<h2 id="application">`
       * above it. Required unless `aria-label` is set.
       */
      "aria-labelledby": string;
    };

interface OwnProps {
  /** The tabs: a `Tab` for each section. Only Tabs go inside; a button beside the row goes in a wrapper around it. */
  children: ReactNode;
  /** Applied to the row, for layout such as margin. */
  className?: string;
  /** Reaches the row, the element with the `tablist` role. */
  ref?: Ref<HTMLDivElement>;
}

/** Attributes the row leaves out: they'd change what it is, describe keys it doesn't use, or add a second Tab stop. */
type ListLeftOut = "aria-label" | "aria-labelledby" | "role" | "aria-orientation" | "tabIndex";

export type TabListProps = Named & OwnProps & Omit<HTMLAttributes<HTMLDivElement>, keyof OwnProps | ListLeftOut>;

/**
 * The row of tabs in a `Tabs`, with a line under it. It's one Tab stop, on the selected tab; Left and Right move
 * between tabs and show each one's panel, Home and End go to the first and last. Tabs that don't fit stay on one
 * line and scroll sideways, and the row fades out at whichever edge has more.
 */
export function TabList({ children, className, ref, ...rest }: TabListProps) {
  warnIfUnnamed("TabList", undefined, rest, "Pass a non-empty aria-label, or aria-labelledby with the id of a visible heading.");
  // Left out of the type, and dropped if passed anyway
  const {
    role: _role,
    "aria-orientation": _orientation,
    tabIndex: _tabIndex,
    ...props
  } = rest as typeof rest & { role?: string; "aria-orientation"?: string; tabIndex?: number };

  return (
    // activateOnFocus: the arrow keys show each tab's panel as they reach it, since every panel is already in the page
    <BaseTabs.List {...props} ref={ref} activateOnFocus className={cx("tabs__list", className)}>
      {children}
    </BaseTabs.List>
  );
}
