# Stories that move when you open them

A story's `play` function runs as soon as the story opens in Storybook, so a story whose play function clicks, types, or presses keys shows that happening on screen every time you open it. That's distracting when you only want to look at the component.

CLAUDE.md's Testing section now has a way out: the story you open shows the component at rest, and a hidden twin named `<Story>Test`, with `tags: ["!dev", "!autodocs"]`, holds the play function. The twin is left out of the sidebar and the docs page, and `pnpm test` and `pnpm look` still run it. ErrorSummary's InAForm, LinksToEveryField, and HandOff stories were split this way.

This page lists the visible stories that still have a play function, so each can be decided: keep it as it is (it shows the behavior), or split it. It's referenced from `docs/revisit.md` ("Stories that move when you open them"). It's a snapshot taken on 2026-12-01, from the `*.stories.tsx` files in `src/components/`. Experiments aren't included. When a story is split, or this is decided, update or delete this page with the revisit entry.

## Stories that interact with the page

54 stories. These are the ones you'll see move.

| Component | Stories | What happens when you open one |
| --- | --- | --- |
| DatePicker | MinAndMax, UnavailableDays, Locale, Typing, Open, Keyboard, InheritsScope, NarrowScreen, HitAreas | The calendar pops open on load. Typing also types a date; Keyboard presses 7 keys. |
| RatingSlider | WholeStars, WithoutClear, HalfStars, QuarterStars, HoverPreview, Keyboard, FormSubmitAndReset, ReadOnly, Disabled, Narrow, Centered, RightToLeft | The stars are clicked or keyed, and fill and change. FormSubmitAndReset sends and resets its form. WholeStars, WithoutClear, and Narrow also switch to touch sizes for a moment. |
| Rating | Chosen, Required, Keyboard, Clearing, Controlled | Stars are chosen. Clearing clicks 6 times. Required sends its form to show the error. |
| RadioGroup | Required, Disabled, Keyboard, Controlled | Options are chosen. Required shows its error. |
| Radio | WithoutVisibleLabel | One click, and a moment at touch sizes. |
| SegmentedControl | Choosing, IconOnly, Keyboard, Controlled | Segments are chosen. IconOnly also switches to touch sizes for a moment. |
| ChipGroup | Controlled, Keyboard, InAForm, HitArea | Chips are chosen. InAForm clicks 5 times. HitArea also switches to touch sizes for a moment. |
| CheckboxGroup | SelectAll, Controlled | Boxes are ticked. |
| FileInput | Multiple, Remove, FormReset | Files are chosen, and removed or reset. |
| NumberField | OutOfRange, BetweenSteps | A stepper is pressed. |
| Input | InAForm | Its form is filled in. |
| TextArea | InAForm | Its form is filled in and sent. |
| NativeSelect | InAForm | An option is chosen and the form sent. |
| Switch | InAForm | The switch is clicked and the form sent. |
| Skeleton | Delay, AllThemes | Restarts, and appears after a delay. |
| Spinner | Delay | Restarts, and appears after a delay. |
| ErrorSummary | OneError | Its form is sent once, and focus moves to the field. |

## Stories that only measure, but flash touch sizes

22 stories. Nothing is clicked, but each switches to touch sizes or compact density for a moment to measure, so the component may flash bigger.

- Button: Sizes, IconOnly
- ButtonLink: Sizes
- Checkbox: WithoutVisibleLabel
- ChipGroup: Wrapping
- ErrorSummary: HitArea
- FileInput: HitAreas
- Input: Sizes
- Meter: States
- NativeSelect: Sizes
- Progress: States
- Radio: States, StackedWithoutVisibleLabels
- Rating: WithoutVisibleLabel, TenStars, HitAreas
- RatingSlider: WithoutVisibleLabel, HitArea
- Segment: IconOnly
- SegmentedControl: Sizes
- Switch: WithoutVisibleLabel
- TextArea: Rows

## Stories that only measure

70 stories. Their play functions only read what's already on screen (sizes, colors, and what's under a point), so nothing visibly happens when you open them. Listed so the count adds up; they likely need no change.

- Badge: States, Wrapping, AllThemes
- Button: Shapes, Narrow, Danger
- ButtonLink: Shapes, Narrow
- Checkbox: LinkInLabel
- Chip: States
- ChipGroup: Narrow
- DatePicker: Sizes, Disabled, ReadOnly, WithoutVisibleLabel, WithoutCssReset
- ErrorSummary: WithoutCssReset, AllThemes
- FileInput: States, Sizes, Accept, Disabled, WithoutVisibleLabel, DropOnRemove, NarrowScreen, WithoutCssReset
- Input: WithIcons
- Meter: Tones, WithDescription, Wrapping, RightToLeft, AllThemes
- NativeSelect: WithoutVisibleLabel, LongOptions, RightToLeft, WithoutCssReset
- NumberField: Sizes, Formats, WithoutSteppers, AtLimits, Disabled, ReadOnly, WithoutVisibleLabel, HitAreas, WithoutCssReset
- Progress: Uploading, Indeterminate, HiddenLabel, Delay, Wrapping, ReducedMotion, RightToLeft, AllThemes
- Rating: WithoutCssReset, Colors
- RatingSlider: ContentSized, Colors
- SegmentedControl: Narrow
- Separator: States, WithoutCssReset, AllThemes
- Skeleton: States, MatchingText, ReducedMotion
- SkeletonItem: AllThemes
- Spinner: States, HiddenLabel, ReducedMotion
- TextArea: Resize, BesideInput
