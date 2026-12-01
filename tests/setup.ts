import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, expect, vi } from "vitest";
import { resetWarnings } from "@/internal/warn";
import { takeWarnings } from "@tests/warnings";

// jsdom has no layout, so it has no scrollIntoView. ErrorSummary and focusField call it; tests watch it with
// vi.spyOn(Element.prototype, "scrollIntoView"), which restoreMocks undoes after each test.
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = function scrollIntoView() {};
}

// Every warning must be expected: a test that causes one takes it with takeWarnings() and asserts on it.
// Anything left over fails the test, so warnings from us, Base UI, or React can't creep in unnoticed.
beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  // Testing Library only cleans up on its own when the test runner exposes globals
  cleanup();
  const unexpected = takeWarnings();
  resetWarnings();
  expect(unexpected, "the test caused console warnings it didn't take with takeWarnings()").toEqual([]);
});
