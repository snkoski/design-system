import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import type { ReactNode, Ref } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { Card } from "@/components/Card/Card";
import type { CardElement, CardHeadingLevel, CardProps } from "@/components/Card/Card";
import { takeWarnings } from "@tests/warnings";

/** The card's own element */
function card(container: HTMLElement) {
  const element = container.querySelector<HTMLElement>(".card");
  expect(element).not.toBeNull();
  return element!;
}

/** The classes of an element's children, in order */
function childClasses(element: Element) {
  return [...element.children].map((child) => child.className);
}

/** Values that render nothing */
const blanks: Array<[string, ReactNode]> = [
  ["undefined", undefined],
  ["null", null],
  ["false", false],
  ["an empty string", ""],
  ["only spaces", "   "],
];

/** Blank titles a page can pass from data (a boolean isn't one) */
const blankTitles = blanks.filter(([, value]) => value !== false);

const headingLevelWarning =
  "[design-system] Card: headingLevel has no effect without a title. Pass a title, or remove headingLevel.";

describe("Card", () => {
  describe("rendering", () => {
    it("renders a div with the card class and no role", () => {
      const { container } = render(<Card title="Product designer">Remote, full time</Card>);
      expect(card(container).tagName).toBe("DIV");
      expect(card(container).className).toBe("card");
      expect(card(container)).not.toHaveAttribute("role");
      expect(card(container)).not.toHaveAttribute("tabindex");
    });

    it("renders the title as an h3 by default", () => {
      const { container } = render(<Card title="Product designer" />);
      const heading = screen.getByRole("heading", { name: "Product designer", level: 3 });
      expect(heading.tagName).toBe("H3");
      expect(heading).toHaveClass("card__title");
      expect(card(container)).toContainElement(heading);
    });

    it.each([2, 3, 4, 5, 6] as const)("renders the title as an h%i with headingLevel", (level) => {
      render(<Card title="Product designer" headingLevel={level} />);
      const heading = screen.getByRole("heading", { name: "Product designer", level });
      expect(heading.tagName).toBe(`H${level}`);
      expect(heading.className).toBe("card__title");
    });

    it("puts every part in its place, in order", () => {
      const { container } = render(
        <Card
          title="Product designer"
          description="Applied Nov 12, 2026"
          actions={<button type="button">More options</button>}
          footer={<button type="button">Withdraw application</button>}
        >
          Remote, full time
        </Card>,
      );
      expect(childClasses(card(container))).toEqual(["card__header", "card__content", "card__footer"]);
      const header = card(container).querySelector(".card__header")!;
      expect(childClasses(header)).toEqual(["card__heading", "card__actions"]);
      const heading = header.querySelector(".card__heading")!;
      expect(childClasses(heading)).toEqual(["card__title", "card__description"]);
      expect(heading.querySelector(".card__description")).toHaveTextContent(/^Applied Nov 12, 2026$/);
      expect(heading.querySelector(".card__description")!.tagName).toBe("DIV");
      expect(header.querySelector(".card__actions")).toContainElement(screen.getByRole("button", { name: "More options" }));
      expect(card(container).querySelector(".card__content")).toHaveTextContent(/^Remote, full time$/);
      expect(card(container).querySelector(".card__footer")).toContainElement(
        screen.getByRole("button", { name: "Withdraw application" }),
      );
    });

    it("renders only the content when that's all it has", () => {
      const { container } = render(<Card>Remote, full time</Card>);
      expect(childClasses(card(container))).toEqual(["card__content"]);
      expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    });

    it("renders the header with only a description", () => {
      const { container } = render(<Card description="Applied Nov 12, 2026" />);
      expect(childClasses(card(container))).toEqual(["card__header"]);
      const header = card(container).querySelector(".card__header")!;
      expect(childClasses(header)).toEqual(["card__heading"]);
      expect(childClasses(header.querySelector(".card__heading")!)).toEqual(["card__description"]);
    });

    it("renders the header with only actions, without the heading block", () => {
      const { container } = render(<Card actions={<button type="button">More options</button>} />);
      const header = card(container).querySelector(".card__header")!;
      expect(header).not.toBeNull();
      expect(childClasses(header)).toEqual(["card__actions"]);
    });

    it("renders an empty box when it has no parts", () => {
      const { container } = render(<Card data-testid="empty" />);
      expect(card(container)).toHaveAttribute("data-testid", "empty");
      expect(card(container).childElementCount).toBe(0);
    });

    it("never uses modifier classes", () => {
      const { container } = render(
        <Card as="section" title="Saved jobs" description="3 jobs" actions={<button type="button">Edit</button>} footer="Updated today">
          Content
        </Card>,
      );
      expect(card(container).className).toBe("card");
    });

    it("merges a consumer className with its own", () => {
      const { container } = render(<Card className="w-full">Content</Card>);
      expect(card(container).className).toBe("card w-full");
    });

    it("passes other props through to the outer element", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      const { container } = render(
        <Card id="job-42" data-testid="job" aria-describedby="job-help" lang="fr" onClick={onClick}>
          Content
        </Card>,
      );
      await user.click(screen.getByText("Content"));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(card(container)).toHaveAttribute("id", "job-42");
      expect(card(container)).toHaveAttribute("data-testid", "job");
      expect(card(container)).toHaveAttribute("aria-describedby", "job-help");
      expect(card(container)).toHaveAttribute("lang", "fr");
    });

    it("is the same HTML on the server, before JavaScript runs", () => {
      const html = renderToString(
        <Card as="li" title="Product designer" description="Applied Nov 12, 2026">
          Remote, full time
        </Card>,
      );
      expect(html).toMatch(/^<li class="card"/);
      expect(html).toContain('<h3 class="card__title">Product designer</h3>');
      expect(html).toContain("Applied Nov 12, 2026");
      expect(html).toContain("Remote, full time");
    });
  });

  describe("parts with nothing in them", () => {
    it.each(blanks)("leaves out a title that is %s", (_name, value) => {
      const { container } = render(<Card title={value}>Content</Card>);
      expect(card(container)).toHaveTextContent("Content");
      expect(card(container).querySelector(".card__header")).toBeNull();
      expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    });

    it.each(blanks)("leaves out a description that is %s", (_name, value) => {
      const { container } = render(<Card title="Product designer" description={value} />);
      expect(card(container).querySelector(".card__title")).not.toBeNull();
      expect(card(container).querySelector(".card__description")).toBeNull();
    });

    it.each(blanks)("leaves out actions that are %s", (_name, value) => {
      const { container } = render(<Card title="Product designer" actions={value} />);
      expect(card(container).querySelector(".card__title")).not.toBeNull();
      expect(card(container).querySelector(".card__actions")).toBeNull();
    });

    it.each(blanks)("leaves out content that is %s", (_name, value) => {
      const { container } = render(<Card title="Product designer">{value}</Card>);
      expect(card(container).querySelector(".card__title")).not.toBeNull();
      expect(card(container).querySelector(".card__content")).toBeNull();
    });

    it.each(blanks)("leaves out a footer that is %s", (_name, value) => {
      const { container } = render(<Card title="Product designer" footer={value} />);
      expect(card(container).querySelector(".card__title")).not.toBeNull();
      expect(card(container).querySelector(".card__footer")).toBeNull();
    });

    it("leaves out the header when the title, description, and actions are all blank", () => {
      const { container } = render(
        <Card title="" description={null} actions={false}>
          Content
        </Card>,
      );
      expect(card(container).querySelector(".card__content")).not.toBeNull();
      expect(card(container).querySelector(".card__header")).toBeNull();
    });

    it("renders the number 0 as content", () => {
      const { container } = render(<Card title="Applications this week">{0}</Card>);
      expect(card(container).querySelector(".card__content")).toHaveTextContent(/^0$/);
    });
  });

  describe("the outer element", () => {
    it.each(["div", "li", "article", "section"] as const)("renders a %s with as", (as) => {
      const { container } = render(
        as === "li" ? (
          <ul>
            <Card as="li" title="Product designer" />
          </ul>
        ) : (
          <Card as={as} title="Product designer" />
        ),
      );
      expect(card(container).tagName).toBe(as.toUpperCase());
      expect(card(container).className).toBe("card");
    });

    it.each(["div", "li", "article", "section"] as const)("forwards its ref to the %s", (as) => {
      const ref = createRef<HTMLElement>();
      const { container } = render(<Card as={as} ref={ref} title="Product designer" />);
      expect(ref.current).toBe(card(container));
      expect(ref.current!.tagName).toBe(as.toUpperCase());
    });

    it("is a list item in a list", () => {
      render(
        <ul role="list">
          <Card as="li" title="Product designer" />
          <Card as="li" title="Design engineer" />
        </ul>,
      );
      expect(screen.getAllByRole("listitem")).toHaveLength(2);
      expect(screen.getAllByRole("listitem")[0]).toHaveClass("card");
    });

    it("is an article with as=article, not named", () => {
      const { container } = render(<Card as="article" title="Product designer" />);
      expect(screen.getByRole("article")).toBe(card(container));
      expect(card(container)).not.toHaveAttribute("aria-labelledby");
      expect(screen.getByRole("heading")).not.toHaveAttribute("id");
    });

    it("names nothing and gives the title no id as a div or list item", () => {
      const { container } = render(<Card title="Product designer" />);
      expect(screen.getByRole("heading")).toBeInTheDocument();
      expect(card(container)).not.toHaveAttribute("aria-labelledby");
      expect(screen.getByRole("heading")).not.toHaveAttribute("id");
    });
  });

  describe("a section's name", () => {
    it("is named by its title", () => {
      const { container } = render(<Card as="section" title="Saved jobs" />);
      const region = screen.getByRole("region", { name: "Saved jobs" });
      expect(region).toBe(card(container));
      const heading = screen.getByRole("heading", { name: "Saved jobs" });
      expect(heading.id).not.toBe("");
      expect(region).toHaveAttribute("aria-labelledby", heading.id);
    });

    it("gives each section's title its own id", () => {
      render(
        <>
          <Card as="section" title="Saved jobs" />
          <Card as="section" title="Applied" />
        </>,
      );
      const [first, second] = screen.getAllByRole("heading") as [HTMLElement, HTMLElement];
      expect(first.id).not.toBe("");
      expect(first.id).not.toBe(second.id);
      expect(screen.getByRole("region", { name: "Applied" })).toHaveAttribute("aria-labelledby", second.id);
    });

    it("takes the page's aria-label instead", () => {
      const { container } = render(<Card as="section" title="Saved jobs" aria-label="Jobs you saved" />);
      expect(screen.getByRole("region", { name: "Jobs you saved" })).toBe(card(container));
      expect(card(container)).not.toHaveAttribute("aria-labelledby");
      expect(screen.getByRole("heading")).not.toHaveAttribute("id");
    });

    it("takes the page's aria-labelledby instead", () => {
      const { container } = render(
        <>
          <p id="jobs-name">Jobs you saved</p>
          <Card as="section" title="Saved jobs" aria-labelledby="jobs-name" />
        </>,
      );
      expect(screen.getByRole("region", { name: "Jobs you saved" })).toBe(card(container));
      expect(card(container)).toHaveAttribute("aria-labelledby", "jobs-name");
      expect(screen.getByRole("heading")).not.toHaveAttribute("id");
    });

    it("is named by its title when the page's aria-label is blank", () => {
      const { container } = render(<Card as="section" title="Saved jobs" aria-label="  " />);
      expect(screen.getByRole("region", { name: "Saved jobs" })).toBe(card(container));
      expect(card(container)).toHaveAttribute("aria-labelledby", screen.getByRole("heading").id);
    });

    it("is named by its title when the page's aria-labelledby is blank", () => {
      const { container } = render(<Card as="section" title="Saved jobs" aria-labelledby=" " />);
      expect(screen.getByRole("region", { name: "Saved jobs" })).toBe(card(container));
      expect(card(container)).toHaveAttribute("aria-labelledby", screen.getByRole("heading").id);
    });

    it("isn't named with no title and no name from the page", () => {
      const { container } = render(<Card as="section">Content</Card>);
      expect(card(container).tagName).toBe("SECTION");
      expect(card(container)).toHaveTextContent("Content");
      expect(card(container)).not.toHaveAttribute("aria-labelledby");
      expect(screen.queryByRole("region")).not.toBeInTheDocument();
    });
  });

  describe("links", () => {
    it("names a title link by the title", () => {
      render(<Card title={<a href="/jobs/42">Product designer</a>} />);
      const link = screen.getByRole("link", { name: "Product designer" });
      expect(link).toHaveAttribute("href", "/jobs/42");
      expect(screen.getByRole("heading", { name: "Product designer" })).toContainElement(link);
    });

    it("keeps the heading's whole name when a link is a word in the title", () => {
      render(
        <Card
          title={
            <>
              Product designer at <a href="/companies/acme">Acme</a>
            </>
          }
        />,
      );
      expect(screen.getByRole("heading", { name: "Product designer at Acme" })).toContainElement(
        screen.getByRole("link", { name: "Acme" }),
      );
    });

    it("leaves links in the content and footer as the page wrote them", () => {
      const { container } = render(
        <Card title="Product designer" footer={<a href="/jobs/42/posting">View posting</a>}>
          Posted on <a href="https://acme.example">Acme's site</a>
        </Card>,
      );
      expect(card(container).querySelector(".card__content")).toContainElement(
        screen.getByRole("link", { name: "Acme's site" }),
      );
      expect(card(container).querySelector(".card__footer")).toContainElement(
        screen.getByRole("link", { name: "View posting" }),
      );
      expect(screen.getByRole("link", { name: "View posting" }).className).toBe("");
    });
  });

  describe("keyboard", () => {
    it("isn't a Tab stop itself, and Tab reaches its contents in order", async () => {
      const user = userEvent.setup();
      const { container } = render(
        <Card
          title={<a href="/jobs/42">Product designer</a>}
          description={
            <>
              Posted by <a href="/companies/acme">Acme</a>
            </>
          }
          actions={<button type="button">More options</button>}
          footer={<button type="button">Withdraw application</button>}
        >
          See <a href="https://acme.example">Acme's site</a>
        </Card>,
      );
      expect(card(container)).not.toHaveAttribute("tabindex");
      await user.tab();
      expect(screen.getByRole("link", { name: "Product designer" })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("link", { name: "Acme" })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "More options" })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("link", { name: "Acme's site" })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "Withdraw application" })).toHaveFocus();
    });
  });

  describe("development warnings", () => {
    it.each(blankTitles)("warns when headingLevel is set and the title is %s", (_name, value) => {
      const { container } = render(
        <Card title={value as string | undefined} headingLevel={4}>
          Content
        </Card>,
      );
      expect(card(container)).toHaveTextContent("Content");
      expect(takeWarnings()).toEqual([headingLevelWarning]);
    });

    it("warns when headingLevel is the default 3, passed with a blank title", () => {
      const { container } = render(<Card title="" headingLevel={3} />);
      expect(card(container)).toBeInTheDocument();
      expect(takeWarnings()).toEqual([headingLevelWarning]);
    });

    it("stays quiet with a title and headingLevel, or a blank title without one", () => {
      render(
        <>
          <Card title="Product designer" headingLevel={2} />
          <Card title="">Content</Card>
        </>,
      );
      expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
      expect(takeWarnings()).toEqual([]);
    });
  });

  describe("types", () => {
    it("takes headingLevel only with a title", () => {
      <Card title="Product designer" headingLevel={2} />;
      // @ts-expect-error headingLevel does nothing without a title
      <Card headingLevel={2}>Content</Card>;
    });

    it("takes a title from data that may be missing, with or without headingLevel", () => {
      const fromData: string | undefined = undefined as string | undefined;
      <Card title={fromData} />;
      <Card title={fromData} headingLevel={4} />;
    });

    it("only accepts heading levels 2 to 6", () => {
      expectTypeOf<CardHeadingLevel>().toEqualTypeOf<2 | 3 | 4 | 5 | 6>();
      // @ts-expect-error a page has one h1
      <Card title="Product designer" headingLevel={1} />;
      // @ts-expect-error no h7
      <Card title="Product designer" headingLevel={7} />;
    });

    it("only accepts known outer elements", () => {
      expectTypeOf<CardElement>().toEqualTypeOf<"div" | "li" | "article" | "section">();
      // @ts-expect-error not an element a card can be
      <Card as="a">Content</Card>;
      // @ts-expect-error not an element a card can be
      <Card as="button">Content</Card>;
    });

    it("uses title for the heading, not the HTML tooltip attribute", () => {
      expectTypeOf<CardProps["title"]>().toEqualTypeOf<ReactNode>();
      <Card title={<a href="/jobs/42">Product designer</a>} />;
    });

    it("types its ref as any element it can be", () => {
      expectTypeOf<CardProps["ref"]>().toEqualTypeOf<Ref<HTMLElement> | undefined>();
      // @ts-expect-error a list item's value isn't offered
      <Card as="li" value={2} />;
    });
  });
});
