---
name: create-screenshot-gallery
description: Use when the user asks for a screenshot gallery of a design-system change, a branch, a pull request, or a Linear issue (SHA-12), or when a pull request changes how something looks. Builds Storybook before and after the change, shoots every story the change affects in light, dark, and hot dog side by side with numbered callouts on what changed, saves them with a gallery note under the worktree's ignored tmp/screenshots folder, and, once the user has seen them, posts them to the pull request with gh pr comment --attach. Not for a video (use record-video-walkthrough) or for checks a story asserts on.
---

# Create screenshot gallery

Shows, in pictures, what a change did to how the system looks: each affected story before and after, in every theme. The output is one PNG per story and a gallery note in `tmp/screenshots/<id>/`, then a comment on the pull request.

`scripts/gallery.mjs` does the shooting and `scripts/build-before.sh` builds the "before" Storybook. Run both from the root of the worktree being shown.

## Gotchas

- **Before is where the branch left `main`, not today's `main`.** `build-before.sh` builds at `git merge-base origin/main HEAD`, so other people's later changes don't show up as this branch's. It builds in a temporary worktree and removes it afterwards; a run is a few minutes the first time and reused after.
- **The after build is this worktree as it is**, uncommitted changes included. Run `pnpm build-storybook` first, after the last change. A stale `storybook-static` shows the wrong "after".
- **Every AllThemes story is compared, not only the changed folder's.** A change to `src/internal/`, `src/styles/`, or `tokens/tokens.json` restyles components the diff never names. `gallery.mjs` keeps only the stories whose pixels changed. A story that changes on its own (a spinner, a relative date) shows as changed every time: leave it out unless the change touches it.
- **A new story has no "before".** Its rows say "Not in the before build". When the change alters a case that already existed but only a new story shows it (tabs that used to wrap, shown by a new Scrolling story), say in the note what it looked like before, and add an existing story that shows the old behavior if there is one.
- **Story ids are the title and name in kebab case**: `Components/Tabs` and `AllThemes` are `components-tabs--all-themes`.
- **The scripts and their output are scratch.** Everything lands in `tmp/`, which git ignores. Never commit a screenshot, and never change a story, a component, or a config to suit a shot.
- **Callouts never cover what they point at.** `gallery.mjs` draws an outline around each element and a numbered badge on its top-left corner, and writes the words in a numbered list under the image, never on top of the shot. Point a callout at the smallest element that shows the change. To show something that's gone, point at what took its place.
- **Ask before posting.** A pull request comment is public. Show the user the gallery first, and post only when they say so.

## 1. Work out what changed

1. **Find the id.** Take a Linear id (`SHA-12`) from the request, else from the branch name (`git branch --show-current`), else use the branch name itself. It prefixes every file.
2. **Read the issue**, if there is one, with Linear's `get_issue`: what it says should change and how it should look.
3. **Read the diff:** `git fetch origin main`, then `git diff --stat origin/main...HEAD` and the CSS and stories it touches. Note which stories show the change beyond AllThemes (a state story, a Foundations page, an experiment's stories), and whether it changes touch sizes, compact density, or forced colors.

## 2. Shoot

1. Build both: `pnpm build-storybook`, then `before=$(.claude/skills/create-screenshot-gallery/scripts/build-before.sh)`.
2. Find what changed:

   ```sh
   node .claude/skills/create-screenshot-gallery/scripts/gallery.mjs --before "$before" --after storybook-static \
     --out tmp/screenshots/<id> --prefix <id> [--stories <story ids>] [--modes coarse,compact,forced]
   ```

   Add `--stories` for the extra stories from step 1.3, and `--modes` for what the change touches: `coarse` (touch), `compact` (density), and `forced` (forced colors) each add a row in the light theme. It prints a manifest: each changed story, its image, and which rows changed. A new component has no "before" and says so.
3. **Open every image** with the Read tool. Drop a story whose change is noise, and add one the change should have touched but didn't show.
4. **Add callouts.** Write `tmp/screenshots/<id>/callouts.json`: for each story, a list of `{ "selector", "text" }`, one per change a reviewer should look at, in reading order. The selector is CSS inside one theme's section (`.tabs__list`, `[role="tab"][aria-selected="true"]`). The text is one sentence that says what changed ("The tabs scroll sideways instead of wrapping onto a second row."). Then run again with `--only <the story ids> --callouts tmp/screenshots/<id>/callouts.json`.
5. Open every image again. Retake any where a callout boxes the wrong element, a badge hides something, or the page hadn't finished loading.

## 3. Write the gallery note

Write `tmp/screenshots/<id>/Screenshot gallery.md`, which is also the pull request comment's body:

```markdown
## Screenshots: <what changed, in a few words>

Before is `main` where this branch started (<short commit>); after is this branch (<short commit>). Every theme is shown; rows marked "No change" are there for comparison.

### Tabs, all themes

![Tabs in light, dark, and hot dog, before and after](./sha-12-01-tabs-all-themes.png)

1. The tabs scroll sideways instead of wrapping onto a second row.
```

One `###` section per image, with its callouts repeated as the list under it, so they can be read without zooming. Link the Linear issue if there is one. Say what you didn't shoot and why, such as a state no story shows.

## 4. Show it, then post it

1. Tell the user where the gallery is (its absolute path), how many images it has, and anything you couldn't show. Ask whether to post it to the pull request.
2. When they say yes, find the pull request with `gh pr view --json number,url` and post from the gallery's folder, so each `![…](./file.png)` in the note matches an attached file and is swapped for the upload:

   ```sh
   cd tmp/screenshots/<id> && gh pr comment <number> --body-file "Screenshot gallery.md" \
     --attach ./sha-12-01-tabs-all-themes.png --attach ./sha-12-02-….png
   ```

   One `--attach` per image, at most 50 per comment. Split a bigger gallery into several comments.
3. Open the comment's URL and check every image shows in place, not as a link or at the end. Report the URL.
