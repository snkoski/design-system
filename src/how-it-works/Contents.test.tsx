import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DocsContext } from "@storybook/addon-docs/blocks";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { NAVIGATE_URL } from "storybook/internal/core-events";
import { describe, expect, it, vi } from "vitest";
import { Contents } from "@/how-it-works/Contents";
import { declaration } from "@/how-it-works/sources";

/** A docs page as Storybook renders one: the Markdown's headings straight inside .sbdocs-content, with ids */
function Page() {
  return (
    <div className="sbdocs-content">
      <h1 id="how-it-works">How Checkbox works</h1>
      <p>An introduction.</p>
      <Contents />
      <h2 id="made-of">What it&apos;s made of</h2>
      <h2 id="renders">What it renders</h2>
      <h3 id="ticked">Unticked and ticked</h3>
      <div className="explain">
        <h2 id="demo">A demo&apos;s own heading</h2>
      </div>
      <h3 id="invalid">Invalid, with an error</h3>
      <h2 id="files">The whole files</h2>
      <h3 id="tsx">Checkbox.tsx</h3>
      <h2>A heading with no id</h2>
    </div>
  );
}

function sectionLinks() {
  return screen.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")]);
}

describe("Contents", () => {
  it("is a navigation landmark named On this page", () => {
    render(<Page />);
    expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
  });

  it("links to each section of the page, in order", () => {
    render(<Page />);
    expect(sectionLinks()).toEqual([
      ["What it's made of", "#made-of"],
      ["What it renders", "#renders"],
      ["The whole files", "#files"],
    ]);
  });

  it("leaves out the page title, a demo's headings, and headings with no id", () => {
    render(<Page />);
    expect(screen.getAllByRole("link")).toHaveLength(3);
    expect(screen.queryByRole("link", { name: "How Checkbox works" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "A demo's own heading" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "A heading with no id" })).not.toBeInTheDocument();
  });

  it("gives a button only to the sections that have subsections, named with their count and section", () => {
    render(<Page />);
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "2 subsections in What it renders",
      "1 subsection in The whole files",
    ]);
    expect(screen.getByRole("button", { name: "2 subsections in What it renders" })).toBeInTheDocument();
  });

  it("hides the subsections until their button is pressed", async () => {
    const user = userEvent.setup();
    render(<Page />);
    const button = screen.getByRole("button", { name: "2 subsections in What it renders" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Unticked and ticked" })).not.toBeInTheDocument();

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Unticked and ticked" })).toHaveAttribute("href", "#ticked");
    expect(screen.getByRole("link", { name: "Invalid, with an error" })).toHaveAttribute("href", "#invalid");
    // The other section's subsections stay hidden
    expect(screen.queryByRole("link", { name: "Checkbox.tsx" })).not.toBeInTheDocument();

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "Unticked and ticked" })).not.toBeInTheDocument();
  });

  it("opens subsections with the keyboard, after their section's link in the Tab order", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await user.tab();
    expect(screen.getByRole("link", { name: "What it's made of" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "What it renders" })).toHaveFocus();
    await user.tab();
    const button = screen.getByRole("button", { name: "2 subsections in What it renders" });
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(button).toHaveAttribute("aria-expanded", "true");
    await user.tab();
    expect(screen.getByRole("link", { name: "Unticked and ticked" })).toHaveFocus();
  });

  it("jumps within the docs frame, not Storybook's whole window", () => {
    // Storybook's docs frame has <base target="_parent">, so a link without its own target loads the bare docs page
    // in place of Storybook
    render(<Page />);
    expect(screen.getAllByRole("link")).toHaveLength(3);
    for (const link of screen.getAllByRole("link")) expect(link).toHaveAttribute("target", "_self");
  });

  it("puts the section's #id in Storybook's address bar when a link is clicked", async () => {
    const user = userEvent.setup();
    const emit = vi.fn();
    const docs = { channel: { emit } } as unknown as ComponentProps<typeof DocsContext.Provider>["value"];
    render(
      <DocsContext.Provider value={docs}>
        <Page />
      </DocsContext.Provider>,
    );
    await user.click(screen.getByRole("link", { name: "What it renders" }));
    expect(emit).toHaveBeenCalledExactlyOnceWith(NAVIGATE_URL, "#renders");
  });

  it("still lets the browser follow a link outside Storybook's docs", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await user.click(screen.getByRole("link", { name: "What it renders" }));
    expect(window.location.hash).toBe("#renders");
  });

  it("lists a subsection's #### headings under it, inside the section's subsections", async () => {
    const user = userEvent.setup();
    render(
      <div className="sbdocs-content">
        <Contents />
        <h2 id="functions">Functions</h2>
        <h3 id="in-the-file">In the file</h3>
        <h4 id="checked-date">checkedDate</h4>
        <h4 id="calendar-icon">CalendarIcon</h4>
        <h3 id="inside">Inside the component</h3>
        <h4 id="tidy">tidy</h4>
        <h2 id="files">The whole files</h2>
      </div>,
    );
    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(["Functions", "The whole files"]);
    await user.click(screen.getByRole("button", { name: "2 subsections in Functions" }));
    const inTheFile = screen.getByRole("link", { name: "In the file" }).closest("li")!;
    expect(within(inTheFile).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "#in-the-file",
      "#checked-date",
      "#calendar-icon",
    ]);
    const inside = screen.getByRole("link", { name: "Inside the component" }).closest("li")!;
    expect(within(inside).getAllByRole("link").map((link) => link.textContent)).toEqual(["Inside the component", "tidy"]);
  });

  it("lists nothing when it isn't on a docs page", () => {
    render(<Contents />);
    expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });
});

