import { useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { flushSync } from "react-dom";

interface Options {
  /** The controlled values, or `undefined` when uncontrolled */
  value: string[] | undefined;
  /** Where an uncontrolled group starts, and goes back to on a form reset */
  defaultValue: string[] | undefined;
  /** An element around the group's checkboxes and their hidden inputs; the form is found from it */
  groupRef: RefObject<HTMLElement | null>;
}

/**
 * The values a group of checkboxes shows (CheckboxGroup, ChipGroup), kept in step with a form reset. The group passes
 * `shown` to Base UI as `value` every time, so Base UI never keeps a value of its own, and calls `setOwnValue` when an
 * uncontrolled value changes.
 *
 * A form reset puts each hidden checkbox input back as it was when the page loaded, but Base UI's state doesn't
 * follow: the boxes kept showing the last choice while the form sent something else. So once the browser has reset
 * the fields, an uncontrolled group goes back to `defaultValue` (or nothing), a controlled one keeps `value`, and
 * each hidden input is set from the checkbox just before it. A reset the page cancels changes nothing. No change is
 * reported: the person didn't choose anything, and a page that wants to know listens for the form's reset itself.
 * Internal: not exported from the package.
 */
export function useResettableValues({ value, defaultValue, groupRef }: Options) {
  const controlled = value !== undefined;
  const [ownValue, setOwnValue] = useState<string[]>(defaultValue ?? []);
  const shown = controlled ? value : ownValue;

  const latest = useRef({ controlled, defaultValue });
  latest.current = { controlled, defaultValue };

  // A layout effect, so a reset straight after the first render is heard. The reset event fires before the browser
  // resets the fields, so the work waits for it.
  useLayoutEffect(() => {
    const formElement = groupRef.current?.closest("form");
    if (!formElement) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onReset = (event: Event) => {
      timer = setTimeout(() => {
        // A page that asked "Discard your changes?" and got a no cancels the reset, and nothing changes. Checked here,
        // not when the event arrives, so a listener added after this one counts too.
        if (event.defaultPrevented) return;
        const now = latest.current;
        if (!now.controlled) flushSync(() => setOwnValue(now.defaultValue ?? []));
        // Base UI renders each checkbox's hidden input straight after it, so the input copies what the box shows
        for (const input of groupRef.current?.querySelectorAll<HTMLInputElement>('input[type="checkbox"]') ?? []) {
          input.checked = input.previousElementSibling?.getAttribute("aria-checked") === "true";
        }
      }, 0);
    };
    formElement.addEventListener("reset", onReset);
    return () => {
      formElement.removeEventListener("reset", onReset);
      clearTimeout(timer);
    };
  }, [groupRef]);

  return { controlled, shown, setOwnValue };
}
