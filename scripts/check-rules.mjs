// Checks the mechanical rules from CLAUDE.md that are easy to break by accident.
// Run with `pnpm check:rules`. It reads files and prints `file:line rule: message` for each break.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { loadTokens } from "./load-tokens.mjs";

const root = new URL("../", import.meta.url).pathname;
const problems = [];
const report = (file, line, rule, message) =>
  problems.push(`${relative(root, file)}${line ? `:${line}` : ""}  ${rule}: ${message}`);

const read = (file) => readFileSync(file, "utf8");
const listDir = (dir) => (existsSync(dir) ? readdirSync(dir) : []);
const walk = (dir) =>
  listDir(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
// Blank out comments but keep newlines, so line numbers stay right
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, " "));
const lineOf = (text, index) => text.slice(0, index).split("\n").length;
const collapse = (text) => text.replace(/\s+/g, " ").trim();
/** A selector list split on its top-level commas, not the ones inside `:is()`, `:has()`, and the like */
function selectorList(prelude) {
  const selectors = [];
  let depth = 0;
  let current = "";
  for (const char of prelude) {
    if (char === "(") depth++;
    else if (char === ")") depth--;
    if (char === "," && depth === 0) {
      selectors.push(collapse(current));
      current = "";
    } else {
      current += char;
    }
  }
  selectors.push(collapse(current));
  return selectors;
}

/**
 * Every `{ … }` block in comment-stripped CSS, nested ones included (`@layer`, `@media`), with its prelude (the
 * selector or at-rule before the brace, whitespace collapsed) and its own declarations (its body without its
 * nested blocks).
 */
function cssBlocks(css) {
  const blocks = [];
  const open = [];
  let start = 0;
  for (let index = 0; index < css.length; index++) {
    const char = css[index];
    if (char === "{") {
      const block = { prelude: collapse(css.slice(start, index)), start, open: index, close: css.length, children: [] };
      open.at(-1)?.children.push(block);
      open.push(block);
      start = index + 1;
    } else if (char === "}") {
      const block = open.pop();
      if (block) {
        block.close = index;
        blocks.push(block);
      }
      start = index + 1;
    } else if (char === ";") {
      start = index + 1;
    }
  }
  for (const block of blocks) {
    let own = "";
    let from = block.open + 1;
    for (const child of block.children) {
      own += css.slice(from, child.start);
      from = child.close + 1;
    }
    block.own = collapse(own + css.slice(from, block.close));
  }
  return blocks;
}

/**
 * A focus ring may move from a control to the element around it (Tag's × draws its ring around the whole pill).
 * The control's `outline: none` is allowed only when the line directly before it is a comment of its own,
 * `/* focus ring moved to: <selector> *\/`. The selector must contain one of the selectors of the rule the
 * `outline: none` is in (`.tag-list__tag:has(.tag-list__remove:focus-visible)` contains `.tag-list__remove:focus-visible`), so the ring
 * is about that control's focus, and a rule in the same file with exactly that selector in its list must draw the
 * standard ring: `outline: var(--focus-width) solid var(--focus)` and an `outline-offset`.
 */
function ringMovedTo(raw, css, line, index) {
  const marker = raw.split("\n")[line - 2]?.match(/^\s*\/\*\s*focus ring moved to:\s*(.+?)\s*\*\/\s*$/);
  if (!marker) return false;
  const selector = collapse(marker[1]);
  const blocks = cssBlocks(css);
  // The innermost rule around the declaration: the control's own focus rule, such as `.tag-list__remove:focus-visible`
  const own = blocks.filter((block) => block.open < index && index < block.close).sort((a, b) => b.open - a.open)[0];
  if (!own || !selectorList(own.prelude).some((control) => control.includes(":focus") && selector.includes(control))) return false;
  return blocks.some(
    (block) =>
      selectorList(block.prelude).includes(selector) &&
      /(^|[;\s])outline\s*:\s*var\(--focus-width\)\s+solid\s+var\(--focus\)\s*(;|$)/.test(block.own) &&
      /(^|[;\s])outline-offset\s*:/.test(block.own),
  );
}