// Every How it works page starts the same way: its introduction, the contents list, then "What it's made of" with a
// table of its files. The pages are read from disk, as in sources.test.ts.
const src = join(import.meta.dirname, "..");
const pages = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((page) => page.endsWith("HowItWorks.mdx"));
const text = (page: string) => readFileSync(join(src, page), "utf8");

describe("How it works pages", () => {
  it("are found", () => {
    expect(pages.length).toBeGreaterThan(10);
  });

  it.each(pages)("%s has <Contents /> once, before its first section", (page) => {
    expect(text(page).match(/^<Contents \/>$/gm)).toHaveLength(1);
    expect(text(page)).toContain('import { Contents } from "@/how-it-works/Contents";');
    expect(text(page).indexOf("<Contents />")).toBeLessThan(text(page).search(/^## /m));
  });

  it.each(pages)("%s starts with What it's made of, straight after <Contents />, with a table of its files", (page) => {
    const sections = text(page).split(/^## /m);
    expect(text(page)).toContain("<Contents />\n\n## What it's made of\n");
    expect(sections[1]!.startsWith("What it's made of\n")).toBe(true);
    expect(sections[1]).toContain("<th>File</th>");
    // No files table before it, in the introduction
    expect(sections[0]).not.toContain("<table>");
  });

  it.each(pages)("%s has no section numbers, in headings or in references to them", (page) => {
    expect(text(page)).toMatch(/^## /m);
    expect(text(page)).not.toMatch(/^#{2,3} \d+\. /m);
    // A section is linked by its name, [How it looks](#how-it-looks), so adding or moving one can't break it
    expect(text(page)).not.toMatch(/\bsections? \d/i);
  });
});

// A page with a Types section goes through every type its component's code uses: the code of each one its folder
// declares, and a word on each one it imports (from React, Base UI, or src/internal) and each of TypeScript's own
// utility types it uses.
const UTILITIES = [
  "Omit",
  "Pick",
  "Partial",
  "Required",
  "Readonly",
  "Exclude",
  "Extract",
  "Record",
  "NonNullable",
  "ReturnType",
  "Parameters",
  "ComponentProps",
  "ComponentPropsWithoutRef",
  "ComponentPropsWithRef",
];

function typesSection(page: string) {
  const start = text(page).indexOf("\n## Types\n");
  if (start < 0) return undefined;
  const end = text(page).indexOf("\n## ", start + 1);
  return text(page).slice(start, end < 0 ? undefined : end);
}

/** The component's own code: every .ts and .tsx file in the page's folder, but its tests, stories, and index */
function codeFiles(page: string) {
  const folder = dirname(page);
  return readdirSync(join(src, folder))
    .filter((name) => /\.tsx?$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name) && name !== "index.ts")
    .map((name) => ({ path: `${folder}/${name}`, source: readFileSync(join(src, folder, name), "utf8") }));
}

const withTypes = pages.filter((page) => typesSection(page) !== undefined);

describe("How it works pages with a Types section", () => {
  it("include Card's", () => {
    expect(withTypes).toContain(join("components", "Card", "HowItWorks.mdx"));
  });

  it.each(withTypes)("%s shows the code of every type its folder declares", (page) => {
    const declared = codeFiles(page).flatMap(({ path, source }) =>
      [...source.matchAll(/^(?:export\s+)?(?:type|interface)\s+(\w+)/gm)].map(([, name]) => ({ path, name: name! })),
    );
    expect(declared.length).toBeGreaterThan(0);
    for (const { path, name } of declared) expect(typesSection(page)).toContain(`<Code file="${path}" name="${name}" />`);
  });

  it.each(withTypes)("%s explains every type its folder imports, and every TypeScript utility type it uses", (page) => {
    const section = typesSection(page)!;
    const sources = codeFiles(page).map(({ source }) => source);
    const imported = sources.flatMap((source) => [
      ...[...source.matchAll(/import\s+type\s+\{([^}]+)\}/g)].flatMap(([, names]) => names!.split(",")),
      ...[...source.matchAll(/import\s+\{([^}]+)\}/g)].flatMap(([, names]) =>
        names!.split(",").filter((name) => /^\s*type\s/.test(name)),
      ),
    ]);
    const names = imported.map((name) => name.replace(/^\s*type\s+/, "").trim()).filter(Boolean);
    const utilities = UTILITIES.filter((utility) => sources.some((source) => new RegExp(`\\b${utility}<`).test(source)));
    expect(names.length + utilities.length).toBeGreaterThan(0);
    for (const name of [...names, ...utilities]) expect(section).toMatch(new RegExp(`<code>${name}\\b|\`${name}\\b`));
  });
});

// A page with a Functions section goes through every function its component's code calls: an entry (a #### heading)
// for each one its folder declares, at the top level and inside those, and each one it imports from src/internal,
// with its code on the page; a link for the shared pieces, explained once on their own page; and a word on React's.

/** The files in src/internal whose functions are explained on the shared pieces page, not on each component's */
const SHARED = new Set(["cx", "warn", "FieldError", "ErrorIcon", "ReadOnlyNote"]);
const SHARED_PAGE = "?path=/docs/components-shared-pieces--how-it-works";

/** A heading's #id, as Storybook makes it: lower case, spaces as hyphens, punctuation and backticks dropped */
const slug = (heading: string) =>
  heading
    .replace(/`/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
    .replace(/ /g, "-");

function sectionOf(page: string, heading: string) {
  const start = text(page).indexOf(`\n## ${heading}\n`);
  if (start < 0) return undefined;
  const end = text(page).indexOf("\n## ", start + 1);
  return text(page).slice(start, end < 0 ? undefined : end);
}

/** A function declared with `function`, or a constant that's an arrow function */
const functionsIn = (code: string, indented: boolean) => {
  const start = indented ? "^\\s+" : "^(?:export\\s+)?";
  return [
    ...code.matchAll(new RegExp(`${start}(?:async\\s+)?function\\s+(\\w+)`, "gm")),
    ...code.matchAll(new RegExp(`${start}(?:const|let)\\s+(\\w+)\\s*=\\s*(?:async\\s*)?(?:\\([^)]*\\)|[A-Za-z_]\\w*)\\s*(?::[^=]*)?=>`, "gm")),
  ].map(([, name]) => name!);
};

/** The named imports of a file that aren't types: what it imports, and from where */
const importsOf = (source: string) =>
  [...source.matchAll(/^import\s+\{([^}]+)\}\s+from\s+"([^"]+)";/gm)].flatMap(([, names, from]) =>
    names!
      .split(",")
      .map((name) => name.trim())
      .filter((name) => name !== "" && !name.startsWith("type "))
      .map((name) => ({ name: name.split(/\s+as\s+/)[0]!, from: from! })),
  );

