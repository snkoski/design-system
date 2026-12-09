# Revisit later

Decisions we made for now but may want to change, and questions we haven't answered yet. Each entry says what we do today, why, and what would settle it. When one is decided, move the outcome into `CLAUDE.md` or `docs/brand/` and delete the entry.

Where an answer comes from looking, Storybook's **Revisit** section shows the options side by side, in all three themes (`src/experiments/Revisit/`). Delete an entry's comparison story along with the entry.

## A disabled radio group can still be reached with Tab

**Today:** in a disabled RadioGroup, Base UI keeps the selected radio (or the first one) in the tab order with `tabindex="0"` and `aria-disabled="true"`. Tab lands on it and nothing else happens. We keep Base UI's behavior, because CLAUDE.md says never to hand-roll focus handling. Because the dim would also dim the focus outline below 3:1, a focused disabled radio shows its circle at full strength (`radio-group.css`); its label stays dimmed.

**Why it's in question:** it's inconsistent with the rest of the system. A disabled Checkbox, Switch, Input, or CheckboxGroup option is skipped by Tab. Our instinct is that a disabled group should be skipped too.

**To decide:**
- Why does Base UI do this? Look for the reasoning in its source, issues, or changelog. One possible reason: ARIA's composite-widget guidance lets a disabled widget stay focusable, so screen-reader users can find it and hear that it's unavailable.
- Is it deliberate in Base UI, or a bug that will change in a later version?
- If we want it skipped, can that be done through Base UI's own props rather than by overriding focus ourselves?

SegmentedControl and Rating are built on the same RadioGroup and behave the same way, so whatever is decided applies to all three. Rendering the radios as native buttons isn't the answer: Base UI makes the chosen radio the Tab stop, so a chosen, disabled button would hide the whole group from Tab, even with other options enabled.

Raised while building RadioGroup (2026-10-20).

## A text area that grows with its text

**Today:** a TextArea starts at a fixed number of `rows` and scrolls when the text is longer. People can drag it taller with the resize handle.

**Why it's in question:** many forms let a text area grow as you type, so nothing scrolls. CSS can do it with no JavaScript (`field-sizing: content`), but Firefox doesn't support it yet, so a TextArea would behave differently there.

**To decide:** whether to add it as an opt-in (for example, a `grow` prop with a maximum height) once Firefox supports `field-sizing`, or sooner with Firefox keeping the fixed height.

Raised while building TextArea (2026-10-21).

## A character counter for text areas

**Today:** `maxLength` passes through to the `<textarea>`, and the browser stops typing at the limit. Nothing shows how many characters are left, so the description has to say what the limit is.

**Why it's in question:** a counter ("120 of 500") helps people stay under a limit. It has to tell screen readers how much room is left without announcing every keystroke, which needs its own design: when to announce, how politely, and how it looks over the limit.

**To decide:** whether TextArea gets a counter, how it announces itself (for example, only near the limit), and whether going over the limit is blocked or shown as an error. The RichText experiment needs the same answer, counting the text people see rather than its markdown.

Raised while building TextArea (2026-10-21). RichText added (2026-10-21).

## Invalid text fields in hot dog mode with forced colors

**Today:** in forced colors, an invalid Input or TextArea shows a thick (`border-thick`) edge instead of a thin one, because the red edge and its inset shadow are gone. Hot dog mode already gives every text field a thick edge, so in hot dog with forced colors an invalid field's edge looks the same as a valid one. The error message's icon and words still say it's invalid, so color or edge never carries the meaning alone.

**Why it's in question:** in every other theme the edge itself changes, so this is the one combination where it doesn't. It's rare: hot dog is a joke theme, and forced colors replaces its colors anyway.

**To decide:** whether it's worth a different edge there (for example, a dashed or double border for invalid fields in forced colors), which would be one change in `src/internal/text-field.css` now that Input, TextArea, NativeSelect, NumberField, DatePicker, and FileInput share it.

Raised while building TextArea (2026-10-21).

## The secondary button's background in the Building page

**Today:** the CSS example on the Building page (`docs/brand/building.md`) gives a secondary button `background: transparent`. The real Button uses `var(--surface)` (`button.css`), so a secondary button is white, or the dark surface, rather than showing the page through it.

**Why it's in question:** the brand book is the source of truth, and here it disagrees with the code. Someone copying the example, or rebuilding Button from the docs, would get a different button.

**To decide:** which is right. If `surface` is, fix the example. If `transparent` is, change `button.css`, which Chromatic would show as a change wherever a secondary button sits on a tinted or colored background. Either way, the contrast pairs for secondary buttons should match the background chosen.

**Compare in Storybook:** Revisit → Secondary button background.

Raised while planning SegmentedControl (2026-10-21).

## A full-width segmented control

**Today:** a SegmentedControl is as wide as its options need, with every option as wide as the widest. There's no way to stretch it across its container, and a layout class on its wrapper doesn't stretch the track.

**Why it's in question:** on phones and in narrow side panels, a control that fills the width often looks more settled, and gives each option a bigger target.

**To decide:** whether we hit a layout where it looks wrong. If so, add it as a design choice (for example, a `width="fill"` prop rendered as `data-width`), or let a consumer's width class reach the track.

**Compare in Storybook:** Revisit → Full-width segmented control.

Raised while building SegmentedControl (2026-10-21).

## How a chosen segment stands out

**Today:** the chosen option in a SegmentedControl is a rounded `surface` highlight (white, or the card color in dark mode) set just inside the option on the gray `track`, with an `ink` border. The border is far above 3:1 against the track and the fill in every theme, so it's the cue that doesn't rely on color. The label and icons don't change: the bold label and thicker icon lines it used to have were dropped (2026-10-27), so the control never changes size and filled icons need nothing special.

