// Copied into tmp/recordings/<id>.spec.ts by the record-video-walkthrough skill, then rewritten for the change.
// One test per video, one test.step per caption. Keep the helpers; replace the example test.
import { expect, test, type Page } from "playwright/test";

/** Opens a story at rest, in a theme, and waits until it has rendered and its fonts have loaded. */
async function openStory(page: Page, id: string, theme: "light" | "dark" | "hotdog" = "light") {
  await page.goto(`/iframe.html?id=${id}&viewMode=story`);
  await page.waitForFunction(() =>
    ["finished", "errored", "aborted"].includes(
      (window as { __STORYBOOK_PREVIEW__?: { storyRenders?: { phase?: string }[] } }).__STORYBOOK_PREVIEW__
        ?.storyRenders?.[0]?.phase ?? "",
    ),
  );
  await setTheme(page, theme);
  await page.evaluate(() => document.fonts.ready);
}

/** Switches the theme the way Storybook's toolbar does: data-theme on <html>. */
async function setTheme(page: Page, theme: "light" | "dark" | "hotdog") {
  await page.evaluate((value) => (document.documentElement.dataset.theme = value), theme);
}

/** Holds still long enough to see a state or let an animation finish on camera. */
async function hold(page: Page, ms = 900) {
  await page.waitForTimeout(ms);
}

// Example: replace with the change's own walkthrough.
test("Tabs scroll sideways when they don't fit", async ({ page }) => {
  await test.step("Open the tabs at rest", async () => {
    await openStory(page, "components-tabs--playground");
    await hold(page);
  });
  await test.step("Tab to the chosen tab", async () => {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("tab", { selected: true })).toBeFocused();
    await hold(page);
  });
  await test.step("Move along with the arrow keys", async () => {
    await page.keyboard.press("ArrowRight");
    await hold(page);
  });
  await test.step("The same in hot dog", async () => {
    await setTheme(page, "hotdog");
    await hold(page);
  });
});
