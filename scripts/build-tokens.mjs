// Turns the token files in tokens/ (the Design Tokens format, read through scripts/load-tokens.mjs) into two CSS files:
//   src/styles/tokens.css          every token as a CSS custom property, per theme and mode
//   src/styles/tailwind-theme.css  Tailwind's @theme, limited to spacing, sizing, and layout
// Run with `pnpm tokens`. Both files are generated: edit the token files, not the CSS.
//
// The token files hold the values. This script holds what CSS needs around them, which the format can't say: the
// selectors and media queries each theme and mode applies under, color-scheme, and compact sizes never going below
// target-min.

import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { cssOf, cssValue } from "../src/tokens/reader.ts";
import { loadTokens, root } from "./load-tokens.mjs";

const reader = loadTokens();
reader.check();
const outDir = join(root, "src/styles");
mkdirSync(outDir, { recursive: true });

const modifier = (name) => reader.modifiers.find((m) => m.name === name);
const themes = modifier("theme").contexts;
const [firstTheme] = themes;
const header = "/* Generated from the token files in tokens/ by scripts/build-tokens.mjs. Do not edit by hand. */\n";

const defaults = reader.resolve();
const byPath = (tokens) => new Map(tokens.map((t) => [t.path, t]));
const line = (t, value = cssOf(t)) => `  --${t.name}: ${value};`;
const inGroup = (...groups) => (t) => groups.some((g) => t.group === g || t.group.startsWith(`${g}.`));

// Each theme's color-scheme, so native controls and scrollbars match
const colorScheme = { light: "light", dark: "dark", hotdog: "light" };

// A theme block: the palette (in the first theme only, as it never changes), then every token the theme's files set
const palette = defaults.filter(inGroup("color.palette"));
function themeBlock(theme) {
  const tokens = byPath(reader.resolve({ theme }));
  const lines = theme === firstTheme ? palette.map((t) => line(t)) : [];
  for (const path of reader.contextPaths("theme", theme)) lines.push(line(tokens.get(path)));
  lines.push(`  color-scheme: ${colorScheme[theme] ?? "light"};`);
  return lines.join("\n");
}

// Tokens that don't change with the theme, apart from motion, type styles, and breakpoints, which have their own places
const motion = inGroup("duration", "easing", "motion");
const staticLines = defaults
  .filter((t) => !inGroup("color", "shadow", "typography", "breakpoint")(t) && !motion(t))
  .map((t) => line(t));

// The declarations a mode's context changes, as CSS (a mode file only overrides tokens that exist by default)
function modeLines(name, context, value = cssOf) {
  const tokens = byPath(reader.resolve({ [name]: context }));
  return reader.contextPaths(name, context).map((path) => `\n${line(tokens.get(path), value(tokens.get(path)))}`).join("");
}
// The same tokens at their default values, to undo a mode for a subtree
function defaultLines(name, context) {
  const tokens = byPath(defaults);
  return reader.contextPaths(name, context).map((path) => `\n${line(tokens.get(path))}`).join("");
}

const motionFull = defaults.filter(motion).map((t) => `\n${line(t)}`).join("");
const motionReduced = modeLines("motion", "reduced");

// Pointer and density sizing. A size token's value is for a mouse or trackpad; the touch file replaces it when a
// touch screen is present, and the compact file under compact density, but never below target-min, so a text field
// (which can't have an invisible hit area) stays a full target on a touchscreen laptop.
const pointerCoarse = modeLines("pointer", "coarse");
const pointerFine = defaultLines("pointer", "coarse");
const densityCompact = modeLines("density", "compact", (t) => `max(${cssOf(t)}, var(--target-min))`);
const contrastMore = modeLines("contrast", "more").replace(/\n/g, "\n    ");

