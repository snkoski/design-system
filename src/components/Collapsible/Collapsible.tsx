import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "@/internal/cx";
import { DisclosureIcon } from "@/internal/DisclosureIcon";
import { withoutLeftOut } from "@/internal/disclosureProps";
import type { DisclosureLeftOut } from "@/internal/disclosureProps";
import { warnIfUnnamed } from "@/internal/warn";

interface OwnProps {
  /**
   * The button's words, saying what opens: "Show salary details". Required: the button is named from them. Text and
   * inline content only, such as a Badge: no links or buttons, which can't go inside a button.
   */
  label: Exclude<ReactNode, undefined | null | boolean>;
  /** What the button shows and hides. While closed it stays in the page, hidden, so find-in-page can find and open it. */
  children: ReactNode;
  /** Whether it's open. Use with `onOpenChange` to control it. */
  open?: boolean;
  /** Whether it starts open, when you don't control it. Default: `false`. */
  defaultOpen?: boolean;
  /** Called when it opens or closes: by the button, or by find-in-page finding words inside it. */
  onOpenChange?: (open: boolean, eventDetails: BaseCollapsible.Root.ChangeEventDetails) => void;
  /** Applied to the outer `<div>`, for layout such as margin. The only prop that goes there. */
  className?: string;
  /** Reaches the button, so a page can focus it. */
  ref?: Ref<HTMLButtonElement>;
}

/** Everything but `className` goes to the button, less what would rename it, change its state, or hide it. */
export type CollapsibleProps = Omit<HTMLAttributes<HTMLButtonElement>, keyof OwnProps | DisclosureLeftOut> & OwnProps;

/**
 * One piece of content hidden under a button, such as "Show salary details". The button opens and closes it. Use it
 * for short, optional detail, never for something everyone needs, an error, or a step required to finish a task.
 */
export function Collapsible({ label, children, open, defaultOpen, onOpenChange, className, ref, ...rest }: CollapsibleProps) {
  warnIfUnnamed("Collapsible", label, {}, "Give it a non-empty label; its button is named from it.");

  return (
    <BaseCollapsible.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} className={cx("collapsible", className)}>
      <BaseCollapsible.Trigger {...withoutLeftOut(rest)} ref={ref} className="disclosure__trigger collapsible__trigger">
        <DisclosureIcon />
        <span className="disclosure__label">{label}</span>
      </BaseCollapsible.Trigger>
      {/* Closed content stays in the page, hidden until found, so find-in-page can find and open it */}
      <BaseCollapsible.Panel hiddenUntilFound className="disclosure__panel collapsible__panel">
        <div className="collapsible__content">{children}</div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}
