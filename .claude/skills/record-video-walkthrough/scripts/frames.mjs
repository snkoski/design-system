// Pulls evenly spaced frames out of a recording, with no ffmpeg: Chromium plays the WebM and is screenshotted.
// Usage: node .claude/skills/record-video-walkthrough/scripts/frames.mjs <video.webm> <out folder> [count]
// Prints the video's length in seconds and the frames it wrote.
import { mkdirSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const [video, outDir, count = "6"] = process.argv.slice(2);
if (!video || !outDir) {
  console.error("Usage: frames.mjs <video.webm> <out folder> [count]");
  process.exit(2);
}
const out = resolve(outDir);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
// Opened on its own, a video gets Chromium's media page, whose only element is the <video>.
await page.goto(pathToFileURL(resolve(video)).href);
const length = await page.evaluate(async () => {
  const v = document.querySelector("video");
  v.pause();
  v.controls = false;
  if (v.readyState < 1) await new Promise((done) => (v.onloadedmetadata = done));
  // Recordings often report an endless length until the end has been seeked to.
  if (!Number.isFinite(v.duration)) {
    v.currentTime = 1e9;
    await new Promise((done) => (v.ontimeupdate = done));
  }
  return v.duration;
});
const size = await page.evaluate(() => {
  const v = document.querySelector("video");
  return { width: v.videoWidth, height: v.videoHeight };
});
await page.setViewportSize(size);
const files = [];
for (let i = 0; i < Number(count); i++) {
  const at = Math.min(length - 0.05, (length * (i + 0.5)) / Number(count));
  await page.evaluate(async (t) => {
    const v = document.querySelector("video");
    v.currentTime = t;
    await new Promise((done) => (v.onseeked = done));
  }, at);
  const file = join(out, `${basename(video, ".webm")} ${at.toFixed(1)}s.png`);
  await page.locator("video").screenshot({ path: file });
  files.push(file);
}
console.log(JSON.stringify({ video: resolve(video), seconds: Number(length.toFixed(1)), ...size, frames: files }, null, 2));
await browser.close();
