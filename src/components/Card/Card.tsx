import { useId } from "react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "@/internal/cx";
import { hasContent, warn } from "@/internal/warn";

/** The title's level. No `1`: a page has one `<h1>`. */
export type CardHeadingLevel = 2 | 3 | 4 | 5 | 6;

/** The card's outer element. */
export type CardElement = "div" | "li" | "article" | "section";

type CardBaseProps = Omit<HTMLAttributes<HTMLElement>, "title" | "className" | "children"> & {
  /**
   * A short line under the title, such as a date or a status: "Applied Nov 12, 2026". It can hold a Badge, or a link
   * inside its words ("Posted by Acme"). A link on its own, such as "View posting", goes in the `footer`.
   */
  description?: ReactNode;
  /** At the end of the title's row, such as a ghost icon-only Button that opens a menu. */
  actions?: ReactNode;
  /** The card's body. Links in it keep the page's own link style: it's the page's content. */
  children?: ReactNode;
  /** After the content: a row that wraps, for buttons or details such as a salary. */
  footer?: ReactNode;
  /**
   * The outer element. `li` for a card in a list (inside a `<ul role="list">`), `article` for one that stands on its
   * own, such as a post, and `section` for a part of the page, named by the card's title. Default: `div`.
   */
  as?: CardElement;
  /** Applied to the outer element, for layout such as width or a grid's placement. */
  className?: string;
  /** Reaches the outer element. */
  ref?: Ref<HTMLElement>;
};

type CardTitleProps =
  | {
      /**
       * The card's heading, such as "Product designer". It can hold a link, the whole title or a word in it, which
       * gets a touch-sized hit area. The card itself isn't a link.
       */
      title: ReactNode;
      /** The heading's level, so no level is skipped: `3` under a section's `<h2>`. Its size never changes. Default: `3`. */
      headingLevel?: CardHeadingLevel;
    }
  | {
      /**
       * The card's heading, such as "Product designer". It can hold a link, the whole title or a word in it, which
       * gets a touch-sized hit area. The card itself isn't a link.
       */
      title?: undefined;
      /** Only with a `title`. */
      headingLevel?: never;
    };

export type CardProps = CardBaseProps & CardTitleProps;

/**
 * A box that groups content about one thing, such as a job or a project: a title, a short description, actions, the
 * content, and a footer, each shown only when it has something in it. It's a container: the card itself isn't a link.
 */
export function Card({
  title,
  headingLevel,
  description,
  actions,
  children,
  footer,
  as = "div",
  className,
  ref,
  ...rest
}: CardProps) {
  const titleId = useId();
  const showTitle = hasContent(title);
  const showDescription = hasContent(description);
  const showActions = hasContent(actions);
  if (headingLevel !== undefined && !showTitle) {
    warn("Card", "headingLevel has no effect without a title. Pass a title, or remove headingLevel.");
  }

  // A section is named by its title, unless the page names it. A blank name from the page counts as none.
  const namedByTitle =
    as === "section" && showTitle && !rest["aria-label"]?.trim() && !rest["aria-labelledby"]?.trim();
  const Heading = `h${headingLevel ?? 3}` as const;
  // One element type for TypeScript: every element a card can be takes the same attributes and an HTMLElement ref.
  const Element = as as "div";

  return (
    <Element
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      className={cx("card", className)}
      aria-labelledby={namedByTitle ? titleId : rest["aria-labelledby"]}
    >
      {showTitle || showDescription || showActions ? (
        <div className="card__header">
          {showTitle || showDescription ? (
            <div className="card__heading">
              {showTitle ? (
                <Heading className="card__title" id={namedByTitle ? titleId : undefined}>
                  {title}
                </Heading>
              ) : null}
              {showDescription ? <div className="card__description">{description}</div> : null}
            </div>
          ) : null}
          {showActions ? <div className="card__actions">{actions}</div> : null}
        </div>
      ) : null}
      {hasContent(children) ? <div className="card__content">{children}</div> : null}
      {hasContent(footer) ? <div className="card__footer">{footer}</div> : null}
    </Element>
  );
}
