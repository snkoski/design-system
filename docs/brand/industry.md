# Industry standards

How nine widely used design systems and WCAG 2.2 handle each topic, and what Sherbet chose. Numbers were read from each system's official documentation in October 2026. A dash means the system doesn't publish a number.

Systems compared: **Apple** Human Interface Guidelines, Google **Material** 3, GitHub **Primer**, **Atlassian**, IBM **Carbon**, Microsoft **Fluent** 2, Shopify **Polaris**, the **GOV.UK** Design System, and the U.S. Web Design System (**USWDS**).

## Target size

| Source | Touch | Mouse or pointer | Notes |
| --- | --- | --- | --- |
| WCAG 2.2 | 44px (AAA) | 24px (AA) | Smaller targets pass AA if a 24px circle around each doesn't overlap a neighbor |
| Apple | 44pt (iOS), 60pt (visionOS) | 28pt (macOS) | Minimums: 28pt iOS, 20pt macOS |
| Material | 48dp | 44dp | 8dp between targets |
| Fluent | 44px web, 44pt iOS, 48dp Android | — | |
| Polaris | 44px | — | |
| Primer | 44px recommended on mobile | 24px minimum | Warns against switching sizes on the *primary* pointer |
| **Sherbet** | **44px** | **24px** | Switches with `any-pointer: coarse`; 8px between separate targets, and targets that are each at least 24px (44px on touch) can touch, like choice rows and a rating's stars |

## Control heights

| Source | Sizes | Default |
| --- | --- | --- |
| Primer | 24, 28, 32, 40, 48px | 32px |
| Carbon | 24, 32, 40, 48px (plus 64, 80px) | 40px inputs, 48px buttons common |
| Apple visionOS | 28, 32, 44, 52, 64pt | 44pt |
| Material | 56dp text fields | — |
| **Sherbet** | **32, 40, 48px (40 → 44 and 48 → 52 on touch)** | **40px** |

## Spacing and grid

| Source | Base | Notes |
| --- | --- | --- |
| Fluent, Polaris, Primer | 4px | Primer and Fluent add 2px and 6px steps |
| Material, Carbon, Atlassian | 8px | With 2px and 4px half-steps |
| GOV.UK | 5px | Spacing grows on screens wider than 640px |
| **Sherbet** | **4px (rem)** | Matches Tailwind; page spacing grows with width, component spacing doesn't |

## Typography

| Source | Body | Smallest | Line length |
| --- | --- | --- | --- |
| Apple | 17pt iOS, 13pt macOS | 11pt iOS, 10pt macOS | — |
| Material | 16sp (body large) | 11sp | 40–60 characters |
| Primer | 14–16px | 12px | about 80 characters |
| Atlassian | 14px in components, 16px long-form | 12px | — |
| Carbon | 14–16px | 12px | — |
| GOV.UK | 19px on every screen | 16px | at most 75 characters |
| USWDS | at least 16px | — | 45–90, target 66 |
| **Sherbet** | **16px (`body`), 14px in dense UI** | **12px, labels only** | **`measure`, about 65–75** |

Every system keeps body text the same size on phones and desktops. Headings are what change: GOV.UK shrinks them below 640px, and Sherbet's fluid headings do the same smoothly.

## Contrast and focus

| Source | Text | UI and icons | Focus indicator |
| --- | --- | --- | --- |
| WCAG 2.2 AA | 4.5:1 (3:1 large) | 3:1 | Visible; not hidden by sticky content |
| Primer | 4.5:1; 7:1 in high-contrast themes | 3:1 | 2px outline |
| Atlassian | 4.5:1 | 3:1 | 2px border |
| Carbon | 4.5:1 | 3:1, focus 3:1 | 2px border on inputs |
| USWDS | 4.5:1 | 3:1 | 4px solid outline |
| GOV.UK | 4.5:1 | 3:1 | Yellow background with a thick black underline |
| **Sherbet** | **4.5:1 in all three themes** | **3:1** | **2px outline, 2px offset, never a shadow alone** |

Primer ships nine themes, including high-contrast and colorblind variants. Carbon ships four. Sherbet has three, with high contrast as a future addition.

## Component color

| Source | Primary button and checked controls |
| --- | --- |
| Apple | The app's accent (tint) color, blue by default |
| Material 3 | The brand's primary color, or one drawn from the wallpaper (dynamic color) |
| Primer | Green primary button; blue checked controls |
| Atlassian, Carbon | The brand blue |
| GOV.UK | Green primary button; black checkbox ticks and radio dots |
| Polaris | Near black, since its 2023 redesign |
| shadcn/ui | Near black in its default theme |
| **Sherbet** | **Near black (near white in dark mode). Brand colors live in the layout, so the components suit any brand** |

## Motion

| Source | Durations | Reduced motion |
| --- | --- | --- |
| Atlassian | 50–600ms; exits 50–100ms shorter | Motion off and instant |
| Carbon | 70–700ms; productive and expressive curves | Provide alternatives |
| Polaris | 50–500ms | Respect `prefers-reduced-motion` |
| Material | 50–1000ms, mostly 200–500ms; now spring-based | — |
| Apple | Springs, no published durations | Replace slides with fades |
| WCAG | Anything that moves for more than 5 seconds can be paused | Interaction animations can be turned off (AAA) |
| **Sherbet** | **120, 200, and 320ms; exits faster** | **Slides become fades; no bounce** |

## Breakpoints

| Source | Breakpoints |
| --- | --- |
| Material | 600, 840, 1200, 1600dp |
| Primer | 544, 768, 1012, 1280, 1400px |
| Atlassian | 480, 768, 1024, 1440, 1768px |
| Carbon | 672, 1056, 1312, 1584px |
| Fluent | 480, 640, 1024, 1366, 1920px |
| Polaris | 490, 768, 1040, 1440px |
| USWDS | 480, 640, 1024px (plus optional steps) |
| GOV.UK | 640px for type and spacing |
| **Sherbet** | **640, 768, 1024, 1280, 1536px (in em)** |

## Density

| Source | Approach |
| --- | --- |
| Material | Opt-in density steps; never denser by default; never denser for menus or dialogs |
| Primer | Condensed, normal, and spacious spacing per component |
| Atlassian | Compact buttons for tables |
| Polaris | Don't mix densities on one page |
| **Sherbet** | **Comfortable by default; `data-density="compact"` for desktop tables and toolbars** |

## Writing

| Rule | Who does it | Sherbet |
| --- | --- | --- |
| Sentence case for UI text | Primer, Atlassian, Carbon, Polaris, GOV.UK, Fluent (web) | Yes |
| Oxford comma | Atlassian, Polaris | Yes |
| Buttons start with a verb, no punctuation | Primer, Atlassian, Polaris, Fluent, GOV.UK | Yes |
| At most one exclamation mark per page | Atlassian, Polaris, Carbon | Yes |
| Errors say what went wrong and how to fix it | Primer, Atlassian, Polaris, GOV.UK | Yes |
| No "invalid," "oops," "please," or "sorry" in errors | GOV.UK, Polaris | Yes |
| No humor in errors | Primer, Atlassian | Yes |

## Buttons

| System | Emphasis levels, highest first | Danger |
| --- | --- | --- |
| Uber Base | Primary, secondary, tertiary, and outline | On primary, secondary, and tertiary |
| Carbon | Primary, secondary, tertiary, and ghost | On primary, tertiary, and ghost |
| Primer | Primary, default, and invisible | Its own variant |
| Atlassian | Primary, default, and subtle | Its own `danger` and `warning` styles |
| **Sherbet** | **Primary, secondary, and ghost** | **A tone on secondary and ghost: red words and edge, no fill** |

Every system limits primary buttons: Carbon to one per page (dialogs and side panels aside), Primer to one per group and rarely more than one per page. Sherbet allows one per view.

Some systems offer more than one button shape. Material 3's expressive update has round and square buttons, Uber's Base has a `shape` prop (pill, round, square, and others), and SwiftUI buttons take a capsule or rounded-rectangle border. Carbon and GOV.UK use square corners only. Sherbet has a rectangle with small rounded corners by default, and a pill.

When a label doesn't fit, most systems let it wrap onto more lines: Carbon (which says not to truncate), Fluent, Polaris, GOV.UK, USWDS, Spectrum, and Base Web. Atlassian, and Material's web component, cut it off with an ellipsis. Primer keeps it on one line and relies on short labels. WCAG only allows a cut-off label when something else shows the full text. Sherbet wraps.

## Loading