// The classes Prism (Storybook's code highlighter, and many docs sites') puts on the words of code, besides `token`.
// A component class with one of these names styles every code block too: Tag's first `.tag` drew JSX tags as pills.
const HIGHLIGHTER_CLASSES = new Set(
  `token comment prolog doctype cdata punctuation namespace property tag boolean number constant symbol deleted
  selector attr-name string char builtin inserted operator entity url atrule attr-value keyword function class-name
  regex important variable bold italic parameter interpolation template-string spread script plain-text
  maybe-class-name imports exports module arrow method known-class-name console dom script-punctuation table`.split(/\s+/),
);

// CSS named colors. System colors (Canvas, ButtonText, Highlight, and so on) are not listed, so they're allowed.
const NAMED_COLORS = new Set(
  `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood
  cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray
  darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen
  darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue
  firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew
  hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan
  lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray
  lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue
  mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred
  midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid
  palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple
  rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue
  slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white
  whitesmoke yellow yellowgreen`.split(/\s+/),
);
const COLOR_PROPS = /^(color|background(-color|-image)?|border(-[a-z]+)*|outline(-color)?|fill|stroke|box-shadow|text-shadow|text-decoration(-color)?|caret-color|accent-color|column-rule(-color)?)$/;

// --- 1. Component CSS ---------------------------------------------------------------------------
const definedProps = new Set();
for (const file of [join(root, "src/styles/tokens.css"), join(root, "src/styles/base.css")]) {
  if (existsSync(file)) for (const match of read(file).matchAll(/(--[\w-]+)\s*:/g)) definedProps.add(match[1]);
}
// The Tailwind theme file maps tokens into Tailwind and is generated; its names are valid too
const twTheme = join(root, "src/styles/tailwind-theme.css");
if (existsSync(twTheme)) for (const match of read(twTheme).matchAll(/(--[\w-]+)\s*:/g)) definedProps.add(match[1]);

const tokens = loadTokens().resolve();
// Primitives are the raw palette, the color.palette group
const primitives = tokens.filter((token) => token.group === "color.palette").map((token) => token.name);
// Brand colors belong to the layout around components, never to a component (docs/brand/color.md)
const BRAND_TOKENS = ["brand", "on-brand", "surface-tint", "link", "highlight", "on-highlight"];
// The one exception: a rating's stars have their own tokens with a hue, which only the two rating stylesheets may use
const RATING_TOKENS = ["rating-gold", "rating-brand"];
const RATING_FILES = ["src/components/Rating/rating.css", "src/components/RatingSlider/rating-slider.css"];

