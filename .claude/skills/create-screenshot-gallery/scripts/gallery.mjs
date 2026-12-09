// Before-and-after screenshots of the stories a change affects, for the create-screenshot-gallery skill.
//
//   node .claude/skills/create-screenshot-gallery/scripts/gallery.mjs \
//     --before <storybook-static> --after <storybook-static> --out <folder> --prefix <sha-12 or branch> \
//     [--stories <id>,<id>] [--only <id>,<id>] [--modes coarse,compact,forced] [--callouts <file.json>] [--width 1024]
//
// It serves both builds, opens every AllThemes story (plus any --stories) in each, and shoots every theme's
// section, or #storybook-root once per theme when a story has no sections. A story whose shots differ between the builds, or that only
// the after build has, gets one image: a row per theme and mode, Before on the left and After on the right, with
// numbered callouts on the After shots when --callouts names them. --only skips the search and shoots just those
// stories. It writes the images and manifest.json to --out and prints the manifest.
//
// Callouts file: { "<story id>": [{ "selector": "<CSS selector inside each theme>", "text": "<one sentence>" }] }.
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { chromium } from "playwright";

const args = Object.fromEntries(
  process.argv
    .slice(2)
    .map((arg, i, all) => (arg.startsWith("--") ? [arg.slice(2), all[i + 1]] : null))
    .filter(Boolean),
);
for (const key of ["before", "after", "out", "prefix"]) if (!args[key]) stop(`--${key} is required.`);
const builds = { before: resolve(args.before), after: resolve(args.after) };
for (const [which, dir] of Object.entries(builds))
  if (!existsSync(join(dir, "index.json"))) stop(`No built Storybook in ${dir} (--${which}).`);
const out = resolve(args.out);
mkdirSync(out, { recursive: true });
const list = (value) => (value ? value.split(",").map((s) => s.trim()).filter(Boolean) : []);
const modes = list(args.modes);
const callouts = args.callouts ? JSON.parse(readFileSync(resolve(args.callouts), "utf8")) : {};
const prefix = args.prefix.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const entries = (dir) => JSON.parse(readFileSync(join(dir, "index.json"), "utf8")).entries;
const before = entries(builds.before);
const after = entries(builds.after);
const isStory = (e) => e?.type === "story";
let ids = list(args.only);
if (!ids.length) {
  const allThemes = Object.values(after).filter((e) => isStory(e) && e.id.endsWith("--all-themes")).map((e) => e.id);
  ids = [...new Set([...allThemes, ...list(args.stories)])];
}
const missing = ids.filter((id) => !isStory(after[id]));
if (missing.length) stop(`The after build has no story ${missing.join(", ")}.`);

const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".ico": "image/x-icon" };
async function serve(dir) {
  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, "http://x").pathname)).replace(/^([/\\])+/, "");
    let file = join(dir, path || "index.html");
    if (!file.startsWith(dir + sep) && file !== dir) return response.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file)) return response.writeHead(404).end();
    response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    response.end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return { server, base: `http://127.0.0.1:${server.address().port}` };
}
const servers = { before: await serve(builds.before), after: await serve(builds.after) };
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(args.width ?? 1024), height: 800 }, deviceScaleFactor: 2 });

