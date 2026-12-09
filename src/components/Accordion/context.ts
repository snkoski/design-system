import { createContext } from "react";

/** The heading levels an Accordion's titles can be: never 1, since a page has one `<h1>`, its own title. */
export type AccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

/** The heading level an Accordion gives its items' titles, so each AccordionItem renders the same heading. */
export const AccordionContext = createContext<AccordionHeadingLevel>(3);