| System | Name | What screen readers hear | Sizes | Delay before it shows |
| --- | --- | --- | --- | --- |
| Primer | Spinner | `srText`, "Loading" by default and hidden. No live region: the page adds one | Small, medium, and large | `delay`: off, 300ms, 1000ms, or any number |
| Atlassian | Spinner | `label`, which its guidance says to always set | Five, from extra small to extra large, or a number | `delay` in ms, default 0. It fades in, so it's never seen in under about 150ms |
| Fluent 2 | Spinner | A visible `label`, linked with `aria-labelledby`; `role="progressbar"` | Eight, 16 to 44px; 32px by default | `delay` in ms, default 0 |
| Polaris | Spinner (React, now archived) and `s-spinner` | `accessibilityLabel`, no default; `role="status"` | Two or three | None. Its guidance: only show one when loading takes over 500ms |
| Carbon | Loading, and InlineLoading for small actions | "loading" by default, hidden; InlineLoading has visible words ("Saving…"). Both use an assertive live region | Large and small | None |
| Material 3 | Circular progress indicator, and a newer loading indicator | An `aria-label` the page sets | 48px on the web | Not documented |
| Apple | Activity indicator | Not documented in the guidelines | Not documented | Not documented. Prefers a determinate indicator when possible |
| shadcn/ui | Spinner | `role="status"` and `aria-label="Loading"` on the icon, not visible | One, resized with classes | None |
| GOV.UK, USWDS | None | | | |
| **Sherbet** | **Spinner** | **A required label, visible by default (`hideLabel` hides it), announced once through a polite status region** | **16, 20, and 24px** | **`delay` in ms, default 0, then a fade. Done in CSS, so it works before JavaScript runs** |

Most systems hide the words and say "Loading" by default. Sherbet makes the label required and visible, because `voice.md` asks for loading text that says what's loading, and Fluent and Carbon's inline loader show it too. Carbon, Atlassian, and Polaris all say to show only one at a time; so does Sherbet's guidance. Every system with guidance agrees that a spinner is for short waits of unknown length: Primer shows nothing under one second and a determinate indicator over three, and Apple, Material, and Fluent prefer a progress bar whenever progress can be measured.

## Skeletons

| System | Parts | Text lines | Animation | Screen readers |
| --- | --- | --- | --- | --- |
| Apple | No component; SwiftUI's `.redacted(reason: .placeholder)` masks the real view | From the real text | None | Not documented |
| Material 3 | None | — | — | — |
| Primer | SkeletonBox, SkeletonText, SkeletonAvatar | `lines`; the last is 65%; sizes follow the type styles | A shimmer, static with reduced motion | The shapes say nothing; "a single loading announcement for a collection of skeleton loaders"; a `delay` |
| Atlassian | One Skeleton (width, height, radius) | — | An optional shimmer | Not documented |
| Carbon | SkeletonText, SkeletonPlaceholder, and a skeleton for most components | `lineCount`, widths vary | A 3s sweep, none with reduced motion | The shapes say nothing |
| Fluent 2 | Skeleton (the area) and SkeletonItem (rectangle, square, circle) | Built from rectangles | A 3s wave or a 1s pulse, static with reduced motion | The area is `role="progressbar"` with `aria-busy` |
| Polaris | SkeletonBodyText, DisplayText, Thumbnail, Tabs, and a whole SkeletonPage | `lines`; the last is 80% | None | SkeletonPage is a status, "Page loading" |
| GOV.UK, USWDS | None | — | — | — |
| **Sherbet** | **Skeleton (the area) and SkeletonItem (text, box, circle)** | **`lines`; the last is 60%; height from the text style it's in** | **A 1.4s pulse, slower with reduced motion** | **Shapes hidden; the area's required label announced once, the way Spinner is** |

Most systems hide the shapes from screen readers, and few say how to announce the wait: Primer asks for one announcement per group of skeletons, and Fluent relies on `aria-busy`, which only JAWS supports. Sherbet makes the label required and announces it the way Spinner does, so a skeleton can't be silent. Primer, Carbon, and Fluent stop the animation under reduced motion; Sherbet slows it instead, as it does for Spinner, because a frozen loading indicator looks broken. Adrian Roselli argues for 3:1 contrast on the shapes; Sherbet's are faint, like Polaris's and Material's in MUI, since the words carry the message.

## Separators

| System | Name | Options | What screen readers hear | Space around it |
| --- | --- | --- | --- | --- |
| Apple | Divider (SwiftUI) | None; it turns vertical inside a row | Not documented | None |
| Material 3 | Divider | Inset at the start, the end, or both | Nothing by default; add `role="separator"` when it means something | Not documented |
| Fluent 2 | Divider | Vertical, four strengths, inset, and words in the middle | "Separator"; its guidance says to hide a purely visual one | None: "Margins aren't built into the component" |
| Polaris | Divider | Color (base or strong) and direction | `<hr>`, so "separator" | None |
| GOV.UK | Section break | Sizes m, l, and xl, which are its margin; the line is optional | `<hr>`, even when the line is hidden | The margin is the component |
| Primer, Atlassian, Carbon | None | Lines only inside menus and lists | Primer's is hidden; Carbon's is a separator | — |
| USWDS | None | Border utilities | — | — |
| **Sherbet** | **Separator** | **Horizontal or vertical; a plain-text label in the middle of a horizontal one** | **Always "separator"; the label's words are hidden** | **None: the layout's `gap` or margin** |

Systems split on whether screen readers should hear a separator. Polaris, GOV.UK, and Fluent announce it; Material and Primer hide it. Sherbet announces it: it's one word, and it's the only sign of a break when nothing else marks one. ARIA makes a separator's children presentational, so words placed inside one usually aren't read, and Sherbet hides them on purpose. Polaris and Fluent both warn against overusing lines: space and headings group content first.

## Badges

| System | Status label | Its "badge" | Tones | Sizes | Icon |
| --- | --- | --- | --- | --- | --- |
| Apple | None | The notification count on an app icon | System red | — | — |
| Material 3 | None (chips are interactive) | A count or dot on navigation and icons | Any color | Small (dot) and large | — |
| Primer | Label and StateLabel | — (CounterLabel for counts) | 10 variants; says not to rely on the color | Small and large | StateLabel has one |
| Atlassian | Lozenge | A count | Status colors, subtle or bold, plus accent colors for labels with no meaning | Small and medium | Optional |
| Carbon | Tag | — | 12 colors | Small, medium, and large | Optional |
| Fluent 2 | Badge | Also CounterBadge for counts | 8 colors × 4 looks | 6 | Optional |
| Polaris | Badge | — | 9 tones, with stronger versions | Small, medium, and large | Optional |
| GOV.UK | Tag | — | 9 colors | One | No |
| USWDS | Tag | — | One | Default and big | No |
| **Sherbet** | **Badge** | **—** | **Neutral (default), success, warning, and danger: a soft fill with the words in the tone's color** | **`sm` and `md`** | **Optional, before the words** |

Systems split on the word "badge": Apple, Material, Atlassian, and Fluent's CounterBadge use it for a count, and Polaris, Fluent, and shadcn for a status label, which GOV.UK, USWDS, and Carbon call a tag and Atlassian a lozenge. Sherbet's Badge is the status label; a count pinned to an icon would be a separate component. Every system with guidance says the color can't carry the meaning alone, and GOV.UK and Atlassian say a status label must never be a link or button; Sherbet's can't be. Most systems offer many colors. Sherbet keeps badges gray unless a status means something, as `color.md` asks, and has no color prop yet (`docs/revisit.md`). Atlassian and Carbon cut long text off with an ellipsis; Sherbet wraps it instead, so it stays readable, as Button's label does.

## Meters and progress bars

| System | A meter (an amount) | A progress bar (a task) | Thickness | Colors | Screen readers |
| --- | --- | --- | --- | --- | --- |
| Apple | Gauges, and level indicators on macOS | Progress indicators: a bar or a circle, determinate or not | Not documented | Gauges may change color at thresholds | Not documented in the guidelines |
| Material 3 | None | Linear and circular, determinate or not | 4dp, or 8dp thick | One | An `aria-label` the page sets |
| Primer | The same ProgressBar, called "a simple chart" | ProgressBar, also segmented; not indeterminate | Small, medium, and large | Success by default | `aria-label` such as "4 of 12 tasks completed" |
| Atlassian | None | Progress bar, determinate or not | One | Default, success, and inverse | `ariaLabel`, shown as text too |
| Carbon | Only a chart (Meter chart) | Progress bar, with a label and helper text | 8px or 4px | Success and error, each with an icon | Helper text in a polite live region |
| Fluent 2 | A "static" progress bar | ProgressBar, determinate or not | Medium and large | Not confirmed | Not documented on the usage page |
| Polaris | None | ProgressBar | Small, medium, and large | Highlight, primary, success, and critical | `accessibilityLabel` |
| Spectrum | Meter, with its own guidance | ProgressBar | Small to extra large | Meter: informative, positive, notice, and negative | A label is required |
| GOV.UK, USWDS | None | None | — | — | — |
| **Sherbet** | **Meter** | **Progress** | **`sm` 4px and `md` 8px** | **Meter: neutral, success, warning, and danger, always with words** | **The label is the name and the words are the value (`aria-valuetext`), in the first HTML** |

