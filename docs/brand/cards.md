# Choosing a card

A card is a box that groups content about one thing: a job, a project, a person. It has a title, a short description, actions, the content, and a footer, and shows only the parts that have something in them. See **Industry standards** for how other systems draw theirs.

## When to use a card

- **Use one** for a set of things people compare or scan, each with a few details: saved jobs, projects, contacts. Each card is about one of them.
- **Don't use one** for:
  - page structure, such as a page's header or side panel;
  - a message or alert, such as an error summary;
  - a group of form fields (a fieldset groups those);
  - choosing one of several boxes (a radio group or chip group);
  - rows of data people sort and read across (a table or list);
  - another card's content. Don't put cards inside cards.
- When a border or white space would group the content just as well, leave the card out.

## The parts

| Part | Prop | Use it for |
| --- | --- | --- |
| Title | `title` | What the card is about, in a few words: "Product designer" |
| Description | `description` | One short line under the title, such as a date or a status: "Applied Nov 12, 2026", or a Badge |
| Actions | `actions` | One or two small actions at the end of the title's row, usually a ghost icon-only button that opens a menu |
| Content | children | The body, at body size. Anything longer than a line goes here, not in the description |
| Footer | `footer` | Buttons or details after the content, such as "Edit application" and "Withdraw application" |

## Cards in a list

Cards shown together are a list: render each with `as="li"` inside a `<ul role="list">`, so screen readers say how many there are and can jump between them. The card drops the list's marker by itself. Add `role="list"`, since Safari with VoiceOver stops treating a list without markers as a list.

Lay the list out with Tailwind in the markup, such as `m-0 grid gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3` (`m-0` and `p-0` in case the site's CSS doesn't reset a list's own margin and indent): one column on phones, three from `lg`, with `space-6` between cards (see **Layout**).

## The outer element

| `as` | Use it for |
| --- | --- |
| `div` (default) | A card on its own |
| `li` | A card in a list |
| `article` | A card that makes sense on its own, away from the page, such as a post or a comment |
| `section` | A part of the page with its own title. Screen readers list it as a region, named by the card's title |

## The heading level

The title is a real heading, an `h3` by default, so people using a screen reader can jump from card to card by heading. Set `headingLevel` so no level is skipped: `3` for cards under a section's `<h2>`, `2` for cards straight under the page's `<h1>`. The size stays the same at every level.

## Links

- **A title can hold a link**, to the thing the card is about: `title={<a href="/jobs/42">Product designer</a>}`, or your router's link. It can be the whole title or a word in it ("Product designer at Acme"). It gets a hit area of at least 24px with a mouse and 44px on touch, without moving anything.
- **The whole card isn't a link yet.** Only the title's link goes anywhere. See `docs/revisit.md`.
- **A link in the description** sits inside its words, such as "Posted by Acme". A link on its own, such as "View posting", goes in the footer.
- **Links in the content and footer** are your page's, so they keep the page's link style. The card's own title and description links are `ink` and underlined, like any link in a component's own words.
