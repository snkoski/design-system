import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import type { Ref } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, expectTypeOf, it, onTestFinished, vi } from "vitest";
import { Accordion } from "@/components/Accordion/Accordion";
import type { AccordionHeadingLevel, AccordionProps } from "@/components/Accordion/Accordion";
import { AccordionItem } from "@/components/Accordion/AccordionItem";

const button = (name: string) => screen.getByRole("button", { name });
const expanded = (name: string) => button(name).getAttribute("aria-expanded");

/** Three sections of an FAQ, with values, inside an Accordion with the given props */
function Faq(props: Partial<AccordionProps>) {
  return (
    <Accordion {...props}>
      <AccordionItem value="apply" title="How do I apply?">
        Send your resume and a short note.
      </AccordionItem>
      <AccordionItem value="remote" title="Is the role remote?">
        Yes, anywhere in the Americas.
      </AccordionItem>
      <AccordionItem value="salary" title="What's the salary?">
        $120,000 to $140,000 a year.
      </AccordionItem>
    </Accordion>
  );
}

describe("Accordion", () => {
  describe("rendering", () => {
    it("renders its sections inside an outer div", () => {
      const { container } = render(<Faq />);
      const root = container.firstElementChild as HTMLElement;
      expect(root.tagName).toBe("DIV");
      expect(root).toHaveClass("accordion");
      expect(root.querySelectorAll(".accordion__item")).toHaveLength(3);
      expect(root).toContainElement(button("Is the role remote?"));
    });

    it("starts with every section closed, their content still in the page", () => {
      render(<Faq />);
      for (const name of ["How do I apply?", "Is the role remote?", "What's the salary?"]) expect(expanded(name)).toBe("false");
      expect(screen.getByText("Yes, anywhere in the Americas.").closest(".accordion__panel")).toHaveAttribute("hidden", "until-found");
    });

    it("opens the sections in defaultValue", () => {
      render(<Faq defaultValue={["remote", "salary"]} />);
      expect(expanded("How do I apply?")).toBe("false");
      expect(expanded("Is the role remote?")).toBe("true");
      expect(expanded("What's the salary?")).toBe("true");
    });

    it("gives its panels no region role and no name, since screen readers reach each section by its heading", () => {
      render(<Faq defaultValue={["apply", "remote", "salary"]} />);
      const panels = [...document.querySelectorAll(".accordion__panel")];
      expect(panels).toHaveLength(3);
      for (const panel of panels) {
        expect(panel).not.toHaveAttribute("role");
        expect(panel).not.toHaveAttribute("aria-labelledby");
      }
      expect(screen.queryAllByRole("region")).toHaveLength(0);
    });
  });

  describe("headings", () => {
    it("makes every title an h3 by default", () => {
      render(<Faq />);
      const headings = screen.getAllByRole("heading");
      expect(headings).toHaveLength(3);
      for (const heading of headings) {
        expect(heading.tagName).toBe("H3");
        expect(heading).toHaveClass("accordion__heading");
      }
      expect(screen.getByRole("heading", { name: "Is the role remote?", level: 3 })).toContainElement(button("Is the role remote?"));
    });

    it.each([2, 3, 4, 5, 6] as const)("makes every title an h%i with headingLevel", (level) => {
      render(<Faq headingLevel={level} />);
      const headings = screen.getAllByRole("heading", { level });
      expect(headings).toHaveLength(3);
      for (const heading of headings) expect(heading.tagName).toBe(`H${level}`);
    });
  });

  describe("several open, or one", () => {
    it("lets several sections be open at once by default", async () => {
      const user = userEvent.setup();
      render(<Faq />);
      await user.click(button("How do I apply?"));
      await user.click(button("What's the salary?"));
      expect(expanded("How do I apply?")).toBe("true");
      expect(expanded("What's the salary?")).toBe("true");
    });

    it("keeps one open at a time with multiple={false}, closing the open one when another opens", async () => {
      const user = userEvent.setup();
      render(<Faq multiple={false} />);
      await user.click(button("How do I apply?"));
      expect(expanded("How do I apply?")).toBe("true");
      await user.click(button("What's the salary?"));
      expect(expanded("What's the salary?")).toBe("true");
      expect(expanded("How do I apply?")).toBe("false");
    });

    it("still lets the open section close with multiple={false}", async () => {
      const user = userEvent.setup();
      render(<Faq multiple={false} defaultValue={["remote"]} />);
      await user.click(button("Is the role remote?"));
      expect(expanded("Is the role remote?")).toBe("false");
    });

    it("opens every one of several defaultValues even with multiple={false}, which is why its JSDoc says to pass one", () => {
      render(<Faq multiple={false} defaultValue={["remote", "salary"]} />);
      expect(expanded("Is the role remote?")).toBe("true");
      expect(expanded("What's the salary?")).toBe("true");
      expect(expanded("How do I apply?")).toBe("false");
    });
  });

  describe("value", () => {
    it("calls onValueChange with the values of every open section", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(<Faq onValueChange={onValueChange} />);
      await user.click(button("Is the role remote?"));
      expect(onValueChange).toHaveBeenLastCalledWith(["remote"], expect.anything());
      await user.click(button("How do I apply?"));
      expect(onValueChange).toHaveBeenLastCalledWith(expect.arrayContaining(["remote", "apply"]), expect.anything());
      await user.click(button("Is the role remote?"));
      expect(onValueChange).toHaveBeenLastCalledWith(["apply"], expect.anything());
    });

    it("can be controlled with value and onValueChange", async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [value, setValue] = useState<string[]>(["salary"]);
        return (
          <>
            <Faq value={value} onValueChange={setValue} />
            <p>Open: {value.join(", ")}</p>
          </>
        );
      }
      render(<Controlled />);
      expect(expanded("What's the salary?")).toBe("true");
      await user.click(button("How do I apply?"));
      expect(screen.getByText(/^Open:/)).toHaveTextContent(/apply/);
      expect(expanded("How do I apply?")).toBe("true");
    });

    it("calls onValueChange when find-in-page opens a section", () => {
      const onValueChange = vi.fn();
      render(<Faq onValueChange={onValueChange} />);
      const panel = screen.getByText("$120,000 to $140,000 a year.").closest(".accordion__panel")!;
      expect(panel).toHaveAttribute("hidden", "until-found");
      act(() => {
        fireEvent(panel, new Event("beforematch", { bubbles: true }));
      });
      expect(expanded("What's the salary?")).toBe("true");
      expect(onValueChange).toHaveBeenCalledWith(["salary"], expect.anything());
    });

    it("stays as the page says when controlled, even when a button is pressed", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(<Faq value={[]} onValueChange={onValueChange} />);
      await user.click(button("How do I apply?"));
      expect(onValueChange).toHaveBeenCalledWith(["apply"], expect.anything());
      expect(expanded("How do I apply?")).toBe("false");
    });
  });

  describe("on the server", () => {
    it("puts closed sections' words in the server HTML, hidden, and hydrates without errors", () => {
      const host = document.createElement("div");
      host.innerHTML = renderToString(<Faq />);
      const serverPanel = host.querySelector(".accordion__panel");
      expect(serverPanel).toHaveTextContent("Send your resume and a short note.");
      expect(serverPanel).toHaveAttribute("hidden");
      document.body.append(host);
      onTestFinished(() => host.remove());
      const errors = vi.spyOn(console, "error");
      let root: ReturnType<typeof hydrateRoot> | undefined;
      act(() => {
        root = hydrateRoot(host, <Faq />);
      });
      onTestFinished(() => act(() => root?.unmount()));
      expect(errors).not.toHaveBeenCalled();
      expect(host.querySelector(".accordion__panel")).toHaveAttribute("hidden", "until-found");
    });
  });

  describe("props", () => {
    it("merges a consumer className with its own", () => {
      const { container } = render(<Faq className="mt-4" />);
      expect((container.firstElementChild as HTMLElement).className).toContain("accordion mt-4");
    });

    it("passes other props through to the outer div", () => {
      render(<Faq id="faq" data-testid="faq" aria-describedby="faq-help" />);
      const root = screen.getByTestId("faq");
      expect(root).toHaveClass("accordion");
      expect(root).toHaveAttribute("id", "faq");
      expect(root).toHaveAttribute("aria-describedby", "faq-help");
    });

    it("forwards its ref to the outer div", () => {
      const ref = createRef<HTMLDivElement>();
      const { container } = render(<Faq ref={ref} />);
      expect(container.firstElementChild).toHaveClass("accordion");
      expect(ref.current).toBe(container.firstElementChild);
    });

    it("drops a role passed anyway, so it stays a plain container", () => {
      const { container } = render(<Faq {...({ role: "list" } as Partial<AccordionProps>)} />);
      expect(container.querySelector(".accordion")).toBeInTheDocument();
      expect(container.querySelector(".accordion")).not.toHaveAttribute("role");
    });
  });

  describe("types", () => {
    it("takes heading levels 2 to 6 only", () => {
      expectTypeOf<AccordionHeadingLevel>().toEqualTypeOf<2 | 3 | 4 | 5 | 6>();
      expectTypeOf<{ children: string; headingLevel: 1 }>().not.toExtend<AccordionProps>();
      expectTypeOf<{ children: string; headingLevel: 4 }>().toExtend<AccordionProps>();
    });

    it("takes the open sections as a list of string values", () => {
      expectTypeOf<AccordionProps["value"]>().toEqualTypeOf<string[] | undefined>();
      expectTypeOf<AccordionProps["defaultValue"]>().toEqualTypeOf<string[] | undefined>();
      expectTypeOf<AccordionProps["multiple"]>().toEqualTypeOf<boolean | undefined>();
    });

    it("requires its sections, and leaves out role", () => {
      expectTypeOf<{ children: string }>().toExtend<AccordionProps>();
      expectTypeOf<object>().not.toExtend<AccordionProps>();
      expectTypeOf<AccordionProps>().not.toHaveProperty("role");
    });

    it("types its ref for the outer div", () => {
      expectTypeOf<AccordionProps["ref"]>().toEqualTypeOf<Ref<HTMLDivElement> | undefined>();
    });
  });
});