**Why it's in question:** the border is a strong mark, but it's the only one besides color. Other choice controls add a shape (a tick, a dot, a thumb's position).

**To decide:** look at it in use. The `ink` fill this entry suggested trying was tried and replaced by the white option with an ink border. What's left is whether a check mark in the chosen option, as Material's segmented buttons have, adds anything to it.

**Compare in Storybook:** Revisit → How a chosen segment stands out (today and the check mark).

Raised while building SegmentedControl (2026-10-21).

## Enter to send in RichText

**Today:** in the RichText experiment, Enter starts a new paragraph (or a new list item), Shift+Enter adds a line break inside the paragraph, and Mod+Enter also adds a line break (Tiptap's default). Nothing sends.

**Why it's in question:** it's planned. Chat-style message fields usually send on Enter. People who write longer messages want Enter for new lines and Mod+Enter to send. The field needs a setting for which way round it works.

**To decide:** the prop (for example `submitOn="enter" | "mod-enter"`), what "send" calls (a callback, or submitting the field's form), what Shift+Enter does in each mode, what happens inside a list or code block (where Enter usually adds an item or a line), and how the field tells people which key sends, in words, for screen readers too. RichText keeps its keyboard shortcuts in one place (`markdown.ts` and the toolbar tools in `RichText.tsx`), so this goes there.

Raised while building RichText (2026-10-21).

## Choosing which RichText buttons appear

**Today:** the RichText toolbar always has all ten buttons: bold, italic, underline, strikethrough, inline code, link, quote, bulleted list, numbered list, and code block. Their markdown shortcuts and keyboard shortcuts always work.

**Why it's in question:** some fields need less, such as a comment box with no code blocks. Hiding a button while its shortcut still works would be confusing, so turning a format off has to remove the button, the shortcut, the typed markdown rule, and the format on paste.

**To decide:** whether to add a prop such as `formats={["bold", "italic", "link"]}`, what pasted or loaded markdown does with a format that's off (keep its text), and whether the toolbar can be hidden entirely for a field that only takes shortcuts.

Raised while building RichText (2026-10-21).

## Syntax colors in RichText code blocks

**Today:** code blocks in the RichText experiment are plain monospace text on `surface-hover`. A language after the fence (```` ```js ````) is kept in the markdown but not shown.

**Why it's in question:** colored code is easier to read. It needs a highlighting library (Tiptap's CodeBlockLowlight with lowlight), which adds noticeably to the size, and a set of syntax colors that meet 4.5:1 in all three themes, hot dog included.

**To decide:** whether messages carry enough code to be worth the size, and which colors, as tokens.

Raised while building RichText (2026-10-21).

## Nested lists in RichText

**Today:** Tab always moves on to the next control, as in any field, so a list item can't be indented from the keyboard, and the toolbar has no indent button. Nested lists in loaded or pasted markdown still show, nested.

**Why it's in question:** word processors indent list items with Tab. Doing that makes Tab do two things depending on where the caret is, which is surprising for keyboard users, and a field mustn't trap Tab.

**To decide:** whether nested lists are needed in messages at all. If so, indent and outdent toolbar buttons with their own shortcuts (Mod+] and Mod+[ are common) keep Tab predictable.

Raised while building RichText (2026-10-21).

## A taller RichText

**Today:** RichText starts one line tall and grows to four lines, then scrolls (`rows` 1, `maxRows` 4), like a chat message field. Both can be changed, so a taller field already works by setting them.

**Why it's in question:** a field for long writing, such as a post or a document, might want a different look: more room from the start, the toolbar somewhere else, or no scrolling at all.

**To decide:** whether `rows` and `maxRows` are enough, or a separate multi-line variant is worth having, once there's a real use for one.

Raised while building RichText (2026-10-21).

## Icon size in large buttons and segments

**Today:** Button's and SegmentedControl's `lg` sizes use `icon-md` (20px), the same as `md`. `docs/brand/iconography.md` says large buttons use `icon-lg` (24px).

**Why it's in question:** a 24px icon next to `body-lg` text may look better balanced, as in Material's touch sizes, or it may look heavy beside the label.

**To decide:** look at `lg` buttons and segments with each icon size side by side in Storybook, with icons before and after the label and icon-only, then update the components or the doc.

**Compare in Storybook:** Revisit → Icon size in large controls.

Raised while reviewing the iconography guidance (2026-10-22).

## Hot dog's pressed shadow on a black button

**Today:** in hot dog mode, a primary button is now black with a black hard shadow, so the shadow reads as a thicker edge on the bottom and right rather than a separate shape. Pressing still moves the button into it. Secondary buttons, checkboxes, switches, and chips are white or black with the same black shadow, so a chosen chip is black on black too.

**Why it's in question:** before, the shadow stood out against a ketchup button. Hot dog mode is the one place where the brand is the joke, so a ketchup or mustard shadow could bring the theme's color back to its controls without making them brand-colored.

**To decide:** look at hot dog buttons pressed and at rest. If the press doesn't read, try a ketchup shadow under black buttons only (a `shadow` token change in hot dog), and check it on a ketchup `brand` band.

Raised while making components neutral (2026-10-27).

## Clicking a link in a checkbox's or switch's label changes it

**Today:** a link inside a Checkbox's or Switch's label (`<Checkbox>I accept the <a href="/terms">terms and conditions</a></Checkbox>`) is styled like every link in a component, `ink` and underlined, but clicking it also ticks the box or turns the switch on, as well as following the link. A unit test confirmed it for both (2026-11-04). Radio's row works the same way, so it probably does too; not checked yet. In a native `<label>`, clicking a link inside it only follows the link: the browser skips the label's own action for interactive content. Base UI's label handles the click itself, so that doesn't happen here.

**Why it's in question:** someone who clicks "terms and conditions" to read them has accepted them without meaning to, and a screen reader user isn't told. Accepting terms is the most common reason to put a link in a checkbox label.

**To decide:** whether a choice control ignores clicks that start on a link or other interactive element inside its label (and how: checking the click's target in the label's click handler, or keeping the link outside the label), and whether Radio needs the same fix. Write the failing test first: click the link, and the box stays unticked. The Checkbox "Link in label" story is the place to show it.

Raised while making links inside components neutral (Q3, 2026-11-04).

## A text field for codes and IDs

**Today:** numbers that are quantities or money get a NumberField, built on Base UI's NumberField (built). Input has no `inputMode` guidance and no numeric type: `type` allows text, email, password, search, tel, and url.

**Why it's in question:** some numbers aren't quantities: a verification code, a postcode, an account or card number. They can start with 0, shouldn't step up and down or get thousands separators, and still want the phone's number keyboard. GOV.UK uses a text input with `inputmode="numeric"` for these rather than `type="number"`. Input already passes `inputMode` through, so this may only need guidance, not a new component.

**To decide:** when a page first needs one: whether to document `<Input inputMode="numeric" autoComplete="one-time-code">` (and `spellCheck={false}`, `pattern`) as the pattern for codes and IDs in `docs/brand/forms.md`, or add something dedicated, such as a one-time-code field with a box per digit.

Raised while deciding date and number fields (Q7, 2026-11-04).

## Showing whether a hidden input is checked in the live HTML view

**Today:** the How it works pages' live HTML view (`src/how-it-works/Inspect.tsx`) shows the attributes in the page. For a checkbox, radio, or switch, the hidden `<input>` that forms read keeps the `checked` attribute it started with. Whether it's checked now is a property the browser keeps, which never appears in the HTML, so the view can't show it. The Switch and Radio group pages explain this in words.

**Why it's in question:** the hidden input is what a form sends, so watching it change would make the pages clearer. But the view's promise is "the HTML it renders now", and a property isn't HTML.

**To decide:** whether to show live properties (`checked`, and maybe `value` for text fields) next to the attributes, marked so they can't be mistaken for HTML, or to keep the view to real HTML and leave the explanation to the pages.

Raised while writing the components' How it works pages (2026-10-28).

## A separator screen readers skip

**Today:** every `Separator` is announced as "separator", with no way to hide one. Its label's words are always hidden.

**Why it's in question:** when the groups on both sides already have headings or are separate lists, the line adds nothing for a screen reader, and "separator" is a little extra noise. Fluent and Material hide a purely visual divider. We announce it because one extra word costs little, while hiding the only sign of a break loses it.

**To decide:** if real pages show many separators between groups that are already marked, add a `decorative` prop that hides it (`aria-hidden`), off by default. Adding it doesn't break anything. If not, delete this entry.

Raised while building Separator (2026-11-05).

## A color prop on Badge

**Today:** Badge has four tones (`neutral`, `success`, `warning`, and `danger`) and no other colors. Components are neutral, and a status color is only for a status that means something.

**Why it's in question:** some badges name kinds rather than states (a team, a category, a label someone made), and an app may want them told apart by color as well as words. Most systems offer this: Carbon has 12 colors, Atlassian's Lozenge has accent colors, and Primer's issue labels take any color.

**To decide:** whether to add a `color` prop, and what it takes. Named colors as tokens, each a fill and words pair checked for contrast in every theme, keep the contrast promise; they'd use palette hues, as a rating's stars now do (`rating-gold` and `rating-brand`, the exception `CLAUDE.md` and `color.md` already describe), so a Badge color prop would follow that precedent. A free CSS color can't be checked and can't change with the theme. This ties in with the categorical palette `color.md` says waits for a chart that needs one.

Raised while building Badge (2026-11-05).

## How faint Skeleton's shapes are

**Today:** Skeleton's shapes are the light `track` gray, with no visible edge outside hot dog mode. Measured against the page, that's about 1.13:1 on `bg` and 1.19:1 on `surface` in light, 1.33:1 and 1.14:1 in dark, and 1.18:1 and 1.19:1 in hot dog (with a thin ink edge there), and lower at the pulse's faintest point (1.06–1.13:1). `tokens/contrast.json` has no pair for it, since the shapes are treated as decorative.

**Why it's in question:** the label is only heard, never shown, so for someone who can see, the shapes are the only sign that something is loading. Someone with low vision may not see them at all, especially on `surface` in dark mode. Adrian Roselli argues for 3:1 (WCAG 1.4.11). Most systems (Polaris, shadcn, MUI) are as faint as this, and a page of 3:1 shapes would look heavy.

**Also the track of Meter and Progress:** the same `track` gray, under a fill that does meet 3:1 against it (`contrast.json` checks that). A Meter always shows its amount in words, so the track's faint far end doesn't hide anything. A Progress with `hideLabel` has only the bar to show how far along it is, and its far end is as faint as a skeleton.

**To decide:** look at real pages of skeletons, meters, and progress bars in all three themes. If the shapes or tracks are too easy to miss, give the shapes a visible edge (`border-strong` reaches 3:1) or a darker fill, add the pairs to `contrast.json`, and update `loading.md`. If not, delete this entry.

Raised while building Skeleton (2026-11-05).

## A done look for Progress

**Today:** a Progress at its maximum looks the same as any other: a full gray bar. Base UI marks it `data-complete`, but nothing styles it. The page changes the label ("Uploaded resume.pdf"), which is announced, or replaces the bar with the result.

**Why it's in question:** Carbon and Atlassian turn a finished bar green with a check, so it's clear at a glance that the task worked. Sherbet leaves that to the page for now, because a full bar can also mean "done, but something went wrong", and a success color shouldn't appear without words that say so.

**To decide:** once a real app uses Progress, see whether pages keep adding their own "done" message. If they do, add a done look (a `success` fill and a check, with words), driven by `data-complete`. If not, delete this entry.

Raised while building Progress (2026-11-06).

## One stylesheet for every component

**Today:** apps import the whole `styles.css`: the tokens, base styles, and every component's CSS in one file (66 KB, about 15 KB gzipped, with 14 components). JavaScript is tree-shaken: an app that imports only Button bundles only Button's code and the Base UI parts it uses (about 4 to 5 KB gzipped with Vite or esbuild, against about 25 KB for everything), because the package is one ES module marked side-effect free. CSS isn't, so an app that uses only Button still loads Meter's styles.

**Why it's in question:** the stylesheet grows with every component, and a small app pays for all of them. One file is simple, though: one import, and the layer order is always right.

**To decide:** when the system has many more components, or an app's CSS size starts to matter, measure `styles.css` again and choose:
- **Keep one file**, if it's still small next to the app's own CSS.
- **A file per component** (`design-system/button.css`), imported by the app next to the component, plus a shared file for the tokens, base styles, and `src/internal/` CSS. Smaller, but the app has to remember each import, and the `@layer` order still has to be declared first.
- **Each component imports its own CSS** from its JavaScript, so the CSS comes with the component automatically. The app's bundler has to handle CSS imported from `node_modules`, which server-rendered setups often need extra configuration for.

Raised after checking tree shaking (2026-11-12).

## Read-only NativeSelect and FileInput

**Today:** NativeSelect and FileInput have no `readOnly` prop, and drop it if passed anyway. To show a value that can't be changed, a page uses `disabled` (dimmed, skipped by Tab, and not submitted) or shows the value as text. Every other form control has a read-only state, with the "Read only" note beside its label.

**Why it's in question:** browsers ignore `readonly` on a `<select>` and on a file input: a select's value still changes and is submitted, and a file input still opens the picker. Chromium doesn't expose `aria-readonly` on a select either, so screen readers wouldn't hear it. Blocking the keys and clicks ourselves (Carbon's way) hand-rolls keyboard handling, misses typing a letter and phones' pickers, and still isn't announced.

**To decide:** when an app needs a read-only select, build it by rendering a read-only text field in its place: the chosen option's words in the same box, with no arrow, the "Read only" note, and a hidden input that submits the value. The design was worked out on 2026-11-12: the component keeps its own copy of an uncontrolled value, so turning read-only on shows what was last picked; `ref` points at the hidden input, so form libraries read the value, not the words; and `Field.Root` doesn't get `name` while read-only, because Base UI copies it onto the control and the words would be submitted too. Or wait, if browsers start honoring `readonly` on a select. For FileInput, when a page needs to show a file that can't be changed: the file's name as text in the same box, with the "Read only" note, no picker, and no Remove button.

Raised while building NativeSelect (2026-11-12); FileInput added while building it (2026-11-16).

## Styling a select's open list

**Today:** NativeSelect styles the closed field and leaves the open list to the browser: the system's own menu on macOS and phones, and the select's colors on Windows and Linux. In hot dog mode, the open list isn't ketchup and mustard.

**Why it's in question:** Chromium supports `appearance: base-select`, which lets CSS style the open list and its options so they match the system. Safari and Firefox don't support it yet, so the list would look different in each browser.

**To decide:** when Safari and Firefox support `base-select`, try it on NativeSelect in a Revisit comparison story, and check the keyboard, screen readers, and phones still behave as a native select does.

Raised while building NativeSelect (2026-11-12).

## A field for memorable dates

**Today:** a date people know by heart, such as a date of birth, goes in a DatePicker, and the description says typing is fine. Its calendar is there but rarely helps.

**Why it's in question:** GOV.UK, Material, Carbon, and USWDS all say not to use a calendar for these: typing is faster, and paging back decades is slow. GOV.UK and USWDS use three fields (day, month, and year); Carbon and Material use a plain typed date.

**To decide:** when a page first asks for one: a DatePicker with no calendar button (a `calendar={false}` prop, like NumberField's `steppers={false}`), or a separate field with day, month, and year boxes, as GOV.UK and USWDS do.

Raised while building DatePicker (2026-11-13).

## Translating the system's own words

**Today:** the words the components supply themselves are English on every page: Base UI's "Increase" and "Decrease", FieldError's "Error:", ReadOnlyNote's "Read only", DatePicker's "Choose date", "Previous month", "Next month", "Today", and "selected", FileInput's "Choose file", "2 files" (for any count), "Remove file", and "Remove files", Rating's star names ("1 star", "3 stars") and "Clear rating", a tag's "Remove" (its × is named "Remove TypeScript"), and RatingSlider's "No rating", "3.5 stars", and "3.5 of 5" (its numbers aren't formatted for the locale either: "3.5", not "3,5"). What screen readers hear from FileInput's input ("No file chosen", a count) is the browser's, in the browser's language. DatePicker's month and weekday names, and its dates, follow its `locale`, so a day's name can mix languages ("Today, 12 listopada 2026, selected").

**Why it's in question:** a page in another language would want them all in its language, and a screen reader reads mixed languages with one voice.

**To decide:** when a page in another language uses the system: a provider or a prop that passes translated strings to every component, and whether DatePicker's words should then follow its `locale`.

Raised while building DatePicker (2026-11-13).

## Stacking order for popups and sticky page structure

**Today:** DatePicker's calendar, the first popup, has no `z-index`. Portalled to the end of `<body>`, it paints over everything in normal flow and over positioned elements without a `z-index`. There's no stacking token.

**Why it's in question:** a page's sticky header or a dialog with its own `z-index` could cover a popup, and every later popup (Popover, Menu, Select, Tooltip) and page-structure component (AppShell, PageHeader) needs an agreed order.

**To decide:** when AppShell (roadmap Phase 5) or the first dialog is built: a small set of stacking tokens (such as sticky, overlay, popup, toast), and which component uses which.

Raised while building DatePicker (2026-11-13).

## The rows on Tests pages

**Today:** each test on a component's "Tests" page is a native `<details>` element, styled in `src/test-pages/tests.css`, that opens to show the test's code.

**Why it's in question:** Accordion exists now (2026-12-02), and the Tests pages should use it, which would also show it working on a long list. The switch waits for its own pull request, so Accordion's stays about the components.

**To decide:** decided: the next pull request after Accordion's switches each `describe` group's rows to an Accordion, with each row's heading one level below its group's, and deletes this entry and CLAUDE.md's line about it under "Tests pages".

Raised while adding the Tests pages (2026-11-13); switch decided while building Collapsible and Accordion (2026-12-02).

## Dragon users and the browser's file input

**Today:** FileInput is the browser's own `<input type="file">`, with its own words drawn over it; the click still lands on the browser's input. GOV.UK's File upload page says "Users of Dragon, a speech recognition tool, cannot activate their browser's native file inputs" with voice commands, so they have to use several mouse or keyboard commands instead.

**Why it's in question:** GOV.UK's improved File upload hides the input behind its own "Choose file" button, which Dragon can press, though "due to browser security features, this may not work right away". GOV.UK plans to make it the default in its next major release. Carbon also hides the input behind a button.

**To decide:** when GOV.UK makes its improved version the default, or publishes research on it: whether FileInput switches to its own button. The design for that was worked out on 2026-11-16 (in the FileInput proposal): the server's HTML stays the browser's input, and after JavaScript runs a real button takes its place, with a live region for each choice and its own drop handling. It would be a breaking change: focus and keyboard handlers would be typed for a different element, `ref.focus()` would stop working, and `id` would move to the button.

Raised while building FileInput (2026-11-16).

## A drop zone for FileInput

**Today:** FileInput takes a dropped file the way the browser's input does, onto the field itself, with no visible target while dragging. A file dropped on its Remove button goes to the field too.

**Why it's in question:** GOV.UK's improved File upload, USWDS, Carbon, Polaris, and Spectrum offer a larger drop area, and GOV.UK notes its basic version "does not show a visual target area when dragging". Every one of them keeps a button as the way in, as WCAG 2.5.7 asks.

**To decide:** once FileInput is in use, when a page has people dropping files often: a drop zone around the field, with its own design (a prop or a separate component, its words on touch, the drag-over state, forced colors, and hot dog). Consider it together with "Naming each chosen file in FileInput", below.

Raised while building FileInput (2026-11-16).

## Naming each chosen file in FileInput

**Today:** with `multiple`, the field says how many files are chosen ("2 files"), not which. Remove empties them all.

**Why it's in question:** someone choosing several files can't check which ones they chose, or remove just one. USWDS lists names and thumbnails, and Carbon a row per file with its own remove button.

**To decide:** a list of the chosen files under the field, its place next to the error, the size format, a Remove for each file, and what shows before JavaScript runs. Wanted; it may come with the drop zone (see "A drop zone for FileInput").

Raised while building FileInput (2026-11-16).

## Showing a rating nobody can change

**Today:** Rating is a form control for a person's own score. There's no component for showing a score on its own, such as an average of 4.3 from 120 reviews. A read-only Rating shows whole stars and is announced as a radio group, which suits a person's own score in a form they can't change right now, not an average.

**Why it's in question:** an average needs half (or partial) stars, the number in words beside them, and to be announced as one thing ("4.3 out of 5 stars"), not as five radios. Fluent has a separate RatingDisplay for this (`role="img"`), and MUI's read-only Rating becomes one image.

**To decide:** when a page first shows an average: a RatingDisplay component (stars drawn from a number, with its words), or a Meter.

Raised while building Rating (2026-11-17).

## The arrow keys wrap from the last star to the first

**Today:** in a Rating, Right on the last star chooses the first, and Left on the first chooses the last. That's Base UI's RadioGroup, and the ARIA Authoring Practices' radio pattern (its rating example wraps too). Base UI has no option to stop it, and CLAUDE.md says never to hand-roll a component's keyboard handling.

**Why it's in question:** on a scale, pressing Right at 5 stars and landing on 1 is a surprise; a slider stops at its ends.

**To decide:** whether it bothers people in practice. If it does, whether Base UI adds a way to stop wrapping, or whether a rating should stop at its ends some other way.

Raised while building Rating (2026-11-17).

## Arrow keys in right-to-left pages

**Today:** RadioGroup, SegmentedControl, Rating, and Tabs take their arrow-key direction from Base UI's `DirectionProvider`, not from the `dir` attribute. Under `dir="rtl"` alone, Right still moves to the next option (or tab) in the DOM, which is drawn to its left.

**Why it's in question:** in a right-to-left page, Right should move to the option on the right. The components copy `dir` to popups (`usePortalScope`), but nothing sets Base UI's direction.

**To decide:** when a page in a right-to-left language uses the system: wrap the app in Base UI's `DirectionProvider`, and say so in the docs, or have the components read `dir` themselves.

RatingSlider is locked left to right instead (`dir="ltr"` on its stars, and its own left-to-right `DirectionProvider`): Base UI measures a slider press from the side its direction says, so under `dir="rtl"` alone a click on the first star would submit the last. Its stars fill from the left in every language, and Right always adds. Whether a right-to-left page wants stars filling from the right is part of the same decision.

Raised while building Rating (2026-11-17).

## A swipe that starts on a RatingSlider doesn't scroll the page

**Today:** RatingSlider's stars take every touch (`touch-action: none`), so a swipe that starts on them drags the rating and doesn't scroll the page, while it can be changed (read-only and disabled sliders let the page scroll). Base UI sets the value as soon as a touch starts, so letting vertical swipes scroll (`pan-y`) would still set a rating on every scroll that began on the stars.

**Why it's in question:** on a phone, the stars are 264px of a 320px screen that a thumb can't scroll from.

**To decide:** once it's used on a real page on a phone: whether that strip is a problem, and if so whether Base UI can wait for a horizontal move before setting the value.

Raised while building RatingSlider (2026-11-17).

## A RatingSlider's id and read-only state arrive with JavaScript

**Today:** Base UI's slider passes only a few props to its `<input type="range">`, and gives it an id of its own. So RatingSlider puts the page's `id` and `aria-readonly` on the input itself once it's on the page (a layout effect). Server-rendered HTML has neither until JavaScript runs: a link to `#id` (such as an ErrorSummary's) doesn't reach the field, and a read-only slider isn't announced as read-only. Before JavaScript runs, a slider can't be dragged either, so only the link and the announcement are affected. Tests check both the server HTML and hydration.

**Why it's in question:** an Astro page that renders RatingSlider without an island never gets them.

**To decide:** when a page renders it without JavaScript, or when Base UI lets a slider's input take an id and `aria-readonly`: pass them through then.

Raised while building RatingSlider (2026-11-17).

## Rating stars that follow a rebrand

**Today:** a rating's `color="brand"` uses `rating-brand`, a token set from Sherbet's tangerines (darkened in light mode to meet 3:1) and ketchup in hot dog. It doesn't read `--brand`, so a site that loads a brand file changing `brand` has to redefine `rating-brand` too (`docs/brand/building.md` says so).

**Why it's in question:** it's one more token to remember when rebranding, and a brand file that forgets it gets tangerine stars on another brand's page.

**To decide:** when the first site rebrands: whether `rating-brand` should be worked out from `--brand` (CSS relative colors, darkened until it meets 3:1), or stay a token the brand file sets.

Raised while adding the color prop to Rating and RatingSlider (2026-11-18).

## Two rating components

**Today:** the system ships both Rating (whole stars, a radio group with a Clear button) and RatingSlider (half or quarter stars, a slider). They ask the same question, and `docs/brand/ratings.md` says to use Rating unless part stars matter. RatingSlider was built beside Rating to compare them, and both were kept (2026-12-01).

**Why it's in question:** two components for one question is more to learn, choose between, and maintain. One may turn out unused, or clearly harder to use than the other.

**To decide:** once real pages use them, starting with the job tracker: if one goes unused, or one is clearly easier to use (with a mouse, on touch, with a keyboard, and with a screen reader), remove the other.

Decided for now on 2026-12-01.

## ErrorSummary with React's form actions

**Today:** the page calls the summary's `focus()` in the same handler that sets its new errors, and React renders the two together, so focus goes to the new errors. React's form actions (`<form action>`, `useActionState`) set state inside a transition, which renders after `focus()`'s own update, so focus would use the errors from the submit before. `forms.md` says not to set the errors inside `startTransition`.

**Why it's in question:** a page built on form actions can't follow that. An effect keyed to the action's result (`useEffect(() => summary.current?.focus(), [state])`) should work, but nothing tests it yet.

**To decide:** when a page uses form actions with ErrorSummary: test the effect pattern in a story, and document it in `forms.md`, or have `focus()` wait for the next change to `items` instead.

Raised while reviewing ErrorSummary (2026-12-01).

## Stories that move when you open them

**Today:** a story's `play` function runs as soon as the story opens in Storybook. 54 visible stories click, type, or press keys when opened (DatePicker's open their calendar, RatingSlider's fill their stars), and 22 more flash touch sizes for a moment while they measure. `docs/stories-with-play.md` lists them all, by component. CLAUDE.md's Testing section has a way to split one: the story you open shows the component at rest, and a hidden `<Story>Test` twin (`tags: ["!dev", "!autodocs"]`) holds the play function, still run by `pnpm test` and `pnpm look`. Only ErrorSummary's InAForm, LinksToEveryField, and HandOff are split so far.

**Why it's in question:** seeing a story move on its own is distracting when you only want to look at the component. But some play functions show a behavior worth watching, such as a keyboard sequence, and splitting every one doubles the number of stories.

**To decide:** go through `docs/stories-with-play.md` and pick, story by story, which to split. Then split them, and delete this entry and that page.

Raised while building ErrorSummary (2026-12-01).


## Whole-card links

**Today:** a card is a container. Its title can hold an ordinary link, with a touch-sized hit area and its own focus ring around the title's words, but the card itself isn't a link, and it has no hover look. (`shadow-md`'s token note still says "Cards on hover", as `layout.md` does; Card doesn't use it yet.)

**Why it's in question:** `platforms.md` says cards that link somewhere are tappable as a whole, and most systems offer a clickable card. But we want to see how links are used on real cards first. A design is worked out: the title's link stretched over the whole card with `::after`, as Primer and Inclusive Components do, so a click anywhere follows it and the link's name stays the title. A linked card then holds nothing else to press (every major system says so), its text can't be selected, and it gets `shadow-md` and a `border-strong` edge on hover. Its focus ring goes either around the whole card, which needs an allowlist in `scripts/check-rules.mjs` so the title link's own ring can be removed, or around the title's words, with no rule change.

**To decide:** once real pages use cards, starting with the job tracker: if people expect to tap a whole card, build the stretched link and pick where its ring goes; otherwise keep cards as containers.

Decided for now on 2026-12-01.

## Links in a card's content and footer

**Today:** links in a card's content and footer keep the page's own `link` style (the brand color, underlined), since they're the page's content passed in. Only the card's own words, its title and description, have `ink` links, like a form control's label. `contrast.json` already checks `link` on `surface`.

**Why it's in question:** a brand-colored link may look out of place on an otherwise neutral card, and the rule for links inside components now has an exception.

**To decide:** once real cards hold links in their content (the job tracker first), look at them in all three themes, then keep the page's style or make every link in a card `ink`.

Decided for now on 2026-12-02.

## Heading levels and sizes across components

**Today:** ErrorSummary's heading is an `h2` at `heading-sm`, Card's title an `h3` at `heading-md`, and an Accordion's section titles `h3`s at body size, weight 600. Each has a `headingLevel` prop that changes the element but never the size.

**Why it's in question:** each default was picked for one component at a time. Side by side on a real page, the levels and sizes may not fit each other or the components they're in.

**To decide:** look at every component's heading together on a real page, and check each default level and size fits the component and the others.

Raised while building Card (2026-12-01).

## Named types the props don't use

**Today:** three components declare a type for a prop's values, but their props types spell the values out instead. The props are unions, and each branch allows only some of the values:
- `ButtonTone` (`"neutral" | "danger"`, in `Button/shared.tsx`) is exported from its file but not from the package, and no code uses it. Button's `tone` is typed by `Toned` in `Button.tsx`: `"danger"` only on a secondary or ghost button.
- `SeparatorOrientation` (`"horizontal" | "vertical"`) is exported from the package. `SeparatorProps` spells out each orientation, since only a horizontal separator takes a `label`.
- `SkeletonShape` (`"text" | "box" | "circle"`) is exported from the package. `SkeletonItemProps` spells out each shape, since only `text` takes `lines`.

**Why it's in question:** nothing ties each named type to its props, so adding a value to the props without adding it to the type (or the other way round) would still compile, and the two would disagree. `ButtonTone` is never used at all. The Types section of each component's How it works page says this as it stands.

**To decide:** for each one, remove it; or keep it for apps to type their own values with, and write it from the props so it can't drift (for example, `NonNullable<SeparatorProps["orientation"]>`). `ButtonTone` would then also be exported from the package, like `ButtonVariant`, `ButtonSize`, and `ButtonShape`.

Raised while adding Types sections to the How it works pages (2026-12-02).

## Reading the How it works pages through

**Today:** every component's How it works page has "Using it in React", "Types", and "Functions" sections, written on 2026-12-02. Card's and DatePicker's were written first and reviewed; the other 21 were written in parallel by agents working from those two models. Each was told to check every claim against the code and to leave out what it couldn't confirm, and the tests check that no type or function is missing. Only a few pages have been spot-checked by eye.

**Why it's in question:** the tests check that every type and function is there, not that what the page says about it is right, or that it reads well. A wrong explanation would look as trustworthy as a right one.

**To decide:** read each component's new sections against its code. Fix what's wrong or unclear, and note anything that should become a rule in `CLAUDE.md`. Delete this entry once every page has been read.

Raised while adding Types and Functions sections to the How it works pages (2026-12-02).

## Focus after removing a tag

**Today:** TagList moves focus itself after the page removes a tag: to the next tag's ×, else the previous one's, else `emptyFocusRef` (the page's add field), else the empty list. It does this only when focus was lost with the removed button, on `<body>` or on the list. A page that confirms in a dialog removes the tag after the dialog has closed (`onOpenChangeComplete(false)`), when focus is back on the ×.

**Why it's in question:**
- Both choices were made for now, to see how they work: the list moving focus, rather than each page doing it as Polaris and Atlassian leave it, and `emptyFocusRef`, rather than always the empty list.
- Removing a tag while a dialog is still open, or from a TagList inside a popup, isn't checked: Base UI's popups move focus themselves when it falls to `<body>`, which may race the list's own move. Dialog, AlertDialog, and Popover aren't built yet.
- Inside a shadow root, `document.activeElement` is the shadow host, never `<body>`, so the list never moves focus there.

**To decide:**
- Use in the job tracker: if a page fights the list's focus move, or never passes `emptyFocusRef`, reconsider.
- When Dialog, AlertDialog, and Popover are built (the roadmap's Phase 4), their stories remove a tag from inside them and after a confirmation.
- Only if something renders a TagList in a shadow root: read the focused element through the list's own root (`getRootNode().activeElement`).

Raised while building Tag (2026-12-02).

## Where a tag's ref and props land

**Today:** a `Tag`'s `ref`, `className`, and every other prop go to its `<li>`, as the approved design says. The × button gets only its own name and click handler.

**Why it's in question:** the component review pointed out that other components put `ref` and extra props on the control (Chip puts its `ref` on the checkbox, and its `className` on the wrapper). On the `<li>`, a page can't focus a tag's × itself, for example to bring focus back after its own dialog, and an `aria-describedby` there lands on an item with no role or name, which screen readers mostly ignore. TagList already moves focus after a removal, and Base UI's dialogs return focus to the button that opened them, so neither has come up yet.

**To decide:** when a page needs to focus a tag's × or describe it: move `ref` and the other props to the `<button>`, keep `className` on the `<li>`, and update the JSDoc, the tests, and the How it works page. Collapsible and AccordionItem already work that way (2026-12-02): their `ref` and other props go to their button, and `className` alone to their wrapper, as Chip's do.

Raised by the component review of Tag (2026-12-02).

## A tag list that's always focusable

**Today:** a TagList's `<ul>` always has `tabindex="-1"`, so it can take focus when its last tag goes. A mouse click on a gap between tags, or on a tag's words, focuses the list too, so someone typing in the add field who clicks a tag's words moves focus off the field. `tags.md` says pressing the words does nothing.

**Why it's in question:** the component review suggested adding `tabindex="-1"` only when the list is about to focus itself (when it's empty, with no `emptyFocusRef`), so a click on the words leaves focus where it was. The list's "keep its place" behavior would then need another way to tell a click inside the list from one elsewhere.

**To decide:** watch for it in the job tracker. If a click on a tag's words taking focus from the add field gets in the way, set `tabindex` only when the list needs it.

Raised by the component review of Tag (2026-12-02).

## Announcing a removed tag

**Today:** removing a tag announces nothing of its own. Focus moves to the next tag's ×, so a screen reader says "Remove React, button", but not that "TypeScript" was removed. No live region.

**Why it's in question:** someone using a screen reader learns the tag went only by noticing that focus moved to a different one. Every system compared in `industry.md` does the same, and only React Aria uses a live region, for additions; a second announcement can also talk over the focus move.

**To decide:** with a screen reader in the job tracker: if removals aren't clear, announce "Removed TypeScript" in a polite live region (put on the page empty, as Spinner does), and check it doesn't cut off the focus move.

Raised by the component review of Tag (2026-12-02).

## A tag being removed

**Today:** a Tag has no disabled or pending state. While a removal waits for a save, the tag stays, and pressing its × again calls `onRemove` again; `tags.md` tells pages to ignore a press for a tag that's already being removed.

**Why it's in question:** every page that saves removals has to remember to ignore repeats, and nothing on screen shows the tag is on its way out.

**To decide:** when a page saves removals one by one: a `pending` state that ignores presses and dims the tag (with a way for screen readers to know), or leave it to the page.

Raised by the component review of Tag (2026-12-02).

## Closed content stays in the page

**Today:** a Collapsible's or Accordion's closed content stays in the page, hidden with `hidden="until-found"` (Base UI's `hiddenUntilFound`), with no prop to change it. Find-in-page searches it and opens the section it's in, and its words are in the server HTML.

**Why it's in question:** closed content still renders. A page with many heavy panels (charts, long tables) pays for content nobody has opened. The opposite of Base UI's `keepMounted`, a way to remove closed content from the page, may be wanted later.

**To decide:** when a page has panels heavy enough to slow it: a prop that removes closed content, weighed against losing find-in-page and the server HTML for it.

Raised while building Collapsible and Accordion (2026-12-02).

## A panel's height animates

**Today:** a Collapsible's or Accordion's panel opens and closes by animating its `height` from Base UI's measured height (`src/internal/disclosure.css`), the one exception to "never animate height" (CLAUDE.md and `docs/brand/motion.md`). Opening takes `--duration-base`; closing is faster. Under reduced motion it still moves, over 120ms.

**Why it's in question:** chosen for now. Animating height redraws the page below the panel on every frame, and the motion rules otherwise allow only `transform` and `opacity`. A fade-and-slide was designed and measured instead: the panel's content fades in and slides down from `--motion-distance` (a transition on the panel itself, keyed on Base UI's `data-starting-style`), the space opens at once, and closing is instant.

**To decide:** after using it in the job tracker: keep the height animation, or switch to the fade-and-slide, with a comparison story in Storybook's Revisit section if it's in doubt.

Raised while building Collapsible and Accordion (2026-12-02).

## The chevron's look and place

**Today:** a Collapsible's or Accordion's button starts with a chevron that points to the inline end while closed and turns to point down while open (Fluent's and React Spectrum's choice), drawn by `src/internal/DisclosureIcon.tsx`.

**Why it's in question:** chosen for now. Carbon and shadcn/ui put a chevron at the end that turns from down to up, and USWDS uses a plus that becomes a minus.

**To decide:** after seeing it in the job tracker; a comparison story in Storybook's Revisit section (the start chevron, an end chevron, and a plus) if it's in doubt.

Raised while building Collapsible and Accordion (2026-12-02).

## Tabs switch on the arrow keys

**Today:** focusing a tab with the arrow keys shows its panel at once (Base UI's `activateOnFocus`), with no prop to change it. The ARIA Authoring Practices recommend this when panels show without delay, as Tabs' panels do: they're already in the page.

**Why it's in question:** a page whose panel loads its content when its tab is chosen (a slow request) would make arrowing past that tab slow, and start loads nobody asked for. Manual activation, where the arrows only move focus and Enter or Space shows the panel, avoids that.

**To decide:** when a page has a panel that's slow to show: an `activation` prop on `TabList` (`"automatic"` or `"manual"`), or switching every Tabs to manual.

Raised while building Tabs (2026-12-03).

## Tabs keep hidden panels in the page

**Today:** every Tabs panel renders, and the hidden ones stay in the page with `hidden` and `inert` (Base UI's `keepMounted`), with no prop to change it. What's typed in a hidden panel's fields is kept, switching is instant, and every panel's words are in the server HTML.

**Why it's in question:** hidden panels still render. A Tabs with heavy panels (charts, long tables) pays for content nobody has opened. Removing hidden panels from the page is lighter, but loses what's typed in them.

**To decide:** when a page's panels are measurably slow to render: a prop that removes hidden panels' contents, like the one Collapsible's and Accordion's "Closed content stays in the page" entry weighs.

Raised while building Tabs (2026-12-03).

## Tabs scroll instead of wrapping

**Today:** tabs that don't fit stay on one line and scroll sideways inside their row, with no scrollbar, and the row fades out at whichever edge has more (a mask moved by a scroll-driven animation). The selected tab starts in view, and the arrow keys, or a click, scroll a tab clear of the fade. Changed from wrapping onto another row (2026-12-09), because a wrapped row was hard to read as tabs.

**Why it's in question:**
- Primer says a row that scrolls sideways at 320px fails WCAG 1.4.10 Reflow. The page itself never scrolls sideways, only the row inside it.
- Tabs off the edge are easy to miss, and a mouse wheel scrolls up and down, not sideways: a mouse reaches them by clicking a faded tab, or with Shift and the wheel.
- Browsers without scroll-driven animations show no fade, only tabs cut off at the edge.
- A label wider than the row can't be seen whole: its start stays under the fade.
- Base UI scrolls the selected tab into view as the row mounts. If the page's font arrives after that and widens the tabs, the selected tab can end up a few pixels into the fade until it's scrolled again.

**To decide:** after people use it: whether to add arrow buttons at the ends (Carbon, Material), an overflow menu (Fluent, React Spectrum), or go back to wrapping. The comparison story that settled the fade was deleted with this decision; rebuild one from the "Scrolling" story if needed.
