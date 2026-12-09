import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { use } from "react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { AccordionContext } from "@/components/Accordion/context";
import { cx } from "@/internal/cx";
import { DisclosureIcon } from "@/internal/DisclosureIcon";
import { withoutLeftOut } from "@/internal/disclosureProps";
import type { DisclosureLeftOut } from "@/internal/disclosureProps";
import { warnIfUnnamed } from "@/internal/warn";

interface OwnProps {
  /**
   * The section's title, in its heading: short, in sentence case, with no period. Required: the section's button is
   * named from it. Text and inline content only, such as a Badge: no links or buttons, which can't go inside a button.
   */
  title: Exclude<ReactNode, undefined | null | boolean>;
  /** What the section shows and hides. While closed it stays in the page, hidden, so find-in-page can find and open it. */
  children: ReactNode;
  /** Identifies the section in the Accordion's `value`, `defaultValue`, and `onValueChange`. Default: an id Base UI makes up. */
  value?: string;
  /** Applied to the section's `<div>`, for layout. The only prop that goes there. */
  className?: string;
  /** Reaches the section's button, so a page can focus it. */
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Everything but `className` goes to the section's button, less what would rename it, change its state, or hide it,
 * and the HTML `title` attribute, since `title` here is the heading.
 */
export type AccordionItemProps = Omit<HTMLAttributes<HTMLButtonElement>, keyof OwnProps | DisclosureLeftOut> & OwnProps;

/** One section of an `Accordion`: a heading whose button opens and closes the content under it. */
export function AccordionItem({ title, children, value, className, ref, ...rest }: AccordionItemProps) {
  const Heading = `h${use(AccordionContext)}` as const;
  warnIfUnnamed("AccordionItem", title, {}, "Give it a non-empty title; its button is named from it.");

  return (
    <BaseAccordion.Item value={value} className={cx("accordion__item", className)}>
      <BaseAccordion.Header render={<Heading />} className="accordion__heading">
        <BaseAccordion.Trigger {...withoutLeftOut(rest)} ref={ref} className="disclosure__trigger accordion__trigger">
          <DisclosureIcon />
          <span className="disclosure__label">{title}</span>
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
      {/* No region role, and so no name: screen readers reach each section by its heading */}
      <BaseAccordion.Panel role={undefined} aria-labelledby={undefined} className="disclosure__panel accordion__panel">
        <div className="accordion__content">{children}</div>
      </BaseAccordion.Panel>
    </BaseAccordion.Item>
  );
}