const withFunctions = pages.filter((page) => sectionOf(page, "Functions") !== undefined);

describe("How it works pages with a Functions section", () => {
  it("include DatePicker's", () => {
    expect(withFunctions).toContain(join("components", "DatePicker", "HowItWorks.mdx"));
  });

  it.each(withFunctions)("%s has an entry and the code for every function its folder declares, and every one inside them", (page) => {
    const section = sectionOf(page, "Functions")!;
    const entries = codeFiles(page).flatMap(({ path, source }) =>
      functionsIn(source, false).flatMap((name) => [
        { name, code: `<Code file="${path}" name="${name}" />` },
        ...functionsIn(declaration(source, name), true).map((inner) => ({
          name: inner,
          code: `<Code file="${path}" name="${name} > ${inner}" />`,
        })),
      ]),
    );
    // At least the component itself
    expect(entries.length).toBeGreaterThan(0);
    for (const { name, code } of entries) {
      expect(section).toContain(`#### \`${name}\`\n`);
      expect(text(page)).toContain(code);
    }
  });

  it.each(withFunctions)("%s has an entry for every function it imports from src/internal, and names React's", (page) => {
    const section = sectionOf(page, "Functions")!;
    const imports = codeFiles(page).flatMap(({ source }) => importsOf(source));
    const internal = imports.filter(({ from }) => from.startsWith("@/internal/"));
    const react = imports.filter(({ from }) => from === "react" || from === "react-dom");
    expect(internal.length).toBeGreaterThan(0);
    for (const { name, from } of internal) {
      const file = from.replace("@/internal/", "");
      if (SHARED.has(file)) {
        expect(section).toContain(`${SHARED_PAGE}#${slug(name)})`);
      } else {
        expect(section).toContain(`#### \`${name}\`\n`);
        expect(text(page)).toMatch(new RegExp(`<Code file="internal/${file}\\.tsx?" name="${name}" />`));
      }
    }
    for (const { name } of react) expect(section).toMatch(new RegExp(`<code>${name}</code>|\`${name}\``));
  });
});

