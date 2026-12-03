import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { AccordionContext } from "@/components/Accordion/context";
import type { AccordionHeadingLevel } from "@/components/Accordion/context";
import { cx } from "@/internal/cx";

export type { AccordionHeadingLevel };

interface OwnProps {
  /** The sections: an `AccordionItem` for each. */
  children: ReactNode;
  /**
   * Whether several sections can be open at once. Default: `true`. With `false`, opening one closes the one that was
   * open. Pass it at most one `defaultValue`: Base UI opens every one it's given, even with `false`.
   */
  multiple?: boolean;
  /** The `value`s of the open sections. Use with `onValueChange` to control the accordion. */
  value?: string[];
  /** The `value`s of the sections open at the start, when you don't control it. Default: none. */
  defaultValue?: string[];
  /**
   * Called when a section opens or closes, by its button or by find-in-page finding words inside it, with the `value`s
   * of every open section. A section without a `value` is
   * reported by an id Base UI makes up, so give each a `value` to control or read the accordion.
   */
  onValueChange?: (value: string[], eventDetails: BaseAccordion.Root.ChangeEventDetails) => void;
  /**
   * The level of every section's title: a real heading, so screen reader users can jump between sections. Pick the one
   * that skips no level on the page. Its size never changes. Default: `3`.
   */
  headingLevel?: AccordionHeadingLevel;
  /** Applied to the outer `<div>`, for layout such as margin. */
  className?: string;
  /** Reaches the outer `<div>`. */
  ref?: Ref<HTMLDivElement>;
}

/** Every other attribute goes to the outer `<div>`, except `role`, which would change what it is. */
export type AccordionProps = Omit<HTMLAttributes<HTMLDivElement>, keyof OwnProps | "role"> & OwnProps;

/**
 * A stack of sections, each with a heading that opens and closes it, such as an FAQ. Several can be open at once
 * unless `multiple` is `false`. Closed sections stay in the page, hidden, so find-in-page can find and open them.
 */
export function Accordion({
  children,
  multiple = true,
  value,
  defaultValue,
  onValueChange,
  headingLevel = 3,
  className,
  ref,
  ...rest
}: AccordionProps) {
  // Left out of the type, and dropped if passed anyway: it's a plain container
  const { role: _role, ...props } = rest as typeof rest & { role?: string };
  return (
    <AccordionContext value={headingLevel}>
      {/* Closed sections stay in the page, hidden until found, so find-in-page can find and open them */}
      <BaseAccordion.Root
        {...props}
        ref={ref}
        multiple={multiple}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        hiddenUntilFound
        className={cx("accordion", className)}
      >
        {children}
      </BaseAccordion.Root>
    </AccordionContext>
  );
}
