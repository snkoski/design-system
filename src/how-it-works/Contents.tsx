import { Collapsible } from "@base-ui/react/collapsible";
import { DocsContext, Unstyled } from "@storybook/addon-docs/blocks";
import { useContext, useId, useLayoutEffect, useRef, useState } from "react";
import { NAVIGATE_URL } from "storybook/internal/core-events";
import "@/how-it-works/how-it-works.css";

interface Heading {
  id: string;
  text: string;
}

interface Subsection extends Heading {
  /** The page's #### headings between this ### heading and the next ### or ## heading, such as each function's */
  parts: Heading[];
}

interface Section extends Heading {
  /** The page's ### headings between this ## heading and the next */
  subsections: Subsection[];
}

/**
 * The page's ## headings, each with its ### headings, and theirs with their #### headings, read from the page itself.
 * Only headings written in the page's Markdown count: Storybook renders those straight into the docs page, with an id,
 * while a demo's headings sit inside the demo.
 */
export function readSections(page: Element): Section[] {
  const sections: Section[] = [];
  for (const heading of page.querySelectorAll(":scope > h2[id], :scope > h3[id], :scope > h4[id]")) {
    const entry = { id: heading.id, text: heading.textContent?.trim() ?? "" };
    const section = sections.at(-1);
    const subsection = section?.subsections.at(-1);
    if (heading.tagName === "H4" && subsection) subsection.parts.push(entry);
    else if (heading.tagName === "H4" && section) section.subsections.push({ ...entry, parts: [] });
    else if (heading.tagName === "H3" && section) section.subsections.push({ ...entry, parts: [] });
    else sections.push({ ...entry, subsections: [] });
  }
  return sections;
}

/**
 * A contents list for a "How it works" page: a link to each section, and a button under each that has subsections to
 * show links to them too. It reads the page's headings when the page loads, so it can't go out of date. Put it after
 * the page's introduction, before its first section.
 */
export function Contents() {
  const ref = useRef<HTMLElement>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const titleId = useId();

  // Before paint, so the list doesn't appear a frame after the page
  useLayoutEffect(() => {
    const page = ref.current?.closest(".sbdocs-content");
    if (page) setSections(readSections(page));
  }, []);

  return (
    <Unstyled>
      <nav ref={ref} className="how-contents" aria-labelledby={titleId}>
        <p className="how-contents__title" id={titleId}>
          On this page
        </p>
        <ul className="how-contents__list">
          {sections.map((section) =>
            section.subsections.length === 0 ? (
              <li key={section.id} className="how-contents__item">
                <SectionLink heading={section} />
              </li>
            ) : (
              <Collapsible.Root key={section.id} render={<li className="how-contents__item" />}>
                <SectionLink heading={section} />
                <Collapsible.Trigger className="how-contents__toggle">
                  <svg className="how-contents__chevron" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M6 12V4l4.5 4z" />
                  </svg>
                  {section.subsections.length} {section.subsections.length === 1 ? "subsection" : "subsections"}{" "}
                  <span className="visually-hidden">in {section.text}</span>
                </Collapsible.Trigger>
                <Collapsible.Panel className="how-contents__panel" render={<ul />} hiddenUntilFound>
                  {section.subsections.map((subsection) => (
                    <li key={subsection.id}>
                      <SectionLink heading={subsection} />
                      {subsection.parts.length > 0 && (
                        <ul className="how-contents__parts">
                          {subsection.parts.map((part) => (
                            <li key={part.id}>
                              <SectionLink heading={part} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </Collapsible.Panel>
              </Collapsible.Root>
            ),
          )}
        </ul>
      </nav>
    </Unstyled>
  );
}

/**
 * A link to a heading on the page. The browser jumps to it, and Storybook puts its #id in the address bar, so the link
 * can be shared and a reload comes back to it, as the link beside each heading does. Storybook's docs frame sends
 * every link to the window around it (`<base target="_parent">`), which would load the bare docs page in place of
 * Storybook, so this one stays in the frame with `target="_self"`.
 */
function SectionLink({ heading }: { heading: Heading }) {
  const docs = useContext(DocsContext);
  return (
    <a
      className="how-contents__link"
      href={`#${heading.id}`}
      target="_self"
      onClick={() => docs?.channel.emit(NAVIGATE_URL, `#${heading.id}`)}
    >
      {heading.text}
    </a>
  );
}
