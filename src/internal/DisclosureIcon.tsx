/**
 * The chevron of a Collapsible's or an Accordion's button: Lucide's chevron-right, drawn inline so the package doesn't
 * depend on an icon library. It points to the inline end while closed, and disclosure.css turns it to point down when
 * the button's `aria-expanded` is true. Decorative: the button is named by its words.
 */
export function DisclosureIcon() {
  return (
    <svg
      className="disclosure__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
