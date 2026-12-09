# Choosing a collapsible or accordion

A collapsible is one piece of content hidden under a button, such as "Show salary details". An accordion is a stack of sections, each with a heading that opens and closes it, such as an FAQ. Both hide content until someone asks for it, which saves room but costs a click, and some people never open them. See **Industry standards** for how other systems draw theirs.

## Hide it, or leave it on the page

- **Leave it on the page** if most people need it, if it's short, or if it's an error, a warning, or a step required to finish a task. Headings and a short page do more than hidden sections (GOV.UK).
- **A collapsible** for one or two short, optional pieces under something else: "Show salary details", "See why we ask for this".
- **An accordion** for several sections of a long page that people read one or two of, such as an FAQ or the sections of a long settings page. Not for a series of questions in a form, and not to split up content everyone reads in order.
- **Tabs** to show one of a few sections in the same place, one at a time. See **Choosing tabs**.
- Never put an accordion inside an accordion.

## Words

- A collapsible's button starts with a verb and says what opens, in sentence case with no period: "Show salary details", "See why we ask for this". Its words stay the same while it's open: the chevron shows the state. Give them as `label`.
- An accordion's titles are headings, not button labels: short, in sentence case, with no period, each saying what's in its section, such as a question in an FAQ. Give them as each AccordionItem's `title`, as a Card's heading is its `title`.
- Text only in a button or title. A Badge is fine, but never a link or another button: they can't go inside a button. Put actions in the panel.

## How they behave

- Each section's button is one Tab stop. Enter or Space opens or closes it. There are no arrow keys between sections: the ARIA Authoring Practices removed them in 2026.
- A closed section's content stays in the page, hidden. The browser's find-in-page (Ctrl+F or Cmd+F) searches it and opens the section where it finds a match.
- An accordion lets several sections be open at once. Pass `multiple={false}` to keep one open at a time; opening another then closes it.
- An accordion's titles are real headings, `<h3>` by default, so screen reader users can jump between sections. Set `headingLevel` so no level is skipped.

## Layout

- A collapsible is as wide as its words, and wraps inside its container when they're long. Its content sits under it, set off by a line.
- An accordion fills the width it's given, with lines between its sections. It has no box around it: put it in a Card for that.
- Space them from what's around them with Tailwind in the markup.
