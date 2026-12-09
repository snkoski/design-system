import { describe, expect, it } from "vitest";
import resolverDocument from "@tokens/tokens.resolver.json";
import { createReader, cssOf, cssValue, toDocument, TokenError, type Token } from "@/tokens/reader";

const realFiles = Object.fromEntries(
  Object.entries(import.meta.glob<unknown>("/tokens/**/*.tokens.json", { eager: true, import: "default" })).map(
    ([path, document]) => [path.replace(/^\/tokens\//, ""), document],
  ),
);

const hsl = (h: number, s: number, l: number) => ({ colorSpace: "hsl", components: [h, s, l] });
const rem = (value: number) => ({ value, unit: "rem" });

/** A small resolver: one base file, and a theme modifier whose dark context adds dark.tokens.json */
function resolverFor(extra: Record<string, unknown> = {}) {
  return {
    version: "2025.10",
    sets: { base: { sources: [{ $ref: "base.tokens.json" }] } },
    modifiers: {
      theme: {
        contexts: { light: [], dark: [{ $ref: "dark.tokens.json" }] },
        default: "light",
      },
    },
    resolutionOrder: [{ $ref: "#/sets/base" }, { $ref: "#/modifiers/theme" }],
    ...extra,
  };
}
const baseFile = {
  color: {
    $type: "color",
    palette: {
      $description: "Primitives.",
      "gray-50": { $value: hsl(0, 0, 98) },
      "gray-900": { $value: hsl(0, 0, 10) },
    },
    ink: { $value: "{color.palette.gray-900}", $description: "Text." },
  },
  space: { $type: "dimension", "space-1": { $value: rem(0.25) } },
};
const darkFile = { color: { ink: { $value: "{color.palette.gray-50}" } } };

/** Reads the small files, with `base` and `dark` replaced where given, and resolves `inputs` */
function read(base: unknown = baseFile, dark: unknown = darkFile, inputs = {}, resolver: unknown = resolverFor()) {
  return createReader(resolver, { "base.tokens.json": base, "dark.tokens.json": dark }).resolve(inputs);
}
const find = (tokens: Token[], name: string) => tokens.find((t) => t.name === name)!;
/** A copy of the base file with one token's value replaced */
const withToken = (group: string, name: string, token: unknown) => ({
  ...baseFile,
  [group]: { ...(baseFile as Record<string, Record<string, unknown>>)[group], [name]: token },
});

describe("the repo's own token files", () => {
  const reader = createReader(resolverDocument, realFiles);

  it("pass every check in every theme and mode", () => {
    expect(() => reader.check()).not.toThrow();
  });

  it("have the modifiers the CSS is built from, with their defaults", () => {
    expect(reader.modifiers.map((m) => [m.name, m.default, m.contexts])).toEqual([
      ["theme", "light", ["light", "dark", "hotdog"]],
      ["pointer", "fine", ["fine", "coarse"]],
      ["density", "comfortable", ["comfortable", "compact"]],
      ["motion", "full", ["full", "reduced"]],
      ["contrast", "standard", ["standard", "more"]],
    ]);
  });

  it("point each theme's semantic colors at its own palette colors", () => {
    expect(find(reader.resolve(), "bg").alias).toBe("color.palette.cream-50");
    expect(find(reader.resolve({ theme: "dark" }), "bg").alias).toBe("color.palette.espresso-900");
    expect(find(reader.resolve({ theme: "hotdog" }), "bg").alias).toBe("color.palette.mustard-400");
  });

  it("keep every primitive in color.palette, and only colors there", () => {
    const palette = reader.resolve().filter((t) => t.group === "color.palette");
    expect(palette.length).toBeGreaterThan(20);
    expect(palette.every((t) => t.type === "color")).toBe(true);
  });

  it("give touch sizes under the coarse pointer and leave the rest alone", () => {
    const fine = reader.resolve();
    const coarse = reader.resolve({ pointer: "coarse" });
    expect(cssOf(find(fine, "target-min"))).toBe("1.5rem");
    expect(cssOf(find(coarse, "target-min"))).toBe("2.75rem");
    expect(cssOf(find(coarse, "control-sm"))).toBe(cssOf(find(fine, "control-sm")));
  });
});

describe("merging files", () => {
  it("replaces a token defined again as a whole, so the later file's value wins and the earlier description goes", () => {
    const ink = find(read(baseFile, darkFile, { theme: "dark" }), "ink");
    expect(ink.alias).toBe("color.palette.gray-50");
    expect(ink.value).toEqual(hsl(0, 0, 98));
    expect(ink.description).toBeUndefined();
    expect(ink.file).toBe("dark.tokens.json");
  });

  it("uses the default context when an input is left out", () => {
    const ink = find(read(), "ink");
    expect(ink.alias).toBe("color.palette.gray-900");
    expect(ink.description).toBe("Text.");
  });

  it("keeps the order tokens were first defined in", () => {
    expect(read(baseFile, darkFile, { theme: "dark" }).map((t) => t.name)).toEqual(["gray-50", "gray-900", "ink", "space-1"]);
  });

  it("merges groups, so a later file can add to one", () => {
    const resolver = resolverFor({
      sets: { base: { sources: [{ $ref: "base.tokens.json" }, { $ref: "dark.tokens.json" }] } },
    });
    const tokens = read(baseFile, { space: { $type: "dimension", "space-2": { $value: rem(0.5) } } }, {}, resolver);
    expect(tokens.map((t) => t.name)).toEqual(["gray-50", "gray-900", "ink", "space-1", "space-2"]);
  });

  it("refuses a token in one file that's a group in another", () => {
    expect(() => read(baseFile, { color: { palette: { $type: "color", $value: hsl(0, 0, 0) } } }, { theme: "dark" })).toThrow(
      /color\.palette is a token here but a group in an earlier file/,
    );
  });
});

describe("types", () => {
  it("takes a token's type from the nearest group", () => {
    expect(find(read(), "gray-50").type).toBe("color");
    expect(find(read(), "space-1").type).toBe("dimension");
  });

  it("takes an untyped alias's type from what it points at", () => {
    const tokens = read({ ...baseFile, other: { "same-space": { $value: "{space.space-1}" } } });
    expect(find(tokens, "same-space").type).toBe("dimension");
    expect(find(tokens, "same-space").value).toEqual(rem(0.25));
  });

  it("fails on a token with no type", () => {
    expect(() => read({ ...baseFile, other: { loose: { $value: 3 } } })).toThrow(/other\.loose: has no \$type/);
  });

  it("fails on an unknown type", () => {
    expect(() => read({ ...baseFile, other: { $type: "colour", x: { $value: 3 } } })).toThrow(/unknown \$type "colour"/);
  });
});

describe("aliases", () => {
  it("follows a chain of aliases to the value", () => {
    const tokens = read(withToken("color", "text", { $value: "{color.ink}" }));
    expect(find(tokens, "text").alias).toBe("color.ink");
    expect(find(tokens, "text").value).toEqual(hsl(0, 0, 10));
  });

  it("fails on an alias to a token that doesn't exist", () => {
    expect(() => read(withToken("color", "text", { $value: "{color.palette.gray-500}" }))).toThrow(
      /points at "\{color\.palette\.gray-500\}", but there's no such token/,
    );
  });

  it("fails on aliases that loop", () => {
    const looped = {
      ...baseFile,
      color: { ...baseFile.color, a: { $value: "{color.b}" }, b: { $value: "{color.a}" } },
    };
    expect(() => read(looped)).toThrow(/loop: color\.a → color\.b → color\.a/);
  });

  it("fails on an alias to a token of another type", () => {
    expect(() => read(withToken("color", "text", { $value: "{space.space-1}" }))).toThrow(
      /a color token can't point at "\{space\.space-1\}", which is a dimension/,
    );
  });

  it("resolves an alias inside a typography style, and checks its type", () => {
    const style = (fontFamily: string) => ({
      ...baseFile,
      font: { $type: "fontFamily", "font-sans": { $value: ["Geist", "sans-serif"] } },
      typography: {
        $type: "typography",
        "text-body": {
          $value: { fontFamily, fontSize: rem(1), fontWeight: 400, letterSpacing: rem(0), lineHeight: 1.6 },
        },
      },
    });
    expect((find(read(style("{font.font-sans}")), "text-body").value as { fontFamily: unknown }).fontFamily).toEqual(["Geist", "sans-serif"]);
    expect(() => read(style("{space.space-1}"))).toThrow(/fontFamily: points at "\{space\.space-1\}", a dimension, where a fontFamily belongs/);
  });

  it("refuses $ref values, which it doesn't support", () => {
    expect(() => read(withToken("color", "text", { $value: { $ref: "#/color/ink/$value" } }))).toThrow(/\$ref values aren't supported/);
  });
});

describe("values", () => {
  it.each([
    ["a hex color", "color", "#ffffff", /Colors are HSL only/],
    ["a color in another space", "color", { colorSpace: "srgb", components: [1, 1, 1] }, /colors are HSL only, but the color space is "srgb"/],
    ["a hue of 360", "color", hsl(360, 50, 50), /hue must be 0 up to 360, got 360/],
    ["a saturation over 100", "color", hsl(10, 101, 50), /saturation must be 0 to 100/],
    ["a lightness below 0", "color", hsl(10, 50, -1), /lightness must be 0 to 100/],
    ["\"none\" in a color", "color", { colorSpace: "hsl", components: ["none", 0, 100] }, /three numbers/],
    ["an alpha over 1", "color", { ...hsl(0, 0, 0), alpha: 2 }, /alpha must be a number from 0 to 1/],
    ["a dimension in em", "dimension", { value: 1, unit: "em" }, /expected a dimension/],
    ["a dimension written as CSS", "dimension", "1rem", /expected a dimension/],
    ["a duration in px", "duration", { value: 1, unit: "px" }, /"ms" or "s"/],
    ["a number written as a string", "number", "1.5", /expected a number/],
    ["an empty font list", "fontFamily", [], /expected a font name/],
    ["a font weight of 0", "fontWeight", 0, /font weight from 1 to 1000/],
    ["a cubic Bézier x over 1", "cubicBezier", [0.2, 0, 1.2, 1], /x values must be 0 to 1/],
    ["a shadow with no spread", "shadow", { color: hsl(0, 0, 0), offsetX: rem(0), offsetY: rem(0), blur: rem(0) }, /spread: expected a dimension/],
    ["typography with no line height", "typography", { fontFamily: "Geist", fontSize: rem(1), fontWeight: 400, letterSpacing: rem(0) }, /typography needs lineHeight/],
  ])("fails on %s", (_, type, value, message) => {
    expect(() => read({ ...baseFile, other: { $type: type, x: { $value: value } } })).toThrow(message);
  });

  it("accepts a font weight keyword and a single shadow or a list of them", () => {
    const shadow = { color: hsl(0, 0, 0), offsetX: rem(0), offsetY: rem(0.25), blur: rem(0.5), spread: rem(0) };
    const tokens = read({
      ...baseFile,
      other: {
        weight: { $type: "fontWeight", $value: "bold" },
        one: { $type: "shadow", $value: shadow },
        two: { $type: "shadow", $value: [shadow, shadow] },
      },
    });
    expect(tokens.map((t) => t.name)).toContain("two");
  });
});

describe("file shape", () => {
  it("fails on a token that's also a group", () => {
    expect(() => read(withToken("space", "space-2", { $value: rem(0.5), inner: { $value: rem(1) } }))).toThrow(
      /a token can't also be a group, but it has "inner" inside it/,
    );
  });

  it("fails on a misspelled property", () => {
    expect(() => read(withToken("space", "space-2", { $value: rem(0.5), $desc: "Half." }))).toThrow(/a token can't have "\$desc"/);
    expect(() => read({ ...baseFile, space: { ...baseFile.space, $typ: "dimension" } })).toThrow(/a group can't have "\$typ"/);
  });

  it("fails on a name with a dot or a brace", () => {
    expect(() => read(withToken("space", "space.2", { $value: rem(0.5) }))).toThrow(/can't contain "\.", "\{", or "\}"/);
  });

  it("fails on something that's neither a token nor a group", () => {
    expect(() => read({ ...baseFile, stray: 4 })).toThrow(/stray must be a token \(with \$value\) or a group/);
  });

  it("fails when two tokens would have the same CSS variable", () => {
    expect(() => read({ ...baseFile, other: { $type: "dimension", "space-1": { $value: rem(1) } } })).toThrow(
      /other\.space-1 and space\.space-1 would both be the CSS variable --space-1/,
    );
  });
});

describe("the resolver", () => {
  it("fails on another format version", () => {
    expect(() => read(baseFile, darkFile, {}, resolverFor({ version: "2025.09" }))).toThrow(/version must be "2025\.10"/);
  });

  it("fails on a modifier with only one context", () => {
    const resolver = resolverFor({ modifiers: { theme: { contexts: { light: [] }, default: "light" } } });
    expect(() => read(baseFile, darkFile, {}, resolver)).toThrow(/needs at least two contexts/);
  });

  it("fails on a default that isn't one of the contexts", () => {
    const resolver = resolverFor({ modifiers: { theme: { contexts: { light: [], dark: [] }, default: "sepia" } } });
    expect(() => read(baseFile, darkFile, {}, resolver)).toThrow(/needs a default, one of light, dark/);
  });

  it("fails on a source file it wasn't given", () => {
    const resolver = resolverFor({ sets: { base: { sources: [{ $ref: "missing.tokens.json" }] } } });
    expect(() => read(baseFile, darkFile, {}, resolver)).toThrow(/there's no token file "missing\.tokens\.json"/);
  });

  it("fails on tokens written inline in the resolver", () => {
    const resolver = resolverFor({ sets: { base: { sources: [{ space: {} }] } } });
    expect(() => read(baseFile, darkFile, {}, resolver)).toThrow(/only \{ "\$ref": "file" \} sources are supported/);
  });

  it("fails on a resolutionOrder entry that names nothing", () => {
    const resolver = resolverFor({ resolutionOrder: [{ $ref: "#/sets/base" }, { $ref: "#/modifiers/mode" }] });
    expect(() => read(baseFile, darkFile, {}, resolver)).toThrow(/there's no modifier "mode"/);
  });

  it("fails on an input for an unknown modifier or context", () => {
    expect(() => read(baseFile, darkFile, { mood: "happy" })).toThrow(/There's no modifier "mood"/);
    expect(() => read(baseFile, darkFile, { theme: "sepia" })).toThrow(/has no context "sepia". Its contexts are light, dark/);
  });

  it("lists the tokens a context sets, in the order its files write them", () => {
    const reader = createReader(resolverFor(), { "base.tokens.json": baseFile, "dark.tokens.json": darkFile });
    expect(reader.contextPaths("theme", "dark")).toEqual(["color.ink"]);
    expect(reader.contextPaths("theme", "light")).toEqual([]);
  });

  it("check() fails when a context adds a token the default doesn't have", () => {
    const dark = { color: { ...darkFile.color, extra: { $value: hsl(0, 0, 50) } } };
    const reader = createReader(resolverFor(), { "base.tokens.json": baseFile, "dark.tokens.json": dark });
    expect(() => reader.resolve({ theme: "dark" })).not.toThrow();
    expect(() => reader.check()).toThrow(/color\.extra is new in theme "dark"/);
  });

  it("check() fails when a context changes a token's type", () => {
    const dark = { color: { ink: { $type: "dimension", $value: rem(1) } } };
    const reader = createReader(resolverFor(), { "base.tokens.json": baseFile, "dark.tokens.json": dark });
    expect(() => reader.check()).toThrow(/color\.ink is a dimension in theme "dark" but a color by default/);
  });

  it("throws TokenError, so scripts can tell a token problem from a bug", () => {
    expect(() => read(baseFile, darkFile, { theme: "sepia" })).toThrow(TokenError);
  });
});

describe("CSS values", () => {
  it.each([
    ["color", hsl(22, 92, 55), "hsl(22 92% 55%)"],
    ["color", { ...hsl(0, 0, 0), alpha: 0.08 }, "hsl(0 0% 0% / 0.08)"],
    ["color", { ...hsl(0, 0, 0), alpha: 1 }, "hsl(0 0% 0%)"],
    ["dimension", rem(0.25), "0.25rem"],
    ["dimension", rem(0), "0rem"],
    ["dimension", { value: 9999, unit: "px" }, "9999px"],
    ["duration", { value: 120, unit: "ms" }, "120ms"],
    ["number", 1.5, "1.5"],
    ["fontWeight", 600, "600"],
    ["fontFamily", ["Geist Variable", "system-ui", "-apple-system", "Segoe UI", "sans-serif"], '"Geist Variable", system-ui, -apple-system, "Segoe UI", sans-serif'],
    ["fontFamily", "Geist", '"Geist"'],
    ["cubicBezier", [0.34, 1.56, 0.64, 1], "cubic-bezier(0.34, 1.56, 0.64, 1)"],
  ] as const)("writes a %s as CSS: %s", (type, value, css) => {
    expect(cssValue(type, value)).toBe(css);
  });

  it("writes shadows with 0 for zero lengths and no zero spread", () => {
    const layer = (x: number, alpha?: number) => ({
      color: { ...hsl(0, 0, 0), ...(alpha ? { alpha } : {}) },
      offsetX: { value: x, unit: "px" },
      offsetY: { value: 4, unit: "px" },
      blur: { value: 12, unit: "px" },
      spread: { value: 0, unit: "px" },
    });
    expect(cssValue("shadow", layer(0, 0.1))).toBe("0 4px 12px hsl(0 0% 0% / 0.1)");
    expect(cssValue("shadow", [layer(2), { ...layer(0), inset: true, spread: { value: 1, unit: "px" } }])).toBe(
      "2px 4px 12px hsl(0 0% 0%), inset 0 4px 12px 1px hsl(0 0% 0%)",
    );
  });

  it("refuses to write a typography style as one value", () => {
    expect(() => cssValue("typography", {})).toThrow(TokenError);
  });

  it("writes an alias as the variable it points at, so the theme still applies", () => {
    expect(cssOf(find(read(), "ink"))).toBe("var(--gray-900)");
    expect(cssOf(find(read(), "gray-900"))).toBe("hsl(0 0% 10%)");
  });
});

describe("toDocument", () => {
  it("writes a plain token file with aliases replaced by values, keeping descriptions from the default", () => {
    const dark = read(baseFile, darkFile, { theme: "dark" });
    const descriptions = new Map(read().map((t) => [t.path, t.description]));
    expect(toDocument(dark, descriptions)).toEqual({
      color: {
        palette: {
          "gray-50": { $type: "color", $value: hsl(0, 0, 98) },
          "gray-900": { $type: "color", $value: hsl(0, 0, 10) },
        },
        ink: { $type: "color", $value: hsl(0, 0, 98), $description: "Text." },
      },
      space: { "space-1": { $type: "dimension", $value: rem(0.25) } },
    });
  });
});