describe("The shared pieces page", () => {
  const page = join("internal", "HowItWorks.mdx");

  it.each([...SHARED])("has an entry and the code for every function in src/internal/%s", (file) => {
    const path = readdirSync(join(src, "internal")).find((name) => name.replace(/\.tsx?$/, "") === file && !name.includes(".test."))!;
    const names = functionsIn(readFileSync(join(src, "internal", path), "utf8"), false);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(text(page)).toContain(`### \`${name}\`\n`);
      expect(text(page)).toContain(`<Code file="internal/${path}" name="${name}" />`);
    }
  });
});

// Every component's page reads like its docs: how to use it in React, with the JSX and the HTML it renders, then its
// types and its functions, each checked for completeness above.
const componentPages = pages.filter((page) => page.startsWith(`components${page.includes("\\") ? "\\" : "/"}`));

describe("Component pages", () => {
  it("are found, one per component", () => {
    expect(componentPages).toHaveLength(readdirSync(join(src, "components")).length);
  });

  it.each(componentPages)("%s has Using it in React, with a demo, straight after What it's made of", (page) => {
    const headings = [...text(page).matchAll(/^## (.+)$/gm)].map(([, heading]) => heading);
    expect(headings.slice(0, 2)).toEqual(["What it's made of", "Using it in React"]);
    expect(sectionOf(page, "Using it in React")).toContain("<Unstyled>");
  });

  it.each(componentPages)("%s has a Types section and a Functions section", (page) => {
    expect(typesSection(page)).toBeDefined();
    expect(sectionOf(page, "Functions")).toBeDefined();
  });
});
