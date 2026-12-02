/*
 * Moves focus to a form field the way an error summary's link should: the whole field (its label, description,
 * error, and control) scrolls to the top of the view, and then its control takes focus. A plain `#id` jump would put
 * the control itself at the top, hiding the label and the error above it. Used by ErrorSummary. Internal: not
 * exported from the package.
 */

/** Options a group's link should land on: our radios, checkboxes, switches, and chips, and native ones. */
const OPTION = '[role="radio"], [role="checkbox"], [role="switch"], input[type="radio"], input[type="checkbox"]';

/** Anything that might be a Tab stop. `isTabStop` decides. */
const FOCUSABLE = "a[href], button, input, select, textarea, [tabindex]";

/**
 * Every form control's outer element carries one of these shared classes, and holds its label, description, error,
 * and control. Searched from the element with the id, so a group's own wrapper is found, not one option's `.choice`.
 */
const FIELD = ".text-field, .choice-group, .choice";

/**
 * Whether an element is a Tab stop: in the tab order, not disabled, and not hidden or inert. In a browser, it must
 * also be rendered (`checkVisibility`); jsdom has no layout, so there it relies on the attributes.
 */
export function isTabStop(element: Element): element is HTMLElement {
  if (!(element instanceof HTMLElement) || element.tabIndex < 0) return false;
  if (element.matches(':disabled, [aria-disabled="true"]')) return false;
  if (element instanceof HTMLInputElement && element.type === "hidden") return false;
  if (element.closest('[aria-hidden="true"], [hidden], [inert]')) return false;
  if (typeof element.checkVisibility === "function" && !element.checkVisibility()) return false;
  return true;
}

/** A radio, ours or native, that's chosen. */
function isChosenRadio(element: HTMLElement) {
  if (element instanceof HTMLInputElement) return element.type === "radio" && element.checked;
  return element.getAttribute("role") === "radio" && element.getAttribute("aria-checked") === "true";
}

/**
 * Base UI renders a checkbox or switch as a `<span role="checkbox">` with a hidden `<input>` right after it, and puts
 * the control's `id` on that input. Returns the visible control when `element` is such an input.
 */
function controlForHiddenInput(element: Element): HTMLElement | null {
  if (!(element instanceof HTMLInputElement) || element.getAttribute("aria-hidden") !== "true" || element.tabIndex >= 0) {
    return null;
  }
  const control = element.previousElementSibling;
  if (!control || !isTabStop(control)) return null;
  return control.matches('[role="checkbox"], [role="switch"]') ? control : null;
}

/** The element to focus for a field: the control itself, a checkbox's visible box, or a group's Tab stop. */
function focusTarget(element: Element): HTMLElement | null {
  if (isTabStop(element)) return element;
  const control = controlForHiddenInput(element);
  if (control) return control;
  const options = [...element.querySelectorAll<HTMLElement>(OPTION)].filter(isTabStop);
  if (options.length > 0) return options.find(isChosenRadio) ?? options[0]!;
  return [...element.querySelectorAll(FOCUSABLE)].find(isTabStop) ?? null;
}

/**
 * Scrolls `area` to the top of the view (respecting the page's `scroll-padding`, for a sticky header), then focuses
 * `target` without scrolling again, then brings `target` into view if the area is too tall for it to show. Both
 * scrolls are instant: on a page with `scroll-behavior: smooth`, the second would start before the first had moved,
 * cancel it, and leave the field at the bottom of the view.
 */
export function scrollThenFocus(area: Element, target: HTMLElement | null) {
  area.scrollIntoView({ block: "start", behavior: "instant" });
  if (!target) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "nearest", behavior: "instant" });
}

/**
 * Scrolls a field into view and focuses its control. `element` is the element with the field's id: a text field's
 * input, a checkbox's hidden input, a group's group element, or any element of a page's own. A disabled field is
 * scrolled to but not focused. Returns the element it focused, or null.
 */
export function focusField(element: Element): HTMLElement | null {
  const target = focusTarget(element);
  scrollThenFocus(element.closest(FIELD) ?? element, target);
  return target;
}