// Type styles: a --text-<name> size and a .text-<name> class each. The CSS uses the exact values in $extensions
// where the format can't hold them: a fluid clamp() size, and letter spacing in em.
const typeLines = [];
const typeClasses = [];
for (const t of defaults.filter(inGroup("typography"))) {
  const own = t.own;
  const v = t.value;
  const raw = t.raw;
  typeLines.push(`  --${t.name}: ${own.fontSize ?? cssValue("dimension", v.fontSize)};`);
  const family = typeof raw.fontFamily === "string" && /^\{.+\}$/.test(raw.fontFamily)
    ? `var(--${raw.fontFamily.slice(1, -1).split(".").at(-1)})`
    : cssValue("fontFamily", v.fontFamily);
  const props = [
    `font-family: ${family}`,
    `font-size: var(--${t.name})`,
    `line-height: ${cssValue("number", v.lineHeight)}`,
    `font-weight: ${cssValue("fontWeight", v.fontWeight)}`,
  ];
  const tracking = own.letterSpacing ?? (v.letterSpacing.value === 0 ? undefined : cssValue("dimension", v.letterSpacing));
  if (tracking) props.push(`letter-spacing: ${tracking}`);
  if (own.textTransform) props.push(`text-transform: ${own.textTransform}`);
  if (own.textWrap) props.push(`text-wrap: ${own.textWrap}`);
  typeClasses.push(`  .${t.name} { ${props.join("; ")}; }`);
}

const css = `${header}
@layer theme {
  :root,
  [data-theme="${firstTheme}"] {
${themeBlock(firstTheme)}
  }

  /* With no data-theme, dark follows the visitor's system setting */
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme]) {
${themeBlock("dark").replace(/^/gm, "  ")}
    }
  }
${themes
  .slice(1)
  .map((t) => `\n  [data-theme="${t}"] {\n${themeBlock(t)}\n  }`)
  .join("\n")}

  :root {
${staticLines.join("\n")}
${typeLines.join("\n")}
  }

  /* Motion follows the visitor's system setting. data-motion="full" or "reduced" on any
     element overrides it for that element and everything inside it. */
  :root,
  [data-motion="full"] {${motionFull}
  }

  @media (prefers-reduced-motion: reduce) {
    :root:not([data-motion="full"]) {${motionReduced.replace(/\n/g, "\n  ")}
    }
  }

  [data-motion="reduced"] {${motionReduced}
  }

  /* Touch: bigger targets and controls whenever any touch input exists (any-pointer, so a
     touchscreen laptop counts). data-pointer="coarse" or "fine" overrides it for a subtree. */
  @media (any-pointer: coarse) {
    :root:not([data-pointer="fine"]) {${pointerCoarse.replace(/\n/g, "\n  ")}
    }
  }

  [data-pointer="coarse"] {${pointerCoarse}
  }

  [data-pointer="fine"] {${pointerFine}
  }

  /* Opt-in compact density for data-heavy screens. Controls never get shorter than target-min. */
  [data-density="compact"] {${densityCompact}
  }

  @media (prefers-contrast: more) {
    :root,
    [data-theme] {${contrastMore}
    }
  }
}

@layer base {
${typeClasses.join("\n")}
}
`;
writeFileSync(join(outDir, "tokens.css"), css);

// Breakpoints are stored in rem, as the format has no em, and written in em: in a media query both are the
// browser's default font size, so the result is the same.
const sizeValue = (name) => cssOf(defaults.find((t) => t.path === `size.${name}`));

// Tailwind is for layout only: keep its spacing scale (identical to space-N) and our
// sizes, and switch off its colors, fonts, and shadows so they can't be used by accident.
const tw = `${header}
@theme {
  --color-*: initial;
  --font-*: initial;
  --shadow-*: initial;
  --inset-shadow-*: initial;
  --drop-shadow-*: initial;
  --text-shadow-*: initial;
  --radius-*: initial;
  --text-*: initial;
  --font-weight-*: initial;
  --tracking-*: initial;
  --leading-*: initial;
  --ease-*: initial;
  --animate-*: initial;

  --spacing: 0.25rem;
  --container-measure: ${sizeValue("measure")};
  --container-content: ${sizeValue("content-max")};
${defaults.filter(inGroup("breakpoint")).map((t) => line(t, `${t.value.value}em`)).join("\n")}
}
`;
writeFileSync(join(outDir, "tailwind-theme.css"), tw);

console.log(`Tokens built: ${defaults.length} tokens × ${themes.length} themes → src/styles/tokens.css, src/styles/tailwind-theme.css`);