const cssFiles = [...walk(join(root, "src/components")), ...walk(join(root, "src/internal"))].filter((file) => file.endsWith(".css"));
// Custom properties a shared stylesheet in src/internal defines (such as --text-field-edge) are valid in every
// component that uses its classes
for (const file of cssFiles.filter((file) => file.includes("/src/internal/"))) {
  for (const match of stripComments(read(file)).matchAll(/(--[\w-]+)\s*:/g)) definedProps.add(match[1]);
}
for (const file of cssFiles) {
  const raw = read(file);
  const css = stripComments(raw);
  const localProps = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]));

  if (!/^\s*@layer\s+components\s*\{/.test(css)) {
    report(file, 1, "layer", "component CSS must be wrapped in `@layer components { ... }`");
  }

  for (const match of css.matchAll(/\.[A-Za-z][\w-]*--[\w-]+/g)) {
    report(file, lineOf(css, match.index), "modifier-class", `${match[0]}: use a data-* attribute for variants, not a modifier class`);
  }
  for (const match of css.matchAll(/sherbet/gi)) {
    report(file, lineOf(css, match.index), "palette-name", "never put the palette name in class names or CSS variables");
  }
  // A class a code highlighter puts on code would style every code block on a page that loads this CSS
  for (const block of cssBlocks(css)) {
    if (block.prelude.startsWith("@")) continue;
    for (const match of block.prelude.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) {
      if (!HIGHLIGHTER_CLASSES.has(match[1])) continue;
      report(
        file,
        lineOf(css, block.open),
        "highlighter-class",
        `.${match[1]}: Prism, the code highlighter in Storybook and many docs sites, puts class="token ${match[1]}" on code, so this rule would style every code block. Name it inside the component's block, such as .tag-list__tag`,
      );
    }
  }
  for (const match of css.matchAll(/!important/g)) {
    report(file, lineOf(css, match.index), "important", "avoid !important; attribute selectors already override cleanly");
  }
  for (const match of css.matchAll(/@media\s*([^{]+)\{/g)) {
    if (/\d\s*px/.test(match[1])) report(file, lineOf(css, match.index), "media-units", "media queries use em, not px");
  }
  for (const match of css.matchAll(/var\(\s*(--[\w-]+)\s*([,)])/g)) {
    const [, name, next] = match;
    if (next === ")" && !definedProps.has(name) && !localProps.has(name)) {
      report(file, lineOf(css, match.index), "unknown-token", `${name} is not defined in tokens.css (typo, or a token to add)`);
    }
  }
  for (const primitive of primitives) {
    for (const match of css.matchAll(new RegExp(`var\\(\\s*--${primitive}\\s*[,)]`, "g"))) {
      report(file, lineOf(css, match.index), "primitive-token", `--${primitive} is a primitive; components use semantic tokens only`);
    }
  }
  for (const brand of BRAND_TOKENS) {
    for (const match of css.matchAll(new RegExp(`var\\(\\s*--${brand}\\s*[,)]`, "g"))) {
      report(file, lineOf(css, match.index), "brand-token", `--${brand} is a brand color for layouts; components are neutral`);
    }
  }
  if (!RATING_FILES.some((allowed) => file.endsWith(allowed))) {
    for (const token of RATING_TOKENS) {
      for (const match of css.matchAll(new RegExp(`var\\(\\s*--${token}\\s*[,)]`, "g"))) {
        report(file, lineOf(css, match.index), "rating-token", `--${token} is only for a rating's stars (Rating and RatingSlider); components are neutral`);
      }
    }
  }

  for (const match of css.matchAll(/([a-z-]+)\s*:\s*([^;{}]+?)\s*(?=;|\})/g)) {
    const [, prop, value] = match;
    if (prop.startsWith("--")) continue;
    const line = lineOf(css, match.index);
    const bare = value.replace(/var\([^)]*\)/g, "");

    if (/#[0-9a-fA-F]{3,8}\b/.test(bare)) report(file, line, "hex-color", `${prop}: hex colors are not allowed; use a semantic token (colors are HSL only)`);
    if (/\b(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch)\(/i.test(bare)) report(file, line, "raw-color", `${prop}: raw color values are not allowed; use a semantic token`);
    if (COLOR_PROPS.test(prop)) {
      for (const word of bare.toLowerCase().match(/[a-z]+/g) ?? []) {
        if (NAMED_COLORS.has(word)) report(file, line, "named-color", `${prop}: "${word}" is a named color; use a semantic token`);
      }
    }
    for (const px of bare.matchAll(/(-?[\d.]+)px/g)) {
      if (Number(px[1]) === 0 || /translate/.test(bare)) continue;
      report(file, line, "px-unit", `${prop}: ${px[0]} — use rem (px is only for borders, focus rings, and shadow offsets, through tokens)`);
    }
    for (const time of bare.matchAll(/(?<![\w.-])([\d.]+)(ms|s)\b/g)) {
      if (Number(time[1]) === 0) continue;
      report(file, line, "raw-duration", `${prop}: ${time[0]} — use a --duration-* token`);
    }
    if (/^outline(-style)?$/.test(prop) && /^(none|0)$/.test(value.trim()) && !ringMovedTo(raw, css, line, match.index)) {
      report(file, line, "focus-outline", "do not remove an outline without replacing it");
    }
  }
}

// --- 2. Component structure ---------------------------------------------------------------------
const stylesIndex = existsSync(join(root, "src/styles/index.css")) ? read(join(root, "src/styles/index.css")) : "";
const packageIndex = existsSync(join(root, "src/index.ts")) ? read(join(root, "src/index.ts")) : "";
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const componentsDir = join(root, "src/components");

for (const name of listDir(componentsDir)) {
  const dir = join(componentsDir, name);
  if (!statSync(dir).isDirectory()) continue;
  const files = listDir(dir);

  const cssName = [kebab(name) + ".css", name.toLowerCase() + ".css"].find((candidate) => files.includes(candidate));
  for (const required of [`${name}.tsx`, `${name}.test.tsx`, `${name}.stories.tsx`, "index.ts"]) {
    if (!files.includes(required)) report(join(dir, required), 0, "missing-file", `every component needs ${required}`);
  }
  if (!cssName) report(join(dir, `${kebab(name)}.css`), 0, "missing-file", "every component needs its CSS file");
  else if (!stylesIndex.includes(`"@/components/${name}/${cssName}"`)) {
    report(join(root, "src/styles/index.css"), 0, "css-import", `import @/components/${name}/${cssName}`);
  }
  if (!packageIndex.includes(`"@/components/${name}"`)) {
    report(join(root, "src/index.ts"), 0, "export", `export @/components/${name}`);
  }

  // A sibling component in the same folder (such as ButtonLink) needs its own tests and stories
  for (const file of files) {
    const sibling = file.match(/^([A-Z]\w*)\.tsx$/);
    if (!sibling || sibling[1] === name) continue;
    for (const required of [`${sibling[1]}.test.tsx`, `${sibling[1]}.stories.tsx`]) {
      if (!files.includes(required)) report(join(dir, required), 0, "missing-file", `${file} needs ${required}`);
    }
  }

  for (const file of files.filter((file) => file.endsWith(".stories.tsx"))) {
    const stories = read(join(dir, file));
    for (const story of ["Playground", "AllThemes"]) {
      if (!new RegExp(`export const ${story}\\b`).test(stories)) {
        report(join(dir, file), 0, "story", `needs a ${story} story`);
      }
    }
  }

  for (const file of files.filter((file) => /\.tsx?$/.test(file) && !/\.(test|stories)\./.test(file))) {
    const source = read(join(dir, file));
    if (/class-variance-authority|\bcva\(/.test(source)) report(join(dir, file), 0, "cva", "do not use cva; variants are data-* attributes");
  }
}

// --- 3. Imports start from an alias ----------------------------------------------------------------
// Every import names its file from src (@/), docs (@docs/), tokens (@tokens/), or tests (@tests/), never with ./ or
// ../, so it reads the same wherever it's written and doesn't break when a file moves. The one exception: a docs page
// (.mdx) attached to its own stories imports them as ./Name.stories, because Storybook only follows a relative path
// there to find the stories it belongs to.
const IMPORT = /(?:\bfrom|\bimport|@import)\s*\(?\s*["'](\.{1,2}\/[^"'\n]*)["']/g;
for (const file of [...walk(join(root, "src")), ...walk(join(root, "tests"))].filter((file) => /\.(ts|tsx|mdx|css)$/.test(file))) {
  const text = read(file);
  for (const match of text.matchAll(IMPORT)) {
    if (file.endsWith(".mdx") && /^\.\/[A-Za-z]+\.stories$/.test(match[1])) continue;
    report(file, lineOf(text, match.index), "relative-import", `${match[1]}: start the path with @/ (src), @docs/, @tokens/, or @tests/`);
  }
}

// --- 4. Palette name in file names ---------------------------------------------------------------
for (const file of [...walk(join(root, "src")), ...walk(join(root, "scripts"))]) {
  if (/sherbet/i.test(file)) report(file, 0, "palette-name", "never put the palette name in file names");
}
if (/sherbet/i.test(JSON.stringify(JSON.parse(read(join(root, "package.json"))).name))) {
  report(join(root, "package.json"), 0, "palette-name", "never put the palette name in the package name");
}
for (const token of tokens) {
  if (/sherbet/i.test(token.path)) report(join(root, "tokens", token.file), 0, "palette-name", `token ${token.path} contains the palette name`);
}
for (const file of walk(join(root, "tokens"))) {
  if (/sherbet/i.test(file)) report(file, 0, "palette-name", "never put the palette name in file names");
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} rule break${problems.length === 1 ? "" : "s"}.`);
  process.exit(1);
}
console.log(`Rules: ${cssFiles.length} component CSS files and ${listDir(componentsDir).length} component folders pass.`);
