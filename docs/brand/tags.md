# Choosing a tag

A tag is a short label for something a person added and can take away: a skill on a profile, a topic on a saved job, or a filter they applied ("Remote"). It shows its words and a × button that removes it. Tags always come in a `TagList`, which lays them out in rows and moves focus after one is removed. See **Industry standards** for how other systems draw theirs.

## Tag, or something else

- **A tag** is something the person added and can take away: skills, topics, recipients, applied filters.
- **A badge** states a fact about an item that the person can't remove from there: a status, a kind, or a count.
- **A chip group** chooses from a fixed set of options. The options not chosen stay on the page.
- **A button** does something, such as "Add skill". It goes beside the list, never inside it.
- A tag's words aren't a link, and pressing them does nothing. Only its × does something.

## Words

- One to three words, in sentence case, as the person entered them or as the option is named: "TypeScript", "Design systems", "Remote".
- Plain text and numbers only. A tag wider than its container wraps into a rounded rectangle, with its × on the first line, but short words look better.
- The × is named "Remove" and the words for screen readers: "Remove TypeScript". Don't add your own name to it.

## Building a list of tags

- Put the list next to the control that adds tags, such as an "Add skill" field, and pass that control as `emptyFocusRef`. When the last tag is removed, focus moves there.
- Name the list for what it holds: `aria-label="Skills"`, or `aria-labelledby` with the id of a visible heading above it. Not the add field's label, which names the field.
- Key each `Tag` by a stable value, such as `key={skill.id}`, never its position in the list. With position keys, React reuses the removed tag's elements for the next tag, so focus stays where it was and a screen reader hears nothing new.
- Keep the list rendered when it's empty. A page that writes `tags.length > 0 && <TagList>` removes the list with its last tag, and nothing is left to move focus.
- The list holds only Tags. Lay out the list itself, and anything beside it, with Tailwind in the markup.
- Leave at least `space-4` (16px, `gap-4`) between the list and the controls around it. On touch, each ×'s hit area reaches about 10px past the list's top and bottom, so a control closer than that could lose taps to it.

## Removing a tag

- `onRemove` asks the page to remove the tag from its data. The tag doesn't remove itself.
- Removing is usually immediate: a tag is easy to add back. If removing loses something hard to get back, ask first in a dialog, and remove the tag after the dialog has closed, when focus is back on the ×. Focus then moves on to the next tag.
- If removing has to wait for a save, keep the tag until it's done. Focus moves on when the tag goes, as long as it's still where the person left it. Until then, pressing × again calls `onRemove` again, so ignore a press for a tag that's already being removed.
- If a save fails, keep the tag and show an error. Nothing moves.

## Focus after a removal

The list moves focus itself, so it never falls to the top of the page:

1. To the next tag's ×.
2. Else, when the last tag in the list went, to the previous tag's ×.
3. Else, when no tags are left, to `emptyFocusRef`.
4. Else to the empty list, which stays one tag tall.

If the person has moved on to something else by the time the tag goes, focus stays where they are.

## Keyboard and screen readers

- Each × is one Tab stop. Enter or Space removes its tag.
- Screen readers hear the list's name and how many tags it holds ("Skills, list, 3 items"), then each tag's words and its button ("Remove TypeScript, button").
- The focus ring goes around the whole pill when its × has focus.
