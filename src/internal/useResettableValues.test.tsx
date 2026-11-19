import { act, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it } from "vitest";
import { useResettableValues } from "@/internal/useResettableValues";

const letters = ["a", "b", "c"];

/**
 * Three checkboxes laid out as Base UI renders them, each a `role="checkbox"` span followed by its hidden input, driven by
 * the hook, with what it shows written out for the test to read
 */
function Probe({ value, defaultValue, pick }: { value?: string[]; defaultValue?: string[]; pick?: string[] }) {
  const groupRef = useRef<HTMLDivElement | null>(null);
  const { shown, setOwnValue, controlled } = useResettableValues({ value, defaultValue, groupRef });
  return (
    <div ref={groupRef}>
      {letters.map((letter) => (
        <span key={letter}>
          <span role="checkbox" aria-checked={shown.includes(letter)} aria-label={letter} />
          <input type="checkbox" name="x" value={letter} checked={shown.includes(letter)} readOnly />
        </span>
      ))}
      <output>{`${controlled ? "controlled" : "uncontrolled"} ${shown.join(",") || "none"}`}</output>
      <button type="button" onClick={() => setOwnValue(pick ?? [])}>
        Pick
      </button>
    </div>
  );
}

const shownText = () => screen.getByRole("status").textContent;
const getForm = () => screen.getByTestId("form") as HTMLFormElement;
const sent = () => new FormData(getForm()).getAll("x");
const reset = async () => {
  await act(async () => {
    getForm().reset();
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
};

describe("useResettableValues", () => {
  it("starts from defaultValue when uncontrolled, and from value when controlled", () => {
    const { rerender } = render(<Probe defaultValue={["b"]} />);
    expect(shownText()).toBe("uncontrolled b");
    rerender(<Probe value={["a", "c"]} key="controlled" />);
    expect(shownText()).toBe("controlled a,c");
  });

  it("shows nothing when uncontrolled with no defaultValue", () => {
    render(<Probe />);
    expect(shownText()).toBe("uncontrolled none");
  });

  it("changes an uncontrolled value with setOwnValue", () => {
    render(<Probe defaultValue={["a"]} pick={["b", "c"]} />);
    act(() => screen.getByRole("button", { name: "Pick" }).click());
    expect(shownText()).toBe("uncontrolled b,c");
  });

  it("puts an uncontrolled value and the inputs back to defaultValue after a form reset", async () => {
    render(
      <form data-testid="form">
        <Probe defaultValue={["a"]} pick={["b", "c"]} />
      </form>,
    );
    act(() => screen.getByRole("button", { name: "Pick" }).click());
    expect(sent()).toEqual(["b", "c"]);
    await reset();
    expect(shownText()).toBe("uncontrolled a");
    expect(sent()).toEqual(["a"]);
  });

  it("goes back to nothing after a form reset when there's no defaultValue", async () => {
    render(
      <form data-testid="form">
        <Probe pick={["b"]} />
      </form>,
    );
    act(() => screen.getByRole("button", { name: "Pick" }).click());
    expect(sent()).toEqual(["b"]);
    await reset();
    expect(shownText()).toBe("uncontrolled none");
    expect(sent()).toEqual([]);
  });

  it("goes back to the defaultValue it has now, not the one it started with", async () => {
    const { rerender } = render(
      <form data-testid="form">
        <Probe defaultValue={["a"]} pick={["c"]} />
      </form>,
    );
    rerender(
      <form data-testid="form">
        <Probe defaultValue={["b"]} pick={["c"]} />
      </form>,
    );
    act(() => screen.getByRole("button", { name: "Pick" }).click());
    expect(shownText()).toBe("uncontrolled c");
    await reset();
    expect(shownText()).toBe("uncontrolled b");
    expect(sent()).toEqual(["b"]);
  });

  it("keeps a controlled value after a form reset, and sets the inputs to match it", async () => {
    const { rerender } = render(
      <form data-testid="form">
        <Probe value={["a"]} />
      </form>,
    );
    rerender(
      <form data-testid="form">
        <Probe value={["b", "c"]} />
      </form>,
    );
    expect(sent()).toEqual(["b", "c"]);
    await reset();
    expect(shownText()).toBe("controlled b,c");
    expect(sent()).toEqual(["b", "c"]);
  });

  it("sets each input from the checkbox just before it", async () => {
    const { rerender } = render(
      <form data-testid="form">
        <Probe value={["a", "b"]} />
      </form>,
    );
    rerender(
      <form data-testid="form">
        <Probe value={["c"]} />
      </form>,
    );
    await reset();
    const inputs = [...getForm().querySelectorAll<HTMLInputElement>("input[type=checkbox]")];
    expect(inputs).toHaveLength(3);
    expect(inputs.map((input) => input.checked)).toEqual([false, false, true]);
  });

  it("leaves the value and the inputs alone when the page cancels the reset", async () => {
    render(
      <form data-testid="form">
        <Probe defaultValue={["a"]} pick={["b", "c"]} />
      </form>,
    );
    // Added after the hook's own listener, as a page's "Discard your changes?" check would be
    getForm().addEventListener("reset", (event) => event.preventDefault());
    act(() => screen.getByRole("button", { name: "Pick" }).click());
    expect(sent()).toEqual(["b", "c"]);
    await reset();
    expect(shownText()).toBe("uncontrolled b,c");
    expect(sent()).toEqual(["b", "c"]);
  });

  it("does nothing outside a form", () => {
    render(<Probe defaultValue={["a"]} />);
    expect(shownText()).toBe("uncontrolled a");
  });
});