Most systems stretch one progress bar to cover both jobs; only Spectrum and Apple give a measurement its own component. ARIA keeps them apart ("Authors SHOULD NOT use the meter role to indicate progress"), and Sherbet follows it with two components built on Base UI's Meter and Progress, which share one look. Screen readers are uneven with the meter role: some read it as a progress bar, and some read only its name. That's one more reason Sherbet's meters always show their amount in words, and set the same words as the value screen readers hear. Writing the amount as "12 of 20" rather than a percent comes up in Primer, Atlassian, Spectrum, and Polaris. Thickness settles on 4px and 8px (Carbon, Material), and Sherbet offers both.

## Forms

| Rule | GOV.UK | Primer | Atlassian | Carbon | Polaris | USWDS | Sherbet |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mark required or optional | Optional | Required | Required (asterisk) | The minority | Optional | Required (asterisk) | **Optional, no asterisks** |
| When to validate | On submit | On submit | As you type | On leaving a field | On leaving a field | — | **On submit, then as you type** |
| Error summary | Always | 3+ errors | — | — | Long or complex forms (a banner) | — | **2+ errors** |
| Where an inline error goes | Above the field | Below the field | Below the field | Below the field | Below the field | Above the field | **Above the field** |
| Disable submit button | No | No | No | Short forms only | — | — | **No** |
| Placeholder as label | No | No | — | — | No essential info | — | **No** |

## Error summaries

| System | Component | Shown when | Heading | Focus on submit | A link's click | A group's link goes to | Changes as errors are fixed | Look |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GOV.UK | Error summary | Every failed submit, even with one error | "There is a problem", `h2` | Yes: its script focuses the summary; `role="alert"` on an inner element, apart from the focused one; `disableAutoFocus` turns it off | Its script scrolls the label or legend to the top, then focuses the input | The first radio or checkbox; the scroll goes to the legend | Not stated (the page reloads) | A 5px red edge, bold red links |
| Primer | No component: a critical Banner, in the Forms pattern | Optional at 3+ errors; otherwise focus the first invalid field | The Banner's `h2` (h2–h6) | Yes; "Live regions should not be used for form validation" | Focuses the field | Not stated | Not stated | A red edge, a light red fill, a stop icon |
| Fluent 2 | MessageBar (error), at the top of the form | On submit | Not stated | Yes; error bars are assertive live regions | Doesn't list each field | — | Not stated | Not stated |
| Polaris | No component: a critical Banner, for long or complex forms | Long or complex forms | Optional ("To save this product, make 2 changes:") | Yes; `role="alert"` | Its example's items aren't links | — | Not stated | Red, with the critical icon |
| Spectrum | No component: an in-line alert that sums up the errors | Several errors | "Unable to submit" | `autoFocus`; `role="alert"` | No links: "Don't point out each and every field" | — | "Persists until all errors have been resolved" | The negative variant |
| WAI (tutorial, G139, SCR32, ARIA19) | A list of errors | On submit | "There are 2 errors in this form" | The tutorial focuses the first invalid field; SCR32 the heading | Links to each field's `id`; SCR32's script focuses the field | Not stated | — | — |
| USWDS, Atlassian, Carbon, Material 3, Apple, shadcn/ui | None (USWDS closed its "Add error summary" issue in 2026 as not planned) | — | — | — | — | — | — | — |
| **Sherbet** | **ErrorSummary** | **2+ errors; with one, that field takes focus** | **"There was a problem", `h2` (props for its words and h2–h6)** | **Yes, its heading, when it appears and when the page calls `focus()`; no live region** | **Like GOV.UK: scroll the field's label and error into view, then focus** | **The group's Tab stop: the chosen radio or star, else the first option** | **No: the errors from the last submit** | **A `danger` edge, the warning icon, `ink` links** |

Every system with one puts it at the top and keeps an error next to each field too. They split on when it shows: GOV.UK always, Primer at 3 or more, Spectrum with several, and Sherbet at 2 or more, since one error only repeats the message beside its field. They split on live regions as well: GOV.UK, Polaris, Fluent, and Spectrum add `role="alert"` or an assertive live region, while Primer forbids them for validation. Sherbet moves focus to the summary's heading and adds no live region: a focused heading is announced by every screen reader, and many screen readers miss text that arrives together with its live region, as this summary's would. Only GOV.UK and Primer link each error to its field, and only GOV.UK says what a click does; Sherbet follows it. Its heading is in the past tense, "There was a problem", since it describes the submit that just failed. Spectrum leaves the fields out on purpose, for security. Sherbet's summary keeps the errors from the last submit while the errors beside the fields re-check as they change, so the list never shrinks above the field being typed in.

## Selects

