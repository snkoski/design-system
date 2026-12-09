# Accessibility

These are requirements. A component that breaks one is not done. The baseline is **WCAG 2.2 Level AA**, the level the GOV.UK Design System, Polaris, Fluent, and Carbon all target, with a few AAA rules where they cost little.

## Contrast

- Text meets 4.5:1 on its ground in every theme (3:1 only for text 24px+ or bold 19px+). Each text token's description names the grounds it is checked on; use it only on those.
- Borders that someone must see to use a control, focus outlines, and meaningful icons meet 3:1 (WCAG 1.4.11). Use `border-strong` for control edges, not `border`.
- Color never carries meaning alone. Status, selection, errors, and required fields always add an icon, word, or shape.
- Disabled controls are exempt from contrast rules, but avoid disabled buttons where you can (see **Forms**).
- A future high-contrast theme should reach 7:1 for text (WCAG AAA 1.4.6), as Primer's and Apple's high-contrast guidance asks.

## Focus

- Every interactive element shows a visible focus state on keyboard focus (`:focus-visible`).
- Focus is an **outline, never only a box-shadow**: `outline: var(--focus-width) solid var(--focus); outline-offset: var(--focus-offset);`. Shadows disappear in forced-colors mode; outlines do not.
- The 2px outline with a 2px offset also meets WCAG 2.4.13 Focus Appearance (AAA): an outline drawn *outside* the element at 2px covers the required area, where an inset one would need 3px.
- Never remove an outline without replacing it. A ring may move to the element around a small control, drawn with the same outline there: a tag's ring goes around its whole pill when its × has focus, and RatingSlider's around its frame. `pnpm check` allows the control's `outline: none` only with a comment on the line before it naming the rule that draws the ring (`/* focus ring moved to: .tag-list__tag:has(.tag-list__remove:focus-visible) */`).
- **Focus is never hidden behind sticky content** (WCAG 2.4.11). Sticky headers and footers need `scroll-padding-top` and `scroll-padding-bottom` on the page so focused items scroll into view.
- Focus order follows reading order. Dialogs and menus trap focus while open and return it to the trigger on close (Base UI does this; don't override it).
- After deleting something, move focus to a sensible neighbor, never to the top of the page. TagList does this for tags.

## Targets

- Every interactive element's hit area is at least `target-min`: 24px with a mouse (WCAG 2.5.8, AA) and 44px when a touch screen is present (WCAG 2.5.5, AAA). See **Mouse, touch, and screen size**.
- Separate small targets are at least `target-gap` (8px) apart. Targets that are each at least `target-min` can touch, like choice rows and a rating's stars.
- Links inside a sentence are exempt from target size, but keep line height at 1.5 or more so they don't crowd each other.
- One more exception: a text area's resize handle, which the browser draws at about 12px. Nothing depends on it, because long text scrolls and keyboard users can't use the handle in any browser, and WCAG's target-size rule exempts controls the browser draws. Keep it visible in every theme, and keep the text area itself at least `control-md` tall.

## Choice controls and fields

- For a checkbox, radio, or switch, the whole label is the click target, and each row is `choice-row` tall. The checked state shows a mark (a tick, a dash, or a radio's dot) or a position (a switch's thumb) as well as a fill, and the box edge always meets 3:1 on its own, because the action fill does not. A chosen chip is the one exception: its edge turns `action` with its fill, and `action` is checked at 3:1 against `bg`, `surface`, and `surface-tint`, so its edge still meets 3:1 on its own, and the check shows the choice.
- A read-only control says so in words: "Read only" and a lock, in muted text beside its label, so people can tell it can't be changed before they try. Nothing dims, so the value, links, and a chosen option's label keep their full contrast. The note is hidden from screen readers, which already announce the control as read only. A group shows it once, beside the group's label. A control with no visible label has nowhere to show it. Disabled controls dim to 50% instead. NativeSelect and FileInput can't be read-only yet: browsers ignore `readonly` on a `<select>` and on a file input, and screen readers aren't told (see `docs/revisit.md`). A read-only number field leaves out its steppers, and a read-only date picker its calendar button.
- A radio group is one Tab stop, and the arrow keys move between its radios and select them. A segmented control works the same way, because it is a radio group drawn as connected buttons on a gray track; its chosen option is a rounded white (the card color in dark mode) highlight with a black (near-white in dark mode) border, set just inside the option. The border shows the choice, so the label and icons don't change and the control never changes size. A rating is a radio group too, drawn as stars: one Tab stop on the chosen star, then its Clear button. A rating's star shows its state by filling, from an outline to a solid shape: the chosen star and every star before it fill in. A group of checkboxes is one Tab stop per box.
- A group of checkboxes or radios has a label that names the question, and its help text and error belong to the whole group. The error is linked to every option, so it's announced on each. When the group is disabled, only the options dim: the group's label and help text stay at full strength, because the help text often says why the choices can't be changed.
- A group of checkboxes has no required state in ARIA. To ask for at least one choice, say "(required)" in the group's label, and show an error in words if nothing is ticked.
- A text field's help text sits between its label and the field, so it's read before typing. A text field is never shorter than `control-md` (40px with a mouse, 44px on touch).

## Forced colors (Windows Contrast themes)

The operating system replaces all colors with a small fixed palette and removes shadows and background images. Build every component so it still works:

- Buttons, inputs, chips, cards, and toggles always have a border. Use `border-color: transparent` when the design doesn't want one visible; it becomes a real border in forced colors. Connected options, such as a segmented control's, share one border instead: the track's edge and the lines between options outline every option, so each option has none of its own. A segmented control's border is transparent (its gray track shows where it is), so it appears only in forced colors and when the control is invalid. A number field's steppers span the field's edge, so the border is on the box drawn inside them (`::before`). So does a date picker's calendar button, and a file input's Remove button. A calendar's days share the popup's edge, as a segmented control's options share the track's, and only today has a border of its own, so it stays distinct. A rating's stars are their own edges, in Rating and RatingSlider: each star's outline is drawn in `currentColor` or a system color, so forced colors shows it, and a box around each star would make them read as buttons.
- Selected, checked, and current states never rely on background color alone. Add a border, an underline, a check icon, or a weight change.
- Icons and SVGs use `currentColor`, never a fixed fill.
- Test in forced colors with `@media (forced-colors: active)` and adjust with system colors (`Highlight`, `ButtonText`, `CanvasText`) when something disappears. Text on a `Highlight` fill also needs `forced-color-adjust: none`: otherwise the browser draws a page-colored backplate behind the text, and `HighlightText` vanishes on it.

## More contrast

Under `@media (prefers-contrast: more)`: `ink-muted` becomes `ink`, `border` becomes `border-strong`, and `focus-width` becomes 3px. Five lines in the token file; no component changes.

## Keyboard, pointer, and screen readers

- Use real elements: `<button>` for actions, `<a href>` for navigation, `<label>` for every input. A link that looks like a button is still an `<a>`.
- Build interactive components (dialog, menu, tabs, select, tooltip, popover) on Base UI through shadcn. Never hand-roll their keyboard or ARIA behavior. A native `<input>`, `<textarea>`, or `<select>` in Base UI's `Field` counts too: the browser provides its keyboard and ARIA. Base UI follows the WAI-ARIA Authoring Practices, which define the keys people expect:

| Pattern | Keys |
| --- | --- |
| Button | Enter and Space activate. Toggle buttons use `aria-pressed` and keep the same label. |
| Dialog | Tab and Shift+Tab cycle inside; Escape closes; focus returns to the trigger. Focus starts on the first field, or on the least destructive button for confirmations. |
| Menu | Enter, Space, or Down opens on the first item; Up and Down move; Home and End jump; typing a letter jumps to a match; Escape closes. |
| Tabs | One Tab stop for the row of tabs, on the selected tab, then the panel. Left and Right move between tabs and show each one's panel as they go, wrapping from the last to the first; Home and End go to the first and last. A disabled tab is reached by the arrows but never chosen. Up and Down do nothing. The row is named for screen readers ("Application, tab list"). |
| Combobox | Down opens the list; Up and Down move; Enter picks; Escape closes. |
| File input | One Tab stop, the browser's own: Enter or Space opens the system file picker, and a click anywhere on the field does too. Clicking the label only focuses the field, as a text field's label does. While a file is chosen, Remove is the next Tab stop; Enter or Space empties the field and moves focus back to it. People using Dragon, a speech recognition tool, can't press a browser's file input by voice (GOV.UK; see `docs/revisit.md`). |
| Rating | One Tab stop for the stars, on the chosen star (the first, when none is chosen); the arrows move between stars and choose them, wrapping from the last to the first. While a star is chosen, Clear is the next Tab stop: Enter or Space empties the rating and moves focus back to the stars. Hovering previews the stars a click would fill. |
| Rating slider | One Tab stop. The arrows move one step (a whole, half, or quarter star), Page Up and Page Down or Shift and an arrow a whole star, Home to no rating, and End to full marks; nothing wraps. A press anywhere on a step's slice of a star fills to the end of that slice, and the strip left of the stars is no rating. With a mouse, hovering previews the fill. Always left to right, even in a right-to-left page. |
| Error summary | Not a Tab stop. When a submit fails with two or more errors, focus moves to its heading ("There was a problem, heading level 2"); with one error, to that field. Tab then moves through its links. Enter on a link scrolls the field's label and error into view and focuses the field: a text field's input, a checkbox's box, or a group's chosen option (else its first). |
| Collapsible and Accordion | Each section's button is a Tab stop; Enter or Space opens or closes it. Up, Down, Home, and End do nothing, as the ARIA Authoring Practices now recommend. A closed section's words stay findable with the browser's find-in-page, which opens it. |
| Tag list | One Tab stop per tag, its × button. Enter or Space removes the tag, and focus moves to the next tag's ×, else the previous one's, else the page's add field (or the empty list). A tag's words aren't a target. |
| Date picker | The field, then its calendar button, are two Tab stops. Enter or Space on the button opens the calendar with focus on the chosen day (or today); the arrows move by day and week, Page Up and Page Down by month, Shift with them by year, Home and End to the start and end of the week; Enter or Space picks and closes; Escape closes; focus returns to the button. The calendar is a non-modal dialog, so Tab moves out of it, which closes it. |

- Hover is never the only way to reach anything. Tooltips also open on focus and never hold essential content.
- Anything done by dragging also works with a single tap or click (WCAG 2.5.7).
- Icon-only buttons have an `aria-label`. Decorative images and icons get `alt=""` or `aria-hidden="true"`.
- Toasts and status updates use a polite live region and never disappear in under 5 seconds or while hovered or focused.
- A live region is announced when its text changes, and many screen readers miss text that arrives together with the region. Put the region on the page empty, then add its text. Spinner does this, and keeps a visible copy of its label in the HTML so a page without JavaScript still shows it (see How Spinner works).
- One `<h1>` per page and no skipped heading levels. Pages have `<header>`, `<nav>`, `<main>`, and `<footer>` landmarks and a "Skip to content" link.
- Help (contact links, a help page) sits in the same place on every page (WCAG 3.2.6).

## Forms and sign-in

The full rules are on the **Forms** page. The accessibility essentials:

- Every input has a visible label. Placeholders are never labels.
- Errors are text next to the field, linked with `aria-describedby`, and marked with `aria-invalid="true"`.
- Don't make people re-enter information they already gave in the same flow (WCAG 3.3.7).
- Sign-in never depends on memory or puzzles alone: allow pasting and password managers, set `autocomplete` on credential fields, and offer an alternative to CAPTCHAs (WCAG 3.3.8).

## Zoom, reflow, and text spacing

- Sizes are in rem (see the Building page), so text and components scale with the reader's browser font setting.
- Text can be enlarged to 200% without losing anything (WCAG 1.4.4).
- Layouts work at 320px wide (400% zoom) with no horizontal scrolling, except for tables and code blocks, which scroll inside their own container (WCAG 1.4.10).
- Nothing breaks when readers override text spacing to line height 1.5, paragraph spacing 2×, letter spacing 0.12em, and word spacing 0.16em (WCAG 1.4.12). Don't give text containers fixed heights.

## Motion

Respect `prefers-reduced-motion`, and pause anything that moves on its own for more than 5 seconds (WCAG 2.2.2). Loading indicators are the exception: they keep moving for as long as the wait lasts, which WCAG allows, and reduced motion slows them down rather than stopping them. See the Motion page.

## Testing a component

1. Storybook's accessibility checks pass in all three themes.
2. Use it with only a keyboard: reach it, operate it, and see the focus at every step.
3. Use it with a screen reader (VoiceOver on Mac and iPhone, or NVDA on Windows): its name, role, and state are announced.
4. Zoom to 200% and narrow the window to 320px.
5. Check forced colors and reduced motion.
6. Try it on a phone or with `data-pointer="coarse"`.
