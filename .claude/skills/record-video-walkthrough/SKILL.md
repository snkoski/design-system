---
name: record-video-walkthrough
description: Use when the user asks to record a video walkthrough of a design-system change, a branch, a pull request, or a Linear issue (SHA-12), or when a pull request changes motion or an interaction. Writes a scratch Playwright walkthrough that drives the changed stories in the built Storybook at a human pace, with a caption for each step, records it as WebM under the worktree's ignored tmp/recordings folder with a note, and, once the user has seen it, posts it to the pull request with gh pr comment --attach. Not for still images (use create-screenshot-gallery).
---

# Record video walkthrough

Shows what a still image can't: motion, hover, focus moving, keys, and a component changing as it's used. A scratch Playwright spec walks through the changed stories slowly, and Playwright records it with each `test.step`'s title captioned on screen. The output is one WebM per test and a note in `tmp/recordings/<id>/`, then a comment on the pull request.

`templates/` holds the Playwright config and a starting spec to copy, and `scripts/frames.mjs` pulls frames out of a recording to check it. Run everything from the root of the worktree being shown.

## Gotchas

- **The walkthrough is scratch.** It's written fresh in `tmp/recordings/` each time, from `templates/`, and never committed. It isn't a test: the stories' `play` functions and the unit tests are the tests. Never change a story, a component, or the repository's config to suit a video.
- **Record from the built Storybook**, after the last change: `pnpm build-storybook` first. The config serves `storybook-static` itself and stops the server when the run ends.
- **Open the story at rest, not its `*Test` twin.** A `play` function runs as soon as a story opens, at full speed, and would race the walkthrough. Hidden `*Test` stories exist to hold the ones that move the page (CLAUDE.md, Testing).
- **`slowMo` slows Playwright, not the page.** It adds 400 ms before each Playwright action. Animations still run at their own speed, so `hold()` after each change lets it finish on camera. Reduced motion is off unless a step turns it on with `page.emulateMedia({ reducedMotion: "reduce" })`.
- **A video's size matches its viewport.** The config sets both, desktop at 1280 × 800 and phone at 390 × 844 with touch. Don't change one without the other, or the captions blur.
- **Captions come from `video.show`**, in Playwright 1.64 or later. Check with `grep -n "show?:" node_modules/playwright/types/test.d.ts`. If it's missing, record without captions and list each step's title and time in the note instead.
- **A story often shows a component more than once.** Scope each locator to one copy, such as `page.getByRole("tablist").first().getByRole("tab", { name: "Overview" })`, or the step fails on two matches.
- **Import from `playwright/test`.** The repository has the `playwright` package, not `@playwright/test`.
- **A failing step is a finding, not a video.** If an `expect` in the walkthrough fails, the component may be wrong: tell the user what failed before recording around it.
- **Ask before posting.** A pull request comment is public. Show the user the videos first, and post only when they say so.

## 1. Plan the walkthrough

1. **Find the id.** Take a Linear id (`SHA-12`) from the request, else from the branch name (`git branch --show-current`), else use the branch name itself.
2. **Read what changed:** the Linear issue if there is one (`get_issue`), then `git fetch origin main` and `git diff --stat origin/main...HEAD` and the stories it touches.
3. **List the walkthroughs.** One test per thing to show, each a few steps a person would take, such as "Hover the second tab", "Press the right arrow", or "Open the menu on a phone". Cover what the change does with a mouse and with the keyboard, and on a phone when it changes touch or small screens. Show hot dog when its press or edges are part of the change. Keep each under about 30 seconds. Tell the user the list before recording if it has more than four tests.

## 2. Record

1. Copy the templates: `mkdir -p tmp/recordings && cp .claude/skills/record-video-walkthrough/templates/* tmp/recordings/`, then rename `walkthrough.spec.ts` to `<id in lower case>.spec.ts` and replace its example test with the walkthroughs from step 1.3. Keep its helpers: `openStory(page, id, theme)`, `setTheme`, and `hold`. Write captions as short sentences in sentence case, saying what the person does or sees. Find elements by role and name, as the tests do. Put an `expect` after each step that checks the state it shows, so a broken step fails instead of recording nothing.
2. Run it, with a free port:

   ```sh
   pnpm build-storybook
   PORT=$(node -e 'const s=require("net").createServer().listen(0,()=>{console.log(s.address().port);s.close()})') \
   STORYBOOK_STATIC="$PWD/storybook-static" \
   pnpm exec playwright test --config tmp/recordings/playwright.config.ts --project desktop
   ```

   Add `--project phone` for the phone walkthroughs, and `-g "<test title>"` to re-record one.
3. Each test leaves `video.webm` in its own folder under `tmp/recordings/results/`. Copy each to `tmp/recordings/<id>/<id>-walkthrough-<two-digit order>-<title in kebab case>.webm`, adding `-phone` for a phone recording: `sha-12-walkthrough-01-tabs-scroll-sideways.webm`. Lower case and hyphens only, so they work as attachments.
4. **Check each video:** `node .claude/skills/record-video-walkthrough/scripts/frames.mjs <video> tmp/recordings/frames` prints its length and writes six frames. Open the frames with the Read tool: the captions are readable, the story had rendered, and each step shows what its caption says. Re-record any that don't.

## 3. Write the note

Write `tmp/recordings/<id>/Video walkthrough.md`, which is also the pull request comment's body:

```markdown
## Video walkthrough: <what changed, in a few words>

Recorded from this branch's Storybook (<short commit>), slowed down, with each step captioned.

1. **Tabs scroll sideways when they don't fit** (desktop, 24 s): open the tabs, Tab to the chosen tab, move along with the arrow keys, then the same in hot dog.
```

One numbered item per video, in the order they're attached, with its title, project, length, and steps. Link the Linear issue if there is one.

## 4. Show it, then post it

1. Tell the user where the videos are (their absolute paths) and each one's length, and ask whether to post them to the pull request. They can open a WebM in a browser; QuickTime doesn't play it.
2. When they say yes, find the pull request with `gh pr view --json number,url` and post from the note's folder, attaching the videos in the note's order:

   ```sh
   cd tmp/recordings/<id> && gh pr comment <number> --body-file "Video walkthrough.md" \
     --attach ./sha-12-walkthrough-01-tabs-scroll-sideways.webm
   ```

   Videos the note doesn't reference are added at the end of the comment, each as a player.
3. Open the comment's URL and check every video plays. GitHub takes WebM through `--attach` and shows it as a player (checked on pull request #43). If a video is ever turned down, convert it to MP4 with ffmpeg (`ffmpeg -v error -y -i in.webm -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart -an out.mp4`) and attach that instead; ffmpeg isn't installed by default, so ask the user before installing it with Homebrew. Report the URL.