| System | A native `<select>` | Custom-drawn | Native options passed as | Read-only native select | A select instead of radios when |
| --- | --- | --- | --- | --- | --- |
| Apple | Pop-up button (the platform's own) | Pull-down button, for actions | — | Not stated | A flat list of mutually exclusive options, with a useful default |
| Material 3 | None | Material Web's select, built on a menu | — | — | Not stated |
| Primer | Select | ActionMenu, SelectPanel | Children (`Select.Option`, `Select.OptGroup`) | Not stated | More than 6 options, or vertical space is tight |
| Atlassian | None | Select (react-select), with many variants | — | — | Not stated; enable search for long lists |
| Carbon | Select | Dropdown, Multiselect, Combo box | Children | Yes: focusable and announced, and the list won't open | 3 options or more |
| Fluent 2 | Select | Dropdown, Combobox | Children (`<option>`) | Not stated | 4 options or more |
| Polaris | Select | An option list in a popover | `options` array, with groups | Not stated | 4 options or more |
| GOV.UK | Select | — | `items` array | Not stated | Only as a last resort |
| USWDS | Select | Combo box | Children (`<option>`) | Not stated | About 7 to 15 options; a combo box beyond that |
| Spectrum | None | Picker (a tray on phones) | — | Not stated | Space is limited |
| **Sherbet** | **NativeSelect** | **Select, later, only for options that need more than text** | **`options` array, with groups** | **Not yet (`docs/revisit.md`)** | **6 options or more, or space is tight (`choices.md`)** |

Most systems with a web form component keep a native select for forms, because the browser and the phone draw the open list and the keyboard works as everywhere else, and add a custom-drawn one for richer options. Sherbet does the same, and builds the native one first. Every system with guidance prefers radios for a few options, but they disagree on how few: from fewer than 3 (Carbon) to fewer than 7 (USWDS), with GOV.UK avoiding selects whenever it can. Sherbet follows Primer's line of 6, close to the middle. Polaris and GOV.UK take options as an array, as Sherbet does; the others take `<option>` children. Only Carbon has a read-only select, by stopping the list from opening; it doesn't stop every way the value can change, and browsers ignore `readonly` on a select, so Sherbet leaves read-only out until it can be done properly.

## Number fields

| System | Component | Steppers | Typed value outside min and max | Scroll wheel | Says not for codes and IDs |
| --- | --- | --- | --- | --- | --- |
| Apple | Stepper, a separate control beside a field | Separate | Not stated | Not stated | Not stated |
| Material 3 | None: a text field with `type="number"` | The browser's own; `noSpinner` hides them | Not stated | Not stated | Not stated |
| Primer | None: TextInput with `type="number"` | Not stated | Not stated | Not stated | Not stated |
| Atlassian | None: Textfield | Not stated | Not stated | Not stated | Not stated |
| Carbon | Number input | Subtract and add, in the field | An error; the helper text gives the range | Not stated | Not for continuous values like prices: use a text input |
| Fluent 2 | Spin button | Yes; the one at a limit is disabled, never the input | Not stated | Not stated | Not stated |
| Polaris | Number field | Yes | Kept, not clamped ("Implement validation") | Not stated | Not for product codes or phone numbers |
| GOV.UK | None: a text input with `inputmode` | None | Shown as an error | Warns that `type="number"` changes on scroll | Codes and IDs use `inputmode`, not a number field |
| USWDS | None: a text input or an input mask | Not stated | Not stated | Not stated | Not stated |
| Spectrum | NumberField | In the field; `hideStepper` hides them | Clamped on leaving the field by default; `"validate"` keeps it | On in its web components | Not stated |
| **Sherbet** | **NumberField** | **In the field, at the end; `steppers={false}` leaves them out, and a read-only field has none** | **Kept; the page shows an error** | **Off, and not a prop** | **Yes: it points to the open item in `docs/revisit.md`** |

Only Carbon, Fluent, Polaris, and Spectrum have a number field of their own; Material and Primer use the browser's `type="number"`, and GOV.UK avoids it, because the scroll wheel changes it and it accepts "e". Those with steppers put them in or beside the field and disable the one at a limit. They split on a typed number outside the range: Spectrum clamps it by default when you leave the field, while Polaris, GOV.UK, and Carbon keep it and show an error. Sherbet keeps it, so nobody's typing is silently changed, and the page says what's wrong. It builds on Base UI's NumberField, which reads separators and symbols as they're typed and formats the number when you leave the field, and it turns the scroll wheel off. Polaris, Carbon, and GOV.UK all say a code or an ID made of digits isn't a number; Sherbet agrees and hasn't decided yet what to use for those.

## Date pickers

| System | Component | Typed, picked, or both | Where the calendar opens | Min, max, and unavailable days | A calendar for dates people know by heart? | Value |
| --- | --- | --- | --- | --- | --- | --- |
| Apple | Date picker (compact, inline, wheels) | Mostly picked; a keypad can type | A popover or modal (compact), or inline | Not stated | Not stated | Not stated |
| Material 3 | Docked date picker, modal date picker, modal date input | Both, in one field; formats on Enter or leaving the field, "Don't automatically format" while typing; accepts dashes, spaces, slashes, and dots | Below the field (docked), or a dialog, full screen on phones | Not stated | No: "Don't use a modal date picker … such as a date of birth" | Not stated |
| Primer | None public (an internal DatePicker) | — | — | — | — | — |
| Atlassian | Date picker | Both, in one field; typed dates aren't limited, "so validation is necessary" | A dropdown below the field; a calendar button is optional | `minDate`, `maxDate`, a list, and a filter function | Not stated | ISO string, or empty |
| Carbon | Date picker (simple input, single, range) | Both, in one field; the simple input is typed only | A menu from the calendar icon or on focus | Min and max; days outside can't be picked | No: the simple input for "a date of birth or credit card expiration" | Not stated |
| Fluent 2 | DatePicker (a "compat" component; not on the Fluent 2 design site) | Picked; typing is opt-in | A popup below, on click or focus | Min and max; out-of-bounds dates can't be picked or entered | Not stated | `Date` or null |
| Polaris | Date field (web components) | Both: "always give users the option to enter the date using a text field" | A popover opened by a button, not by focusing the field | Allow and disallow lists, and days of the week | Not for dates "many years" away | `YYYY-MM-DD` string |
| GOV.UK | Date input (day, month, and year fields) | Typed only | No calendar | Errors for a date "in the wrong time frame" | No: a calendar only for a date "in the near future or recent past", and "never" one that needs JavaScript as the only way in | Three fields |
| USWDS | Date picker, date range picker, memorable date | Both: "Always allow a user to type in the date manually" | Opened by a calendar button | `data-min-date` and `data-max-date` | No: memorable date for "a date they know well" | `YYYY-MM-DD` attributes |
| Spectrum | DatePicker (a DateField of segments, and a calendar) | Both; typed in segments | A popover, or a tray on phones | `minValue`, `maxValue`, `isDateUnavailable`; unavailable days "crossed out" | Not stated | Date objects |
| **Sherbet** | **DatePicker** | **Both, in one field, read as you type and tidied when you leave it** | **A popover from a calendar button at the field's end** | **`min`, `max`, `isDateUnavailable`; typed dates outside them are kept for the page to check; unavailable days struck through** | **No: the guidance says to type it, and a memorable-date field is an open question** | **A `yyyy-mm-dd` string, or the typed text when it isn't a date** |

Every system with a calendar also lets people type, except Fluent, where typing is opt-in, and most put the calendar behind a button at the field rather than opening it on focus. They agree a calendar is for dates near today: GOV.UK, Material, Carbon, USWDS, and Polaris all steer dates people know by heart, like a date of birth, to typing. Where the keys are documented (Material, USWDS), they match React DayPicker's, which Sherbet uses: arrows by day and week, Page Up and Page Down by month, and Shift for a year. Sherbet reads the date as it's typed and formats it on leaving the field, as Material asks, and keeps a typed date that isn't real or is out of range, so the page can say what's wrong, as Atlassian expects pages to. Its value is a date-only `yyyy-mm-dd` string, like Atlassian's and Polaris's, so time zones can't shift it.

## File inputs

| System | Component | The input | Several files | Drag and drop | Chosen files | Errors |
| --- | --- | --- | --- | --- | --- | --- |
| Apple | None (image wells on macOS, and the system file browser) | — | — | "Offer alternative ways to accomplish drag-and-drop actions" | — | — |
| Material 3 | None | — | — | — | — | — |
| Primer | None public | — | — | — | — | — |
| Atlassian | None (Pragmatic drag and drop is a general library) | — | — | — | — | — |
| Carbon | File uploader, and a drag and drop file uploader | A real button, with the input hidden behind it | Rows stacked under it | A separate variant | A row per file, with loading, success, and uploaded states, and an "x" named after the file | Per file; a notification for the whole uploader |
| Fluent 2 | None | — | — | — | — | — |
| Polaris | Drop zone | Built on the native input, with a focusable zone and an "Add file" button | `allowMultiple` | The main way; a button is required as the alternative | The app builds its own | The zone's error ("File size must be less than 20MB") |
| GOV.UK | File upload | Basic: the visible native input. Improved (opt-in since 2025, to become the default): the input is hidden behind a "Choose file" button and "No file chosen" status | `multiple` | Basic: the browser's own, with no visible target. Improved: a drop zone that's always visible | Status text only | One for the field: "Select a report", "The selected file must be smaller than 2MB" |
| USWDS | File input | The native input, stretched over a drawn drop target, with the browser's button hidden | Opt-in: "some users might not know how to select multiple files" | On by default on desktop; "Choose from folder" on touch | Names and thumbnails; "Change file" replaces them all | One for the field |
| Spectrum | DropZone and FileTrigger | DropZone is a drop area; FileTrigger makes any button open the picker | `allowsMultiple` | DropZone's main way, "commonly paired" with a FileTrigger button | The app shows them | Not stated |
| **Sherbet** | **FileInput** | **The native input, drawn as a text field that's one button, with its own centered icon and words over it ("Choose file", then the file's name or a count); everything the browser draws is hidden** | **`multiple`** | **The browser's own (a drop zone is an open question)** | **Its own words, the file's name or a count, and a Remove button that empties the field** | **One for the field, fix first: "Choose a file smaller than 5 MB"** |

Only five of the systems have a file component, and every one keeps a button as the way in, even beside a drop zone, as WCAG 2.5.7 asks of anything done by dragging. They agree on putting the allowed kinds and the size limit in the hint, and on the page checking each file, since `accept` only filters the picker. They split on whether the browser's own input stays visible (GOV.UK's basic version, USWDS, and shadcn's Input) or hides behind a custom button (GOV.UK's improved version, Carbon). GOV.UK's reason for hiding it: people using Dragon, a speech recognition tool, can't press a browser's file input by voice. Sherbet keeps the browser's input for now, which works without JavaScript and needs no announcements of its own, and records the Dragon gap in `docs/revisit.md`. It draws its own words over the input, so the field looks the same in every browser and can be centered; screen readers still hear the browser's. Remove is Sherbet's own: once a file is chosen, a browser's input can't be emptied. shadcn only styles `type="file"` in its Input, and Base UI has no file component.

## Chips

