// Copied into tmp/recordings/ by the record-video-walkthrough skill; never used from here or committed elsewhere.
// Run it with PORT (a free port) and STORYBOOK_STATIC (the built Storybook's absolute path) set.
import { defineConfig } from "playwright/test";

const port = Number(process.env.PORT);
const staticDir = process.env.STORYBOOK_STATIC;
if (!port || !staticDir) throw new Error("Set PORT and STORYBOOK_STATIC before recording.");

// Captions: each test.step's title at the top left, and each click or key shown for 800 ms.
const show = { actions: { duration: 800 }, test: { level: "step", position: "top-left" } } as const;
const desktop = { width: 1280, height: 800 };
const phone = { width: 390, height: 844 };

export default defineConfig({
  testDir: ".",
  outputDir: "results",
  workers: 1,
  retries: 0,
  timeout: 180_000,
  reporter: "line",
  use: { baseURL: `http://127.0.0.1:${port}`, launchOptions: { slowMo: 400 } },
  projects: [
    // A video's size must match its viewport, or Playwright scales it to fit 800 × 800 and the captions blur.
    { name: "desktop", use: { viewport: desktop, video: { mode: "on", size: desktop, show } } },
    { name: "phone", use: { viewport: phone, hasTouch: true, isMobile: true, video: { mode: "on", size: phone, show } } },
  ],
  webServer: {
    command: `python3 -m http.server ${port} --bind 127.0.0.1 -d "${staticDir}"`,
    url: `http://127.0.0.1:${port}/index.json`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