async function open(which, id) {
  await page.emulateMedia({ forcedColors: "none" });
  await page.goto(`${servers[which].base}/iframe.html?id=${id}&viewMode=story`);
  await page.waitForFunction(
    () => ["finished", "errored", "aborted"].includes(window.__STORYBOOK_PREVIEW__?.storyRenders?.[0]?.phase),
    null,
    { timeout: 20000 },
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
}

/** Every row's shot of one story in one build: { "light": Buffer, "light, touch": Buffer, … }. */
async function shoot(which, id, notes) {
  await open(which, id);
  const themes = await page.locator("section[data-theme]").evaluateAll((all) => [...new Set(all.map((el) => el.dataset.theme))]);
  const scope = (theme) => (theme ? page.locator(`section[data-theme="${theme}"]`).first() : page.locator("#storybook-root"));
  const draw = async (theme) => {
    if (which === "after" && notes?.length) await scope(theme).evaluate(addCallouts, notes);
  };
  const take = async (theme) => {
    await draw(theme);
    const shot = await scope(theme).screenshot({ animations: "disabled" });
    await page.evaluate(() => document.querySelectorAll("[data-gallery-callout]").forEach((el) => el.remove()));
    return shot;
  };
  // A story without theme sections is shot once per theme, switched as Storybook's toolbar does: on <html>.
  const setTheme = (theme) => page.evaluate((value) => (document.documentElement.dataset.theme = value), theme);
  const shots = {};
  if (themes.length) for (const theme of themes) shots[theme] = await take(theme);
  else
    for (const theme of ["light", "dark", "hotdog"]) {
      await setTheme(theme);
      await page.waitForTimeout(150);
      shots[theme] = await take(null);
    }
  const light = themes.includes("light") ? "light" : null;
  if (!themes.length) await setTheme("light");
  for (const mode of modes) {
    const label = { coarse: "touch", compact: "compact", forced: "forced colors" }[mode];
    if (!label) stop(`Unknown mode ${mode}. Use coarse, compact, or forced.`);
    const target = scope(light);
    if (mode === "forced") await page.emulateMedia({ forcedColors: "active" });
    else await target.evaluate((el, [k, v]) => (el.dataset[k] = v), mode === "coarse" ? ["pointer", "coarse"] : ["density", "compact"]);
    await page.waitForTimeout(150);
    shots[`light, ${label}`] = await take(light);
    if (mode === "forced") await page.emulateMedia({ forcedColors: "none" });
    else await target.evaluate((el, k) => delete el.dataset[k], mode === "coarse" ? "pointer" : "density");
  }
  return shots;
}

/** Runs in the page: a numbered badge and an outline on each callout's element, inside this theme's section. */
function addCallouts(root, notes) {
  const style = getComputedStyle(root);
  const color = style.getPropertyValue("--brand").trim() || "hsl(24 95% 45%)";
  const ink = style.getPropertyValue("--on-brand").trim() || "white";
  notes.forEach((note, i) => {
    for (const el of root.querySelectorAll(note.selector)) {
      const box = el.getBoundingClientRect();
      if (!box.width && !box.height) continue;
      const outline = document.createElement("div");
      outline.dataset.galleryCallout = "";
      Object.assign(outline.style, {
        position: "absolute", left: `${box.left + scrollX - 4}px`, top: `${box.top + scrollY - 4}px`,
        width: `${box.width + 8}px`, height: `${box.height + 8}px`, border: `3px solid ${color}`,
        borderRadius: "6px", pointerEvents: "none", zIndex: 2147483646, boxSizing: "border-box",
      });
      const badge = document.createElement("div");
      badge.dataset.galleryCallout = "";
      badge.textContent = String(i + 1);
      Object.assign(badge.style, {
        position: "absolute", left: `${box.left + scrollX - 14}px`, top: `${box.top + scrollY - 14}px`,
        minWidth: "22px", height: "22px", borderRadius: "11px", background: color, color: ink,
        font: "700 13px/22px system-ui, sans-serif", textAlign: "center", pointerEvents: "none", zIndex: 2147483647,
      });
      document.body.append(outline, badge);
    }
  });
}

const manifest = [];
for (const [n, id] of ids.entries()) {
  const entry = after[id];
  const notes = callouts[id];
  const afterShots = await shoot("after", id, notes);
  const beforeShots = isStory(before[id]) ? await shoot("before", id) : null;
  const rows = Object.keys(afterShots);
  const changed = rows.filter((row) => !beforeShots?.[row] || !beforeShots[row].equals(afterShots[row]));
  if (!changed.length && !args.only) continue;
  const title = `${entry.title} › ${entry.name}`;
  const file = `${prefix}-${String(manifest.length + 1).padStart(2, "0")}-${`${entry.title.split("/").pop()} ${entry.name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.png`;
  await compose(join(out, file), title, rows, beforeShots, afterShots, changed, notes);
  manifest.push({ id, title, file, new: !beforeShots, changedRows: changed, callouts: notes ?? [] });
  console.error(`${n + 1}/${ids.length} ${id}: ${!beforeShots ? "new" : `changed (${changed.join("; ")})`}`);
}
writeFileSync(join(out, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(JSON.stringify(manifest, null, 2));
await browser.close();
for (const { server } of Object.values(servers)) server.close();

/** One image per story: a row per theme and mode, Before beside After, and the callouts' legend under it. */
async function compose(path, title, rows, beforeShots, afterShots, changed, notes) {
  const img = (buffer) => (buffer ? `<img src="data:image/png;base64,${buffer.toString("base64")}">` : `<div class="none">Not in the before build</div>`);
  const html = `<!doctype html><meta charset="utf-8"><style>
    body { margin: 0; padding: 24px; font: 15px/1.4 system-ui, sans-serif; color: #1c1c1c; background: #fff; width: max-content; }
    h1 { font-size: 20px; margin: 0 0 16px; }
    table { border-collapse: collapse; }
    th, td { border: 1px solid #c9c9c9; padding: 10px; vertical-align: top; text-align: start; }
    th { background: #f2f2f2; font-weight: 600; }
    td img { display: block; zoom: 0.5; }
    .row { white-space: nowrap; font-weight: 600; }
    .same { color: #666; font-weight: 400; font-size: 13px; }
    .none { color: #666; font-style: italic; padding: 24px; }
    ol { margin: 16px 0 0; padding-inline-start: 24px; max-width: 70em; }
  </style><h1>${escape(title)}</h1><table><tr><th></th><th>Before</th><th>After</th></tr>${rows
    .map(
      (row) =>
        `<tr><td class="row">${escape(row)}${changed.includes(row) ? "" : `<div class="same">No change</div>`}</td><td>${img(beforeShots?.[row])}</td><td>${img(afterShots[row])}</td></tr>`,
    )
    .join("")}</table>${notes?.length ? `<ol>${notes.map((n) => `<li>${escape(n.text)}</li>`).join("")}</ol>` : ""}`;
  const sheet = await browser.newPage({ deviceScaleFactor: 2 });
  await sheet.setContent(html);
  await sheet.screenshot({ path, fullPage: true });
  await sheet.close();
}

function escape(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}
function stop(message) {
  console.error(message);
  process.exit(2);
}