| System | Component | Semantics | Keyboard | Chosen, besides color | Submits with a form |
| --- | --- | --- | --- | --- | --- |
| Apple | None: toggle buttons, and token fields on macOS | — | — | A fill, shape, check, or dot: "avoid relying solely on different colors" | — |
| Material 3 | Filter chip, in a chip set | A button with `aria-pressed`, in a toolbar (source) | One Tab stop for the set; arrows, Home, and End (source) | A check appears (source) | No (source) |
| Primer | Token, with `isSelected`; no group | Not stated | Not stated | Not stated | Not stated |
| Atlassian | Tag, which can't be selected | — | — | — | — |
| Carbon | Selectable tag | A button with `aria-pressed` (source) | One Tab stop per tag; Enter or Space | An inverse fill (source), no check | Not stated |
| Fluent 2 | InteractionTag, in a TagGroup | A button with `aria-pressed`; the group is a toolbar (source) | Arrows within the group (source) | A brand fill (source), no check | No `name` (source) |
| Polaris | No selectable chip; ChoiceList with `allowMultiple` for filters | Checkboxes | Not stated | — | ChoiceList: yes |
| GOV.UK | None: checkboxes, smaller ones for filters. "Do not make a tag interactive" | A native checkbox | The browser's | A tick | Yes |
| USWDS | None: checkboxes, or tiles for bigger targets. "Users frequently confuse tags as buttons" | A native checkbox | The browser's | A tick | Yes |
| Spectrum | TagGroup, with `selectionMode` | Grid rows with `aria-selected` (source) | Arrows (from the source) | An inverted fill (source), no check | No `name` |
| shadcn/ui | Toggle Group | Toggle buttons | Radix: one Tab stop, then arrows | Not stated | No |
| WAI-ARIA APG | No chip pattern; checkbox, toggle button, and a multi-select listbox all fit | — | — | — | — |
| **Sherbet** | **ChipGroup and Chip** | **Checkboxes in a group (Base UI's CheckboxGroup)** | **One Tab stop per chip; Space** | **A plus, then a check** | **Yes: each chosen value under `name`** |

"Source" means the system's published code, where its docs don't say. Every system that ships a chip people can choose (Material, Carbon, and Fluent) builds it from toggle buttons, and none of them submit with a form; Spectrum uses grid rows. The government systems and Atlassian have no selectable tag at all, and use checkboxes. Material and Fluent give the group one Tab stop and move with the arrows; Carbon puts every tag in the Tab order. Only Material adds a check; the others swap to an inverted fill. Sherbet keeps checkbox semantics, so chips work in a form like every other control and get the group's description and error, and it adds a mark as well as the fill, as Apple asks. The cost is a Tab stop per chip, as in Carbon.

## Tags

| System | Component | Structure | The remove button's name | Keyboard | Focus after a removal | Group role |
| --- | --- | --- | --- | --- | --- | --- |
| Apple | None: token fields on macOS | — | — | — | — | — |
| Material 3 | Input chip | A chip plus a separate remove button | "Remove" and the label (source) | One Tab stop for the set; arrows (source) | Not stated | Toolbar |
| Primer | Token | Its text plus a remove button | "Remove token" (source) | Tab to the button | TextInputWithTokens: the previous token, or the input (source) | — |
| Atlassian | Tag | Its text plus a separate remove button | "Remove" and the text (source) | Enter or Space on the button | The app's job, through a callback | Group |
| Carbon | Dismissible tag | Its text plus a close button | Not stated | Tab to the close icon; Enter or Space | Not stated | Not stated; 8px between tags |
| Fluent 2 | Tag, `dismissible`, in a TagGroup | The whole tag is one button | The app adds one | Arrows; Delete or Backspace | The next tag, else the previous one (source); none left: the app's job | Toolbar |
| Polaris | Tag (archived), with `onRemove` | Its text plus a remove button | "Remove" and the text (source) | Tab, then Enter or Space | The app's job: "Moving focus to the next element in the page is recommended" | Not stated |
| GOV.UK | None. The Ministry of Justice's Filter, built on it, shows applied filters | Each filter is a link that reloads the page | A hidden "Remove this filter" | A link | A page reload | List |
| USWDS | Tag, which can't be removed | — | — | — | — | — |
| Spectrum | TagGroup | Grid rows plus a remove button | "Remove" and the tag's name (source) | One Tab stop, with arrows; Delete or Backspace | None left: the group (source) | Grid |
| shadcn/ui and Base UI | Combobox chips | A chip plus a `ChipRemove` button, only inside a multi-select Combobox | Base UI's example: "Remove" and the item | Arrows from the input; Backspace or Delete | A nearby chip, or the input (source) | — |
| WAI-ARIA APG | No tag pattern | — | — | — | — | — |
| **Sherbet** | **Tag in a TagList** | **Its words plus a separate × button** | **"Remove" and the words** | **One Tab stop per ×; Enter or Space** | **The next ×, else the previous one, else the page's add field or the list, done by the component** | **List** |

"Source" means the system's published code, where its docs don't say. The Ministry of Justice's Filter is here because GOV.UK itself has no removable tag, and Base UI because its chips are what Sherbet's Combobox will use, styled with Tag's classes. Most systems draw a tag as its words plus a separate remove button, named "Remove" and the tag's words. They split on one Tab stop for the group (Material, Fluent, and Spectrum) or one per tag (Atlassian, Carbon, and Polaris), and disagree most about focus after a removal: only Fluent and Base UI handle it in the component, and Polaris and Atlassian leave it to the app. Sherbet handles it too, since losing focus to the top of the page is the failure `accessibility.md` names. Only Primer gives the remove button a size (24px); Sherbet's hit area is `target-min`, 24px with a mouse and 44px on touch.

## Ratings

| System | Component | Built as | Each star's name | Clearing | Half values | Hover preview | Max |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Apple | Rating indicator (macOS) | `NSLevelIndicator`'s rating style | Not stated | Not stated | No: rounds to whole symbols | Not stated | Not stated |
| Material 3 | None | — | — | — | — | — | — |
| Primer | None | — | — | — | — | — | — |
| Atlassian | None | — | — | — | — | — | — |
| Carbon | None | — | — | — | — | — | — |
| Fluent 2 | Rating, and a separate RatingDisplay (`role="img"`) | Radio group | "1", "2" (`itemLabel`) | None | `step` 0.5 | Yes | `max`, 5 |
| Polaris | None | — | — | — | — | — | — |
| GOV.UK | None; its own feedback pages ask about satisfaction with radios in words | — | — | — | — | — | — |
| USWDS | None | — | — | — | — | — | — |
| Spectrum | Rating, with read-only | A range input (slider) | None: one "Rating" slider | Not stated | Decimals | An underline | Always 5 |
| MUI | Rating, with read-only (`role="img"`) | Hidden radios, plus a hidden "Empty" radio | "1 Star", "2 Stars" | Click the chosen star again (pointer only), or arrow to "Empty" | `precision` | Yes | `max`, 5 |
| Ant Design | Rate | Radios (from its source) | None | `allowClear`, on by default: click again | `allowHalf` | Yes | `count`, 5 |
| WAI-ARIA APG | Examples only | A radio group for 5; a slider for 10 (radios for 7 or fewer) | "one star" … | Not stated | No | No | 5 |
| **Sherbet** | **Rating** | **A radio group (Base UI's)** | **"1 star", "2 stars"** | **A Clear button after the stars, for every input method** | **No** | **Yes** | **`max`, 5** |
| **Sherbet** | **RatingSlider** | **A slider (Base UI's), drawn as stars** | **None: one slider, "3.5 stars"** | **Drag to the strip left of the stars (`showClear`, on by default) or past their left edge, or press Home** | **`step` 0.5 (default) or 0.25** | **Yes, to the step under the pointer** | **`max`, 5** |

Most of the compared systems have no rating at all. Those that do, and the libraries beside them, mostly build it from radios, as the APG's example does, so each star is a radio with a name and the group submits one value. Sherbet does too. They split on clearing: MUI and Ant clear when the chosen star is clicked again, which only works with a pointer and can't be discovered; Fluent can't clear at all. Sherbet adds a Clear button after the stars, as FileInput has Remove, so clearing works with a keyboard and a screen reader too. Fluent keeps showing an average (RatingDisplay) separate from the input; Sherbet hasn't built a display yet (`docs/revisit.md`). For part stars, Sherbet also has RatingSlider, built as a slider like Spectrum's Rating and the APG's 10-point example rather than with more radios (Fluent's `step`, MUI's `precision`, Ant's `allowHalf`): one control that's dragged, clicked, or stepped with the keys, cleared by going to 0. Sherbet's stars are gold by default, the one color its components draw outside gray and the status colors, and take `color="brand"` or any CSS color (`docs/brand/ratings.md`).

## Collapsible sections and accordions

| System | Components | Markup | Open at once | Icon | Keys | Closed content |
| --- | --- | --- | --- | --- | --- | --- |
| Apple | Disclosure triangle and disclosure button | Not stated | Not stated | A triangle at the start: pointing in when closed, down when open | Not stated | Not stated |
| Material 3 | None (expandable list items exist only in its tokens) | — | — | — | — | — |
| Primer | Details only | Native `<details>` | One section | A chevron, down then up | Enter or Space | Native |
| Atlassian | None | — | — | — | — | — |
| Carbon | Accordion only | A button in an `<li>`, not a heading unless the page wraps one (source) | Several, all closed | A chevron at the end, down then up | Tab; no arrows (source) | `display: none` (source) |
| Fluent 2 | Accordion | A button in a `div`; `as` makes it h1–h6 (source) | One by default; `multiple` opt-in (source) | A chevron at the start (right, then down) or the end (source) | Arrow keys deprecated (source) | Unmounted (source) |
| Polaris | Collapsible, the panel only (archived) | The page's own Button | One section | Not stated | Not stated | Unmounted (source) |
| GOV.UK | Details and Accordion | A button in an `<h2>`; Details is native | Several, all closed, with "Show all sections" (source) | A chevron with the words "Show" and "Hide" | Tab; no arrows (source) | `hidden="until-found"` (source) |
| USWDS | Accordion only | A button in an `<h4>` in the examples | One by default; `data-allow-multiple` | Plus and minus at the start (source) | Native buttons | `hidden` |
| Spectrum | Disclosure, DisclosureGroup, and Accordion | A button in a heading, level 3 by default | One by default | A chevron at the start, turning 90° (source) | No key handlers (source) | `hidden="until-found"` (source) |
| shadcn/ui and Base UI | Collapsible and Accordion | A button in an `<h3>`; Collapsible has no heading | One by default; `multiple` | A chevron at the end (shadcn) | Tab; arrows removed | Unmounted unless `keepMounted` or `hiddenUntilFound` |
| WAI-ARIA APG | Accordion pattern | A button alone in a heading of the page's level | Either | Not stated | Tab, Enter, and Space (arrows removed in 2026) | Not stated; `region` optional, avoided past about six panels |
| **Sherbet** | **Collapsible and Accordion** | **A button; in an `<h3>` (levels 2 to 6) for Accordion** | **Several by default; `multiple={false}` for one** | **A chevron at the start, right then down** | **Tab, Enter, and Space** | **`hidden="until-found"`: findable with find-in-page** |

"Source" means the system's published code, where its docs don't say. React Spectrum, shadcn/ui, Base UI, and the APG aren't among the nine systems this page compares; they're here because Sherbet builds on Base UI and the APG sets the keyboard. Every system that has a group uses buttons, not `<details>`, and since the APG's 2026 change none moves between sections with the arrow keys. They split on one section open or several, and on a chevron at the start or the end. Sherbet allows several by default, as Carbon and GOV.UK do, since people often compare two sections; puts the chevron at the start, next to the words on a wide row; and keeps closed content findable, as GOV.UK and Spectrum do. Its panel's height animates, for now (`docs/revisit.md`).

## Tabs

| System | Component | Look | Default activation | When tabs don't fit | Disabled tabs | Links |
| --- | --- | --- | --- | --- | --- | --- |
| Apple | Tab views (macOS only); segmented controls on iOS | Not stated | Not stated | More than six: consider a pop-up menu | Not stated | — |
| Material 3 | Tabs, primary and secondary | Underline | Manual (Material Web) | A scrollable mode (Android) | Allowed (Compose) | Used for navigation |
| Primer | UnderlinePanels; UnderlineNav for links | Underline | Automatic | Warns that scrolling at 320px fails Reflow | Not stated | A separate component |
| Atlassian | Tabs | Underline | Not stated | Not stated | Not stated | "Don't use tabs to navigate to different pages" |
| Carbon | Tabs: line, contained, and vertical | Both | Automatic for fast panels, manual for slow | Scrolls, with arrow buttons; never wraps | Allowed | Not for navigation |
| Fluent 2 | TabList | Underline | Not stated | An overflow menu; no scroll or wrap | Not stated | A small set of related pages only |
| Polaris | None in its web components | — | — | — | — | Links with `aria-current` |
| GOV.UK | Tabs | Boxed | Not stated | Don't let tabs wrap; small screens show every section | Don't disable a tab | "Not a form of page navigation" |
| USWDS | None | — | — | — | — | — |
| shadcn/ui and Base UI | Tabs | A pill on a track (shadcn's default) or a line | Manual (Base UI) | Not stated | Allowed | Base UI: `render` a link |
| WAI-ARIA APG | Tabs pattern | — | Automatic when panels show without delay | Not stated | Not stated | — |
| **Sherbet** | **Tabs, TabList, Tab, and TabPanel** | **Underline** | **Automatic** | **Scrolls, with a fade at the edge that has more; no scrollbar or buttons** | **Allowed, focusable, discouraged** | **No: a separate component later** |

Systems that have tabs agree on what they're for: a few sections of one thing, with short labels, not steps, not comparisons, and mostly not page navigation, which Primer and Polaris give components of their own. Most draw an underline. They split on two things. On activation, Primer, Radix, and React Spectrum show a panel as the arrow keys reach its tab, while Material Web and Base UI wait for Enter or Space; the APG and Carbon say automatic when panels show at once. On tabs that don't fit, Carbon and Material scroll, Fluent and React Spectrum collapse into a menu, and GOV.UK says not to wrap. Sherbet draws an underline, shows each panel as the arrows reach it (its panels are already in the page, so they show at once), and scrolls tabs that don't fit inside their row, like Carbon and Material, fading the row out at the edge that has more instead of adding arrow buttons. It first wrapped them onto another row, so nothing scrolled sideways at 320px, which Primer says a scrolling row fails (WCAG 1.4.10 Reflow), but a wrapped row was hard to read as tabs. The activation, keeping hidden panels in the page, and scrolling are for now (`docs/revisit.md`). USWDS and Polaris's web components have no tabs; GOV.UK notes its tabs haven't been tested with users.

## Cards

| System | Component | Parts | Variants | Element and title | Whole-card click | Look |
| --- | --- | --- | --- | --- | --- | --- |
| Apple | None (Boxes, a group box with an optional title) | Title | — | Not stated | — | A border or background; keep small, don't nest |
| Material 3 | Card | Container only required; headline, subhead, text, media, buttons | Elevated, filled, outlined | Not stated | One action, or a container of actions: "An action shouldn't be placed on an actionable surface" | 12dp radius, 16dp padding |
| Primer | Card (experimental) | Separate parts | `padding`, `shadow`, radius, layout | `div` (or `section`, labelled by its heading); heading `h3` by default | `fullCardHitArea`: the heading link stretched with `::after`; no other controls; text can't be selected; ring on the overlay | Thin border, small shadow, large radius, 24px padding |
| Atlassian | None (Box; elevation tokens for cards) | — | Flat or raised | — | — | "Don't use raised elevation to group content when a border or white space would suffice" |
| Carbon | Tile ("Carbon does not have a card pattern") | Container | Base, clickable, selectable, expandable | `div`; clickable wraps it in a link | "Clickable tiles cannot contain separate internal CTAs" | No shadow; 16px padding |
| Fluent 2 | Card | Header, preview, footer | Filled, filled alternative, outline, subtle; sizes; selectable | `div role="group"`; header isn't a heading | A click handler; "Cards that have multiple actions within them cannot be clickable" | Shadow, stronger on hover |
| Polaris | Card (archived) | Children | Background, padding | `div`; example title `h2` | None | 8px radius, shadow, 16px padding |
| GOV.UK | Summary list's summary card | Title, actions, content | — | `div`; title `h2`, `headingLevel` 1–6 | None | 1px border, no radius or shadow |
| USWDS | Card | Header, media, body, footer | Flag, media right, header first, and more | `li` in a `ul`; heading level follows the outline | None: a link in the footer | 2px border, large radius |
| Spectrum 2 | Card | Preview, title, description, footer, menu | Primary, secondary, tertiary, quiet; sizes; densities | `div`; title is a `span` | `href` wraps everything; "must not contain interactive elements" | Large radius; shadow, stronger on hover |
| shadcn/ui | Card | Header, title, description, action, content, footer | `size` | All `div`s | None | Border or ring, large radius, 16–24px padding |
| Inclusive Components | "Cards" article | Heading, text, image, call to action | — | `li` in a `ul`; a real heading | The heading link stretched with `::after`; raise other links above it | Hover shadow; ring with `:focus-within` |
| **Sherbet** | **Card** | **Props: `title`, `description`, `actions`, content, `footer`** | **None to start** | **`as` (`div`, `li`, `article`, `section`, named by its title); a real heading, `h3` by default (`headingLevel` 2–6)** | **None yet: a title can hold a link, with a touch-sized hit area** | **`surface`, hairline edge, `radius-lg`, `space-6` padding** |

They agree a card groups content about one thing, and the ones that say how to group cards put them in a `ul` of `li`s. Most make the title a real heading with a level the author sets; Fluent, Spectrum, and shadcn/ui don't. On clicking, nearly all say a card is one action or a container of actions, never both. Primer follows Inclusive Components' stretched heading link, which keeps the link's name short. Sherbet starts as a container: its title can hold a link, and a whole-card link waits until real pages show how links on cards are used (`docs/revisit.md`). Sherbet takes its parts as props, as shadcn/ui's parts but in a fixed order, the way its other components take their text.

## Sources

- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- [Material Design 3](https://m3.material.io/foundations/designing/structure)
- [GitHub Primer](https://primer.style/product/getting-started/foundations/responsive/)
- [Atlassian Design System](https://atlassian.design/foundations/spacing)
- [IBM Carbon](https://carbondesignsystem.com/components/button/style/) and [Carbon buttons](https://carbondesignsystem.com/components/button/usage)
- [Primer buttons](https://primer.style/components/button)
- [Atlassian buttons](https://developer.atlassian.com/platform/forge/ui-kit/components/button)
- [Material 3 buttons](https://m3.material.io/components/buttons/overview)
- [Uber Base buttons](https://baseweb.design/components/button/)
- [SwiftUI button border shapes](https://developer.apple.com/documentation/swiftui/buttonbordershape)
- [Primer button guidelines](https://primer.style/product/components/button/guidelines/)
- [Fluent 2 buttons](https://fluent2.microsoft.design/components/web/react/core/button/usage)
- [Spectrum web components buttons](https://opensource.adobe.com/spectrum-web-components/components/button/)
- [WCAG 2.2: Understanding Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- [Microsoft Fluent 2](https://fluent2.microsoft.design/layout)
- [Shopify Polaris](https://polaris-react.shopify.com/content/grammar-and-mechanics)
- [GOV.UK Design System](https://design-system.service.gov.uk/patterns/question-pages)
- [U.S. Web Design System](https://designsystem.digital.gov/components/typography/)
- [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/)
- [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
- [Primer Spinner](https://primer.style/product/components/spinner/), its [accessibility notes](https://primer.style/product/components/spinner/accessibility), and the [loading pattern](https://primer.style/product/ui-patterns/loading/)
- [Atlassian Spinner](https://atlassian.design/components/spinner/usage)
- [Fluent 2 Spinner](https://fluent2.microsoft.design/components/web/react/core/spinner/usage) and its [source](https://github.com/microsoft/fluentui/tree/master/packages/react-components/react-spinner/library/src/components/Spinner)
- [Polaris Spinner](https://shopify.dev/docs/api/app-home/polaris-web-components/feedback-and-status-indicators/spinner)
- [Carbon Loading](https://carbondesignsystem.com/components/loading/usage/) and [Inline loading](https://carbondesignsystem.com/components/inline-loading/usage/)
- [Material 3 progress indicators](https://m3.material.io/components/progress-indicators/guidelines) and [material-web's progress docs](https://github.com/material-components/material-web/blob/main/docs/components/progress.md)
- [Apple progress indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators)
- [shadcn/ui Spinner](https://ui.shadcn.com/docs/components/spinner)
- [SwiftUI Divider](https://developer.apple.com/documentation/swiftui/divider)
- [Material 3 divider (material-web)](https://github.com/material-components/material-web/blob/main/docs/components/divider.md)
- [Fluent 2 Divider](https://fluent2.microsoft.design/components/web/react/core/divider/usage)
- [Polaris Divider](https://shopify.dev/docs/api/app-home/polaris-web-components/layout-and-structure/divider)
- [GOV.UK section break](https://design-system.service.gov.uk/styles/section-break/)
- [Primer ActionList](https://primer.style/product/components/action-list/) and [Atlassian Menu](https://atlassian.design/components/menu/code)
- [WAI-ARIA 1.2: the separator role](https://www.w3.org/TR/wai-aria-1.2/#separator)
- [Apple notifications (badging)](https://developer.apple.com/design/human-interface-guidelines/notifications)
- [Material badges (MDC-Android)](https://github.com/material-components/material-components-android/blob/master/docs/components/BadgeDrawable.md)
- [Primer Label](https://primer.style/product/components/label/)
- [Atlassian Lozenge](https://atlassian.design/components/lozenge/usage) and [Badge](https://atlassian.design/components/badge/usage)
- [Carbon Tag](https://carbondesignsystem.com/components/tag/usage/)
- [Fluent 2 Badge](https://fluent2.microsoft.design/components/web/react/core/badge/usage)
- [Polaris Badge](https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/badge.mdx)
- [GOV.UK Tag](https://design-system.service.gov.uk/components/tag/)
- [USWDS Tag](https://designsystem.digital.gov/components/tag/)
- [WCAG 2.2: Understanding Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) and [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- [Apple loading](https://developer.apple.com/design/human-interface-guidelines/loading) and [SwiftUI redacted](https://developer.apple.com/documentation/swiftui/view/redacted(reason:))
- [Primer SkeletonText](https://primer.style/product/components/skeleton-text)
- [Atlassian Skeleton](https://atlassian.design/components/skeleton/usage)
- [Carbon loading pattern](https://carbondesignsystem.com/patterns/loading-pattern/)
- [Fluent 2 Skeleton](https://github.com/microsoft/fluentui/tree/master/packages/react-components/react-skeleton/stories/src/Skeleton)
- [Polaris SkeletonBodyText](https://polaris.shopify.com/components/feedback-indicators/skeleton-body-text)
- [Adrian Roselli, More Accessible Skeletons](https://adrianroselli.com/2020/11/more-accessible-skeletons.html)
- [Spectrum Meter](https://react-spectrum.adobe.com/react-spectrum/Meter.html) and [ProgressBar](https://react-spectrum.adobe.com/react-spectrum/ProgressBar.html)
- [Apple gauges](https://developer.apple.com/design/human-interface-guidelines/gauges)
- [Primer ProgressBar](https://primer.style/product/components/progress-bar/)
- [Atlassian Progress bar](https://atlassian.design/components/progress-bar/usage)
- [Carbon Progress bar](https://carbondesignsystem.com/components/progress-bar/usage/) and its [accessibility notes](https://carbondesignsystem.com/components/progress-bar/accessibility/)
- [Fluent 2 ProgressBar](https://fluent2.microsoft.design/components/web/react/core/progressbar/usage)
- [WAI-ARIA 1.2: the meter role](https://www.w3.org/TR/wai-aria-1.2/#meter) and [the APG meter pattern](https://www.w3.org/WAI/ARIA/apg/patterns/meter/)
- [Scott O'Hara, styled meter elements](https://scottaohara.github.io/a11y_styled_form_controls/src/meter/)
- [Primer Select guidelines](https://primer.style/product/components/select/guidelines/), [SelectPanel](https://primer.style/product/components/select-panel/), and [ActionMenu](https://primer.style/product/components/action-menu/)
- [Carbon Select](https://carbondesignsystem.com/components/select/usage/), [Dropdown](https://carbondesignsystem.com/components/dropdown/usage/), and [Select's React source](https://github.com/carbon-design-system/carbon/blob/main/packages/react/src/components/Select/Select.tsx)
- [Fluent 2 Select](https://fluent2.microsoft.design/components/web/react/core/select/usage) and [Dropdown](https://fluent2.microsoft.design/components/web/react/core/dropdown/usage)
- [Polaris Select docs source](https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/select.mdx) and [component source](https://github.com/Shopify/polaris-react/blob/main/polaris-react/src/components/Select/Select.tsx) (the Polaris React site now redirects to shopify.dev)
- [GOV.UK Select](https://design-system.service.gov.uk/components/select/)
- [USWDS Select](https://designsystem.digital.gov/components/select/) and [Combo box](https://designsystem.digital.gov/components/combo-box/)
- [Atlassian components for LLMs (Select)](https://atlassian.design/llms-components.txt)
- [Material Web select](https://material-web.dev/components/select/)
- [Apple pop-up buttons](https://developer.apple.com/design/human-interface-guidelines/pop-up-buttons) and [pull-down buttons](https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons)
- [React Spectrum Picker](https://react-spectrum.adobe.com/react-spectrum/Picker.html)
- [Apple steppers](https://developer.apple.com/design/human-interface-guidelines/steppers)
- [Material Web text field](https://material-web.dev/components/text-field/)
- [Primer TextInput](https://primer.style/product/components/text-input)
- [Atlassian Text field usage](https://atlassian.design/components/textfield/usage)
- [Carbon Number input](https://carbondesignsystem.com/components/number-input/usage/)
- [Fluent 2 Spin button](https://fluent2.microsoft.design/components/web/react/core/spin/usage)
- [Polaris Number field](https://shopify.dev/docs/api/app-home/latest/web-components/forms/number-field)
- [GOV.UK Text input](https://design-system.service.gov.uk/components/text-input/)
- [USWDS Text input](https://designsystem.digital.gov/components/text-input/)
- [React Spectrum NumberField](https://react-spectrum.adobe.com/react-spectrum/NumberField.html)
- [Apple pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)
- [Material 3 date pickers](https://m3.material.io/components/date-pickers/guidelines) and their [accessibility](https://m3.material.io/components/date-pickers/accessibility)
- [Primer's internal DatePicker](https://primer.style/product/internal-components/date-picker/)
- [Atlassian Date picker usage](https://atlassian.design/components/datetime-picker/date-picker/usage) and [code](https://atlassian.design/components/datetime-picker/date-picker/code)
- [Carbon Date picker](https://carbondesignsystem.com/components/date-picker/usage/)
- [Fluent UI DatePicker](https://storybooks.fluentui.dev/react/iframe.html?viewMode=docs&id=compat-components-datepicker--docs)
- [Polaris Date field](https://shopify.dev/docs/api/app-home/latest/web-components/forms/date-field)
- [GOV.UK Date input](https://design-system.service.gov.uk/components/date-input/) and the [dates pattern](https://design-system.service.gov.uk/patterns/dates/)
- [USWDS Date picker](https://designsystem.digital.gov/components/date-picker/) and [Memorable date](https://designsystem.digital.gov/components/memorable-date/)
- [React Spectrum DatePicker](https://react-spectrum.adobe.com/react-spectrum/DatePicker.html)
- [shadcn/ui date picker](https://ui.shadcn.com/docs/components/date-picker)
- [GOV.UK File upload](https://design-system.service.gov.uk/components/file-upload/)
- [USWDS File input](https://designsystem.digital.gov/components/file-input/)
- [Carbon File uploader](https://carbondesignsystem.com/components/file-uploader/usage/) and its [accessibility notes](https://carbondesignsystem.com/components/file-uploader/accessibility/)
- [Polaris Drop zone](https://shopify.dev/docs/api/app-home/web-components/forms/drop-zone.md)
- [React Spectrum DropZone](https://react-spectrum.adobe.com/react-spectrum/DropZone.html) and [React Aria FileTrigger](https://react-aria.adobe.com/FileTrigger)
- [Apple drag and drop](https://developer.apple.com/design/human-interface-guidelines/drag-and-drop)
- [WCAG 2.2: Understanding Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
- [shadcn/ui Input](https://ui.shadcn.com/docs/components/input)
- [Material 3 chips](https://github.com/material-components/material-web/blob/main/docs/components/chip.md)
- [Apple toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)
- [Primer Token](https://primer.style/product/components/token/)
- [Atlassian Tag](https://atlassian.design/components/tag/usage)
- [Carbon Tag accessibility](https://carbondesignsystem.com/components/tag/accessibility/)
- [Fluent 2 Tag](https://fluent2.microsoft.design/components/web/react/core/tag/usage)
- [Polaris Choice list](https://shopify.dev/docs/api/app-home/latest/web-components/forms/choice-list.md)
- [GOV.UK Checkboxes](https://design-system.service.gov.uk/components/checkboxes/)
- [USWDS Checkbox](https://designsystem.digital.gov/components/checkbox/)
- [React Spectrum TagGroup](https://react-spectrum.adobe.com/TagGroup)
- [shadcn/ui Toggle Group](https://ui.shadcn.com/docs/components/toggle-group)
- [APG Checkbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) and [Button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/)
- [Apple rating indicators](https://developer.apple.com/design/human-interface-guidelines/rating-indicators)
- [Fluent 2 Rating](https://fluent2.microsoft.design/components/web/react/core/rating/usage) and its [source](https://github.com/microsoft/fluentui/tree/master/packages/react-components/react-rating/library/src)
- [Spectrum CSS Rating](https://github.com/adobe/spectrum-css/tree/main/components/rating/stories) and [Spectrum design data](https://opensource.adobe.com/spectrum-design-data/components/rating/)
- [MUI Rating](https://mui.com/material-ui/react-rating/) and its [API](https://mui.com/material-ui/api/rating/)
- [Ant Design Rate](https://ant.design/components/rate)
- [WAI-ARIA APG: rating radio group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/examples/radio-rating/) and [rating slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/examples/slider-rating/)
- [GOV.UK Error summary](https://design-system.service.gov.uk/components/error-summary/), its [validation pattern](https://design-system.service.gov.uk/patterns/validation/), and its [script](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/components/error-summary/error-summary.mjs)
- [Primer Forms: validation](https://primer.style/product/ui-patterns/forms/) and [Banner accessibility](https://primer.style/product/components/banner/accessibility/)
- [Fluent 2 MessageBar](https://fluent2.microsoft.design/components/web/react/core/messagebar/usage)
- [Polaris Banner](https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/banner.mdx) (archived docs source)
- [Spectrum form errors](https://web.archive.org/web/20260416014226/https://spectrum.adobe.com/page/form-errors/) (archived) and [React Spectrum InlineAlert](https://react-spectrum.adobe.com/react-spectrum/InlineAlert.html)
- [USWDS: "Add error summary component"](https://github.com/uswds/uswds/issues/4019)
- [WAI forms tutorial: user notifications](https://www.w3.org/WAI/tutorials/forms/notifications/), [G139](https://www.w3.org/WAI/WCAG22/Techniques/general/G139), [SCR32](https://www.w3.org/WAI/WCAG22/Techniques/client-side-script/SCR32), and [ARIA19](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA19)
- [Apple Boxes](https://developer.apple.com/design/human-interface-guidelines/boxes)
- [Material 3 cards](https://m3.material.io/components/cards/guidelines), their [accessibility](https://m3.material.io/components/cards/accessibility) and [specs](https://m3.material.io/components/cards/specs)
- [Primer Card](https://primer.style/product/components/card/) and its [docs data](https://github.com/primer/react/blob/main/packages/react/src/Card/Card.docs.json)
- [Atlassian elevation](https://atlassian.design/foundations/elevation)
- [Carbon Tile](https://carbondesignsystem.com/components/tile/usage/) and its [accessibility](https://carbondesignsystem.com/components/tile/accessibility/)
- [Fluent 2 Card](https://fluent2.microsoft.design/components/web/react/core/card/usage)
- [Polaris Card](https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx) (archived docs source)
- [GOV.UK Summary list](https://design-system.service.gov.uk/components/summary-list/) (summary cards)
- [USWDS Card](https://designsystem.digital.gov/components/card/)
- [React Spectrum S2 Card](https://react-spectrum.adobe.com/Card)
- [shadcn/ui Card](https://ui.shadcn.com/docs/components/card)
- [Inclusive Components: Cards](https://inclusive-components.design/cards/)
- [Material 3 chips (material-web)](https://github.com/material-components/material-web/blob/main/docs/components/chip.md)
- [Primer Token](https://primer.style/product/components/token/)
- [Atlassian Tag](https://atlassian.design/components/tag/usage)
- [Carbon Tag accessibility](https://carbondesignsystem.com/components/tag/accessibility/)
- [Fluent 2 Tag](https://fluent2.microsoft.design/components/web/react/core/tag/usage)
- [Polaris Tag (archived docs source)](https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/tag.mdx)
- [Ministry of Justice Filter](https://design-patterns.service.justice.gov.uk/components/filter/)
- [React Spectrum TagGroup](https://react-spectrum.adobe.com/TagGroup)
- [shadcn/ui Combobox (Base UI)](https://ui.shadcn.com/docs/components/base/combobox)
- [Apple disclosure controls](https://developer.apple.com/design/human-interface-guidelines/disclosure-controls)
- [Primer Details](https://primer.style/product/components/details/) and [progressive disclosure](https://primer.style/product/ui-patterns/progressive-disclosure/)
- [Carbon Accordion](https://carbondesignsystem.com/components/accordion/usage/) and its [accessibility notes](https://carbondesignsystem.com/components/accordion/accessibility/)
- [Fluent 2 Accordion](https://fluent2.microsoft.design/components/web/react/core/accordion/usage)
- [Polaris Collapsible (archived docs source)](https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/utilities/collapsible.mdx)
- [GOV.UK Accordion](https://design-system.service.gov.uk/components/accordion/) and [Details](https://design-system.service.gov.uk/components/details/)
- [USWDS Accordion](https://designsystem.digital.gov/components/accordion/)
- [React Spectrum Accordion](https://react-spectrum.adobe.com/Accordion) and [React Aria Disclosure](https://react-aria.adobe.com/Disclosure)
- [shadcn/ui Accordion](https://ui.shadcn.com/docs/components/base/accordion) and [Collapsible](https://ui.shadcn.com/docs/components/base/collapsible)
- [WAI-ARIA APG accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) and [the change removing its arrow keys](https://github.com/w3c/aria-practices/pull/3434)
- [WAI-ARIA APG tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- [Apple tab views](https://developer.apple.com/design/human-interface-guidelines/tab-views) and [segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)
- [Material Web tabs](https://github.com/material-components/material-web/blob/main/docs/components/tabs.md), [Material Android tabs](https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md), and [Compose tabs](https://developer.android.com/develop/ui/compose/components/tabs)
- [Primer UnderlinePanels](https://primer.style/product/components/underline-panels/), its [accessibility](https://primer.style/product/components/underline-panels/accessibility/), and [UnderlineNav](https://primer.style/product/components/underline-nav/)
- [Atlassian Tabs](https://atlassian.design/components/tabs/usage)
- [Carbon Tabs](https://carbondesignsystem.com/components/tabs/usage/) and its [accessibility](https://carbondesignsystem.com/components/tabs/accessibility/)
- [Fluent 2 TabList](https://fluent2.microsoft.design/components/web/react/core/tablist/usage)
- [Polaris: migrating from Tabs](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/tabs.md)
- [GOV.UK Tabs](https://design-system.service.gov.uk/components/tabs/)
- [USWDS components](https://designsystem.digital.gov/components/overview/) (no tabs)
- [React Spectrum Tabs](https://react-spectrum.adobe.com/react-spectrum/Tabs.html), [Radix Tabs](https://www.radix-ui.com/primitives/docs/components/tabs), [shadcn/ui Tabs](https://ui.shadcn.com/docs/components/tabs), and [Base UI Tabs](https://base-ui.com/react/components/tabs)
- [WCAG 2.2: Understanding Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
