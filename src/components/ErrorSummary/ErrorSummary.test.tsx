import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useRef, useState } from "react";
import type { ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, expectTypeOf, it, onTestFinished, vi } from "vitest";
import type { MockInstance } from "vitest";
import { takeWarnings } from "@tests/warnings";
import { ErrorSummary } from "@/components/ErrorSummary/ErrorSummary";
import type {
  ErrorSummaryHandle,
  ErrorSummaryItem,
  ErrorSummaryProps,
} from "@/components/ErrorSummary/ErrorSummary";
import { Input } from "@/components/Input";

const NAME: ErrorSummaryItem = { id: "full-name", message: "Enter your full name." };
const EMAIL: ErrorSummaryItem = { id: "email", message: "Enter an email address like name@example.com." };
const PHONE: ErrorSummaryItem = { id: "phone", message: "Enter a phone number, like 01632 960 001." };

/** The fields the items link to, so a link or a focus has somewhere to go */
function Fields() {
  return (
    <>
      <Input label="Full name" id="full-name" />
      <Input label="Email" id="email" />
      <Input label="Phone" id="phone" />
      <button type="button">Somewhere else</button>
    </>
  );
}

const getHeading = (name = "There was a problem") => screen.getByRole("heading", { name });
const getField = (name: string) => screen.getByRole("textbox", { name });
const getLink = (name: string) => screen.getByRole("link", { name });
const somewhereElse = () => screen.getByRole("button", { name: "Somewhere else" });

/** Server-rendered HTML, before any JavaScript runs, attached to the page until the test ends. */
function serverHtml(element: ReactElement) {
  const host = document.createElement("div");
  host.innerHTML = renderToString(element);
  document.body.append(host);
  onTestFinished(() => host.remove());
  return host;
}

/**
 * A page that keeps the items from its last submit, as forms.md says. `send` sets new items and asks the summary
 * to focus: before setting them, after, or after an `await` (as when a server checks the form). "no focus" sets
 * them without asking.
 */
type How = "before" | "after" | "await" | "no focus";
let send: (next: ErrorSummaryItem[], how: How) => Promise<void>;
function Page({ initial, focusOnAppear }: { initial: ErrorSummaryItem[]; focusOnAppear?: boolean }) {
  const [items, setItems] = useState(initial);
  const summary = useRef<ErrorSummaryHandle>(null);
  send = async (next, how) => {
    if (how === "await") await Promise.resolve();
    if (how === "before") summary.current?.focus();
    setItems(next);
    if (how === "after" || how === "await") summary.current?.focus();
  };
  return (
    <form noValidate>
      <ErrorSummary ref={summary} items={items} focusOnAppear={focusOnAppear} />
      <Fields />
    </form>
  );
}

let scroll: MockInstance<Element["scrollIntoView"]>;
beforeEach(() => {
  scroll = vi.spyOn(Element.prototype, "scrollIntoView");
});

