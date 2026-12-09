import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "@/internal/cx";

interface OwnProps {
  /** Identifies the panel: it shows while the `Tab` with the same `value` is selected. */
  value: string;
  /** What the panel shows. While its tab isn't selected it stays in the page, hidden. */
  children: ReactNode;
  /**
   * Applied to the panel, for spacing only. Don't set `display` (such as Tailwind's `flex`): it would show the panel
   * while it's hidden. Lay out the content inside it instead.
   */
  className?: string;
  /** Reaches the panel. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Attributes the panel leaves out: its name is its tab's, it's hidden and shown by its tab, it's a Tab stop only while
 * shown, and its id is the one its tab points at.
 */
type PanelLeftOut = "role" | "hidden" | "inert" | "tabIndex" | "aria-label" | "aria-labelledby" | "aria-hidden" | "id";

export type TabPanelProps = Omit<HTMLAttributes<HTMLDivElement>, keyof OwnProps | PanelLeftOut> & OwnProps;

/**
 * The content one `Tab` shows, named by that tab. While shown it's a Tab stop after the tabs, so it can be reached
 * even with nothing to focus inside. While hidden it stays in the page, so what's typed in it is kept.
 */
export function TabPanel({ value, children, className, ref, ...rest }: TabPanelProps) {
  // Left out of the type, and dropped if passed anyway. A page's id would cut the panel off from its tab, whose
  // aria-controls keeps Base UI's id.
  const {
    role: _role,
    hidden: _hidden,
    inert: _inert,
    tabIndex: _tabIndex,
    "aria-label": _label,
    "aria-labelledby": _labelledBy,
    "aria-hidden": _ariaHidden,
    id: _id,
    ...props
  } = rest as typeof rest & Partial<Record<PanelLeftOut, unknown>>;

  return (
    // keepMounted: hidden panels stay in the page, hidden and inert, so their fields keep what was typed
    <BaseTabs.Panel {...props} ref={ref} value={value} keepMounted className={cx("tabs__panel", className)}>
      {children}
    </BaseTabs.Panel>
  );
}
