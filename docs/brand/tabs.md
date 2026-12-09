# Choosing tabs

Tabs show one of a few sections in the same place, one at a time, such as "Overview", "Notes", and "Files" on a job application. Choosing a tab shows its section and hides the others. They save room, but hide most of what's there, and people don't always look past the first tab. See **Industry standards** for how other systems draw theirs.

## Tabs, or something else

- **Headings on one page** often do better than tabs: try the page without them first (GOV.UK). People can scroll, read everything, and find words with find-in-page.
- **Tabs** for two to about six sections of one thing that people look at one at a time and switch between often, where the first section is the one most people need.
- **A segmented control** to switch the view or filter of the same content ("List / Grid", "Monthly / Yearly"), or to choose a value in a form.
- **An accordion** for sections of a long page that people read one or two of, several open at once, findable with find-in-page.
- **Links** for pages with their own URLs. Tabs aren't navigation: they don't change the URL or the back button.
- Not for steps in order (a form's sections, a checkout), or for content people compare side by side.

## Words

- A tab's label is a noun of one or two words, in sentence case, with no period: "Notes", not "View notes".
- Keep labels short enough that the tabs fit on one row. Tabs that don't fit stay on one line and scroll sideways, and the row fades out at the edge that has more. That works, but people miss tabs they can't see, so put the ones most people need first.
- A count can go beside a label with a Badge: "Notes 3". It's read as part of the tab's name.
- A panel can start with a heading that repeats its tab's label, so it still makes sense on its own.

## How they behave

- The row of tabs is one Tab stop, on the selected tab. Left and Right move between tabs and show each one's panel as they go; Home and End go to the first and last. Tab again moves into the panel.
- A row that scrolls has no scrollbar. It starts scrolled so the selected tab is in view, and the arrow keys, or a click, scroll a tab clear of the fade. With a mouse, click a faded tab to show it, or scroll with a trackpad or Shift and the wheel.
- Every panel stays in the page while hidden, so what's typed in its fields is kept when people look at another tab and come back.
- Words in a hidden panel aren't found by the browser's find-in-page (Ctrl+F or Cmd+F).
- Don't split one form across tabs. A required field in a hidden panel stops the browser's own check from sending the form, with nothing to see on the tab in view. A whole form inside one panel is fine.
- Don't disable a tab when you can remove it, or say in its panel why it's empty (GOV.UK). A disabled tab stays reachable with the arrow keys and is announced as unavailable, but can't be chosen.
- Give the row a name for screen readers: an `aria-label` such as "Application", or `aria-labelledby` pointing at a heading above it.
- Tabs need JavaScript to switch. On an Astro page, make them part of an island.

## Layout

- The row and its panels fill the width they're given, with a line under the row and the selected tab underlined. There's no box around the panels: put Tabs in a Card for that.
- A button at the end of the row goes in a wrapper beside the tab list, never inside it.
- Space Tabs from what's around it with Tailwind in the markup.