describe("ErrorSummary", () => {
  describe("rendering", () => {
    it("shows a heading and a list of links to each field, in the order given", () => {
      render(<ErrorSummary items={[NAME, EMAIL, PHONE]} focusOnAppear={false} />);
      const heading = getHeading();
      expect(heading.tagName).toBe("H2");
      const list = screen.getByRole("list");
      const links = within(list).getAllByRole("link");
      expect(links.map((link) => link.textContent)).toEqual([NAME.message, EMAIL.message, PHONE.message]);
      expect(links.map((link) => link.getAttribute("href"))).toEqual(["#full-name", "#email", "#phone"]);
      expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    });

    it("renders the errors as a plain bulleted list, with no role of its own", () => {
      render(<ErrorSummary items={[NAME, EMAIL]} focusOnAppear={false} />);
      const list = screen.getByRole("list");
      expect(list.tagName).toBe("UL");
      expect(list).not.toHaveAttribute("role");
      expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    });

    it("renders nothing with no items, and shows once items arrive", () => {
      const { container, rerender } = render(<ErrorSummary items={[]} focusOnAppear={false} />);
      expect(container).toBeEmptyDOMElement();
      rerender(<ErrorSummary items={[NAME, EMAIL]} focusOnAppear={false} />);
      expect(getHeading()).toBeInTheDocument();
    });

    it("renders nothing with one item, and shows once there are two", () => {
      const { container, rerender } = render(<ErrorSummary items={[NAME]} focusOnAppear={false} />);
      expect(container).toBeEmptyDOMElement();
      rerender(<ErrorSummary items={[NAME, EMAIL]} focusOnAppear={false} />);
      expect(getHeading()).toBeInTheDocument();
    });

    it("draws the warning icon in the heading, hidden from screen readers", () => {
      render(<ErrorSummary items={[NAME, EMAIL]} focusOnAppear={false} />);
      const icon = getHeading().querySelector("svg");
      expect(icon).toHaveClass("error-summary__icon");
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(getHeading()).toHaveAccessibleName("There was a problem");
    });

    it("makes the heading focusable by script but not a Tab stop, and gives the box no role or name", () => {
      const { container } = render(<ErrorSummary items={[NAME, EMAIL]} focusOnAppear={false} />);
      expect(getHeading()).toHaveAttribute("tabindex", "-1");
      const box = container.firstElementChild!;
      expect(box).toHaveClass("error-summary");
      expect(box).not.toHaveAttribute("role");
      expect(box).not.toHaveAttribute("tabindex");
      expect(box).not.toHaveAttribute("aria-labelledby");
    });

    it("takes its own heading words and level", () => {
      render(<ErrorSummary items={[NAME, EMAIL]} heading="Check your details" headingLevel={3} focusOnAppear={false} />);
      expect(screen.getByRole("heading", { name: "Check your details", level: 3 })).toBeInTheDocument();
    });

    it.each([2, 3, 4, 5, 6] as const)("renders an h%i for headingLevel %i", (level) => {
      render(<ErrorSummary items={[NAME, EMAIL]} headingLevel={level} focusOnAppear={false} />);
      expect(screen.getByRole("heading", { level })).toHaveAccessibleName("There was a problem");
    });

    it("encodes an id that isn't safe in a link", () => {
      render(<ErrorSummary items={[{ id: "contact method", message: "Choose how to contact you." }, NAME]} focusOnAppear={false} />);
      expect(getLink("Choose how to contact you.")).toHaveAttribute("href", "#contact%20method");
    });

    it("keeps focus on the same error's link when an item is added before it", () => {
      const { rerender } = render(<ErrorSummary items={[EMAIL, PHONE]} focusOnAppear={false} />);
      getLink(EMAIL.message).focus();
      rerender(<ErrorSummary items={[NAME, EMAIL, PHONE]} focusOnAppear={false} />);
      expect(document.activeElement).toBe(getLink(EMAIL.message));
      expect(document.activeElement).toHaveAttribute("href", "#email");
    });

    it("keeps each link with its own words and field when items are added and removed", () => {
      const { rerender } = render(<ErrorSummary items={[EMAIL, PHONE]} focusOnAppear={false} />);
      rerender(<ErrorSummary items={[NAME, EMAIL]} focusOnAppear={false} />);
      const links = screen.getAllByRole("link");
      expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
        [NAME.message, "#full-name"],
        [EMAIL.message, "#email"],
      ]);
    });

    it("never uses modifier classes", () => {
      const { container } = render(<ErrorSummary items={[NAME, EMAIL]} headingLevel={4} focusOnAppear={false} />);
      expect(container.querySelector(".error-summary")).toBeInTheDocument();
      expect(container.querySelector('[class*="--"]')).toBeNull();
    });
  });

  describe("focus when it appears", () => {
    it("focuses its heading when it first renders with 2 or more items, scrolling the box into view first", () => {
      const { container } = render(
        <>
          <ErrorSummary items={[NAME, EMAIL]} />
          <Fields />
        </>,
      );
      expect(getHeading()).toHaveFocus();
      expect(scroll.mock.contexts[0]).toBe(container.querySelector(".error-summary"));
      expect(scroll.mock.calls[0]![0]).toEqual({ block: "start", behavior: "instant" });
    });

    it("focuses that field instead with one item", () => {
      render(<Page initial={[EMAIL]} />);
      expect(screen.queryByRole("heading")).toBeNull();
      expect(getField("Email")).toHaveFocus();
    });

    it("focuses nothing with one item whose field isn't on the page, and doesn't warn", async () => {
      render(<Page initial={[]} />);
      await act(() => send([{ id: "nowhere", message: "Enter a reference." }], "no focus"));
      expect(document.body).toHaveFocus();
      // A field that is on the page still takes focus the same way
      await act(() => send([EMAIL], "after"));
      expect(getField("Email")).toHaveFocus();
    });

    it("focuses its heading when items go from none to some", async () => {
      render(<Page initial={[]} />);
      expect(document.body).toHaveFocus();
      await act(() => send([NAME, EMAIL], "no focus"));
      expect(getHeading()).toHaveFocus();
    });

    it("moves nothing when the items change while it's showing", async () => {
      render(<Page initial={[NAME, EMAIL]} />);
      expect(getHeading()).toHaveFocus();
      getField("Phone").focus();
      await act(() => send([NAME, EMAIL, PHONE], "no focus"));
      expect(screen.getAllByRole("link")).toHaveLength(3);
      expect(getField("Phone")).toHaveFocus();
    });

    it("moves nothing when focusOnAppear is false", () => {
      render(<Page initial={[NAME, EMAIL]} focusOnAppear={false} />);
      expect(getHeading()).toBeInTheDocument();
      expect(document.body).toHaveFocus();
    });

    it("leaves a single field alone when focusOnAppear is false, until focus() is called", async () => {
      render(<Page initial={[EMAIL]} focusOnAppear={false} />);
      expect(document.body).toHaveFocus();
      await act(() => send([EMAIL], "after"));
      expect(getField("Email")).toHaveFocus();
    });
  });

  describe("focus() on a later failed submit", () => {
    const heading = () => getHeading();
    const emailField = () => getField("Email");
    it.each<[string, ErrorSummaryItem[], ErrorSummaryItem[], () => HTMLElement, How]>([
      ["2 or more to 2 or more", [NAME, EMAIL], [EMAIL, PHONE], heading, "before"],
      ["2 or more to 2 or more", [NAME, EMAIL], [EMAIL, PHONE], heading, "after"],
      ["2 or more to 2 or more", [NAME, EMAIL], [EMAIL, PHONE], heading, "await"],
      ["2 or more to 1", [NAME, EMAIL], [EMAIL], emailField, "before"],
      ["2 or more to 1", [NAME, EMAIL], [EMAIL], emailField, "after"],
      ["2 or more to 1", [NAME, EMAIL], [EMAIL], emailField, "await"],
      ["1 to 2 or more", [NAME], [NAME, EMAIL], heading, "before"],
      ["1 to 2 or more", [NAME], [NAME, EMAIL], heading, "after"],
      ["1 to 2 or more", [NAME], [NAME, EMAIL], heading, "await"],
      ["1 to 1", [NAME], [EMAIL], emailField, "before"],
      ["1 to 1", [NAME], [EMAIL], emailField, "after"],
      ["1 to 1", [NAME], [EMAIL], emailField, "await"],
    ])("%s: focuses the new items' target, with focus() called %s setting them", async (_change, from, to, target, how) => {
      render(<Page initial={from} />);
      somewhereElse().focus();
      await act(() => send(to, how));
      expect(target()).toHaveFocus();
    });

    it("focuses again when the items are the same as before", async () => {
      render(<Page initial={[NAME, EMAIL]} />);
      somewhereElse().focus();
      await act(() => send([NAME, EMAIL], "after"));
      expect(getHeading()).toHaveFocus();
    });

    it("does nothing with no items", async () => {
      render(<Page initial={[NAME, EMAIL]} />);
      expect(getHeading()).toHaveFocus();
      somewhereElse().focus();
      await act(() => send([], "after"));
      expect(screen.queryByRole("heading")).toBeNull();
      expect(somewhereElse()).toHaveFocus();
    });

    it("works with focusOnAppear turned off", async () => {
      render(<Page initial={[]} focusOnAppear={false} />);
      await act(() => send([NAME, EMAIL], "after"));
      expect(getHeading()).toHaveFocus();
    });

    it("gives the page a handle with focus() through ref", () => {
      const ref = createRef<ErrorSummaryHandle>();
      render(<ErrorSummary ref={ref} items={[NAME, EMAIL]} focusOnAppear={false} />);
      expect(typeof ref.current?.focus).toBe("function");
      act(() => ref.current!.focus());
      expect(getHeading()).toHaveFocus();
    });
  });

  describe("when it disappears from under the focus", () => {
    it("hands focus to the one field left when focus was inside it", async () => {
      render(<Page initial={[NAME, EMAIL]} focusOnAppear={false} />);
      getLink(NAME.message).focus();
      await act(() => send([EMAIL], "no focus"));
      expect(screen.queryByRole("heading")).toBeNull();
      expect(getField("Email")).toHaveFocus();
    });

    it("leaves focus alone when it was somewhere else", async () => {
      render(<Page initial={[NAME, EMAIL]} focusOnAppear={false} />);
      expect(getHeading()).toBeInTheDocument();
      somewhereElse().focus();
      await act(() => send([EMAIL], "no focus"));
      expect(screen.queryByRole("heading")).toBeNull();
      expect(somewhereElse()).toHaveFocus();
    });

    it("forgets focus that has left it", async () => {
      render(<Page initial={[NAME, EMAIL]} focusOnAppear={false} />);
      getLink(NAME.message).focus();
      somewhereElse().focus();
      await act(() => send([EMAIL], "no focus"));
      expect(somewhereElse()).toHaveFocus();
    });
  });

  describe("links", () => {
    it("focuses the field on a click, scrolling its whole field into view, and stops the browser's own jump", () => {
      const { container } = render(
        <>
          <ErrorSummary items={[NAME, EMAIL]} focusOnAppear={false} />
          <Fields />
        </>,
      );
      const stillGoing = fireEvent.click(getLink(EMAIL.message));
      expect(stillGoing).toBe(false);
      expect(getField("Email")).toHaveFocus();
      const field = getField("Email").closest(".text-field");
      expect(container.contains(field)).toBe(true);
      expect(scroll.mock.contexts[0]).toBe(field);
    });

    it("focuses the field with the keyboard too", async () => {
      const user = userEvent.setup();
      render(
        <>
          <ErrorSummary items={[NAME, EMAIL]} />
          <Fields />
        </>,
      );
      expect(getHeading()).toHaveFocus();
      await user.tab();
      expect(getLink(NAME.message)).toHaveFocus();
      await user.tab();
      expect(getLink(EMAIL.message)).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(getField("Email")).toHaveFocus();
    });

    it.each([
      ["Cmd", { metaKey: true }],
      ["Ctrl", { ctrlKey: true }],
      ["Shift", { shiftKey: true }],
      ["Alt", { altKey: true }],
    ])("leaves a %s-click to the browser", (_key, modifier) => {
      render(
        <>
          <ErrorSummary items={[NAME, EMAIL]} focusOnAppear={false} />
          <Fields />
        </>,
      );
      expect(fireEvent.click(getLink(EMAIL.message), modifier)).toBe(true);
      expect(getField("Email")).not.toHaveFocus();
    });

    it("warns and leaves the click to the browser when nothing has the item's id", () => {
      render(
        <>
          <ErrorSummary items={[{ id: "nowhere", message: "Enter a reference." }, NAME]} focusOnAppear={false} />
          <Fields />
        </>,
      );
      expect(fireEvent.click(getLink("Enter a reference."))).toBe(true);
      expect(takeWarnings()).toEqual([
        '[design-system] ErrorSummary: links to "#nowhere", but nothing on the page has that id. Give the field id="nowhere", or fix the item\'s id.',
      ]);
    });
  });

  describe("server rendering", () => {
    it("sends the heading and links in the server HTML, readable without JavaScript", () => {
      const host = serverHtml(<ErrorSummary items={[NAME, EMAIL]} />);
      expect(within(host).getByRole("heading", { name: "There was a problem" })).toHaveAttribute("tabindex", "-1");
      expect(within(host).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["#full-name", "#email"]);
    });

    it("sends nothing with one item, and the summary with two", () => {
      expect(serverHtml(<ErrorSummary items={[NAME]} />)).toBeEmptyDOMElement();
      expect(serverHtml(<ErrorSummary items={[NAME, EMAIL]} />)).toHaveTextContent("There was a problem");
    });

    it("hydrates without a mismatch, then focuses its heading", () => {
      const host = serverHtml(<ErrorSummary items={[NAME, EMAIL]} />);
      const errors = vi.spyOn(console, "error").mockImplementation(() => {});
      let root: ReturnType<typeof hydrateRoot> | undefined;
      act(() => {
        root = hydrateRoot(host, <ErrorSummary items={[NAME, EMAIL]} />);
      });
      onTestFinished(() => act(() => root?.unmount()));
      expect(errors).not.toHaveBeenCalled();
      expect(within(host).getByRole("heading")).toHaveFocus();
    });
  });

  describe("props", () => {
    it("merges a consumer's className", () => {
      const { container } = render(<ErrorSummary items={[NAME, EMAIL]} className="mb-8" focusOnAppear={false} />);
      expect(container.firstElementChild).toHaveClass("error-summary", "mb-8");
    });

    it("passes other props through to the box", () => {
      const { container } = render(
        <ErrorSummary items={[NAME, EMAIL]} id="problems" data-testid="summary" title="Problems" focusOnAppear={false} />,
      );
      const box = container.firstElementChild;
      expect(box).toHaveAttribute("id", "problems");
      expect(box).toHaveAttribute("data-testid", "summary");
      expect(box).toHaveAttribute("title", "Problems");
    });

    it("drops roles, names, live regions, and hiding passed despite the type, which would break it", () => {
      const stray = {
        role: "alert",
        tabIndex: 0,
        "aria-label": "Errors",
        "aria-labelledby": "elsewhere",
        "aria-hidden": true,
        "aria-live": "assertive",
        "aria-atomic": true,
        autoFocus: true,
      } as unknown as Partial<ErrorSummaryProps>;
      const { container } = render(<ErrorSummary items={[NAME, EMAIL]} focusOnAppear={false} {...stray} />);
      const box = container.firstElementChild!;
      expect(box).toHaveClass("error-summary");
      for (const attribute of ["role", "tabindex", "aria-label", "aria-labelledby", "aria-hidden", "aria-live", "aria-atomic", "autofocus"]) {
        expect(box).not.toHaveAttribute(attribute);
      }
    });

    it("calls a consumer's onFocus and onBlur", () => {
      const onFocus = vi.fn();
      const onBlur = vi.fn();
      render(
        <>
          <ErrorSummary items={[NAME, EMAIL]} onFocus={onFocus} onBlur={onBlur} focusOnAppear={false} />
          <Fields />
        </>,
      );
      getLink(NAME.message).focus();
      expect(onFocus).toHaveBeenCalledTimes(1);
      somewhereElse().focus();
      expect(onBlur).toHaveBeenCalledTimes(1);
    });
  });

  describe("dev warnings", () => {
    it("warns about an item with no message", () => {
      render(<ErrorSummary items={[NAME, { id: "email", message: "" }]} focusOnAppear={false} />);
      expect(getHeading()).toBeInTheDocument();
      expect(takeWarnings()).toEqual([
        '[design-system] ErrorSummary: has an item with no message, so its link has no name. Give each item the same words as its field\'s error, such as "Enter an email address like name@example.com."',
      ]);
    });

    it("warns about a message of only spaces, even with one item", () => {
      render(
        <>
          <ErrorSummary items={[{ id: "email", message: "   " }]} focusOnAppear={false} />
          <Fields />
        </>,
      );
      expect(getField("Email")).toBeInTheDocument();
      expect(takeWarnings()).toHaveLength(1);
    });

    it("warns about an item with no id", () => {
      render(<ErrorSummary items={[NAME, { id: " ", message: "Enter a reference." }]} focusOnAppear={false} />);
      expect(getHeading()).toBeInTheDocument();
      expect(takeWarnings()).toEqual([
        "[design-system] ErrorSummary: has an item with no id, so its link goes nowhere. Give each item the id of the field it's about.",
      ]);
    });

    it("warns about an empty heading when the summary shows", () => {
      render(<ErrorSummary items={[NAME, EMAIL]} heading=" " focusOnAppear={false} />);
      expect(screen.getByRole("list")).toBeInTheDocument();
      expect(takeWarnings()).toEqual([
        '[design-system] ErrorSummary: has an empty heading, so the summary has no name. Leave heading out for "There was a problem".',
      ]);
    });

    it("doesn't warn about an empty heading while it shows nothing, only once a second item makes it show", () => {
      const { rerender } = render(<ErrorSummary items={[EMAIL]} heading="" focusOnAppear={false} />);
      expect(takeWarnings()).toEqual([]);
      rerender(<ErrorSummary items={[NAME, EMAIL]} heading="" focusOnAppear={false} />);
      expect(takeWarnings()).toHaveLength(1);
    });
  });

  describe("types", () => {
    it("requires items, each with an id and a message", () => {
      expectTypeOf<{ heading: string }>().not.toExtend<ErrorSummaryProps>();
      expectTypeOf<{ items: [] }>().toExtend<ErrorSummaryProps>();
      expectTypeOf<{ items: [{ id: string }] }>().not.toExtend<ErrorSummaryProps>();
    });

    it("takes a message as plain text only, since it's a link's text", () => {
      expectTypeOf<ErrorSummaryItem["message"]>().toEqualTypeOf<string>();
      expectTypeOf<{ items: [{ id: string; message: ReactElement }] }>().not.toExtend<ErrorSummaryProps>();
    });

    it("only takes heading levels 2 to 6", () => {
      expectTypeOf<{ items: []; headingLevel: 1 }>().not.toExtend<ErrorSummaryProps>();
      expectTypeOf<{ items: []; headingLevel: 7 }>().not.toExtend<ErrorSummaryProps>();
      expectTypeOf<{ items: []; headingLevel: 3 }>().toExtend<ErrorSummaryProps>();
    });

    it("gives ref the focus handle", () => {
      expectTypeOf<ErrorSummaryProps["ref"]>().toEqualTypeOf<React.Ref<ErrorSummaryHandle> | undefined>();
    });

    it("has no children, role, Tab stop, naming, live-region, hiding, or autoFocus props", () => {
      expectTypeOf<ErrorSummaryProps>().not.toHaveProperty("children");
      expectTypeOf<ErrorSummaryProps>().not.toHaveProperty("role");
      expectTypeOf<ErrorSummaryProps>().not.toHaveProperty("tabIndex");
      expectTypeOf<ErrorSummaryProps>().not.toHaveProperty("autoFocus");
      expectTypeOf<ErrorSummaryProps>().not.toHaveProperty("aria-label");
      expectTypeOf<ErrorSummaryProps>().not.toHaveProperty("aria-labelledby");
      expectTypeOf<ErrorSummaryProps>().not.toHaveProperty("aria-hidden");
      expectTypeOf<ErrorSummaryProps>().not.toHaveProperty("aria-live");
      expectTypeOf<ErrorSummaryProps>().not.toHaveProperty("aria-atomic");
    });
  });
});
