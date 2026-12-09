// Reads the token files in tokens/, which follow the Design Tokens Community Group's format, version 2025.10
// (https://www.designtokens.org/tr/2025.10/). tokens/tokens.resolver.json says which files make up each theme and
// mode; this merges the files a set of choices selects, resolves aliases, checks everything, and returns a flat list.
//
// Plain TypeScript with no imports, so it runs in three places: the build scripts in scripts/ (Node strips the
// types), the Foundations pages in Storybook, and its own unit tests. Not part of the published package.

/** The key this repo's own data sits under in a token's `$extensions`. */
export const EXTENSION = "com.shawnkoski.design-system";
/** The only format version this reader understands. */
export const VERSION = "2025.10";

export type TokenType =
  | "color"
  | "dimension"
  | "number"
  | "fontFamily"
  | "fontWeight"
  | "duration"
  | "cubicBezier"
  | "shadow"
  | "typography";

/** A color. Colors are HSL only: hue 0 up to 360, saturation and lightness 0 to 100. */
export interface Color {
  colorSpace: "hsl";
  components: [number, number, number];
  alpha?: number;
}
export interface Dimension {
  value: number;
  unit: "px" | "rem";
}
export interface Duration {
  value: number;
  unit: "ms" | "s";
}
export interface ShadowLayer {
  color: Color;
  offsetX: Dimension;
  offsetY: Dimension;
  blur: Dimension;
  spread: Dimension;
  inset?: boolean;
}
export interface Typography {
  fontFamily: string | string[];
  fontSize: Dimension;
  fontWeight: number | string;
  letterSpacing: Dimension;
  lineHeight: number;
}

/** One token after the files are merged and its aliases resolved. */
export interface Token {
  /** Its full path, as an alias names it: `color.palette.cream-50`. */
  path: string;
  /** The last part of the path, which is also its CSS variable's name without `--`: `cream-50`. */
  name: string;
  /** The path of the group it's in: `color.palette`. */
  group: string;
  type: TokenType;
  /** The value with every alias replaced by what it points at. */
  value: unknown;
  /** The value as written, aliases kept. */
  raw: unknown;
  /** The path of the token the whole value points at, when it's an alias: `color.palette.cream-50`. */
  alias?: string;
  description?: string;
  /** The token's whole `$extensions`, if it has any. */
  extensions?: Record<string, unknown>;
  /** The token's own data under {@link EXTENSION}, or an empty object. */
  own: Record<string, unknown>;
  /** The file that defined it, after merging (relative to tokens/). */
  file: string;
}

export interface Modifier {
  name: string;
  description?: string;
  contexts: string[];
  default: string;
  /** The modifier's own data under {@link EXTENSION}, or an empty object. */
  own: Record<string, unknown>;
}

/** Which context to use for each modifier, such as `{ theme: "dark", pointer: "coarse" }`. Left out: its default. */
export type Inputs = Record<string, string>;

export class TokenError extends Error {
  override name = "TokenError";
}

const TYPES = new Set<string>([
  "color",
  "dimension",
  "number",
  "fontFamily",
  "fontWeight",
  "duration",
  "cubicBezier",
  "shadow",
  "typography",
]);
const TOKEN_KEYS = new Set(["$value", "$type", "$description", "$extensions", "$deprecated"]);
const GROUP_KEYS = new Set(["$type", "$description", "$extensions", "$deprecated", "$schema"]);
const FONT_WEIGHTS = new Set([
  "thin", "hairline", "extra-light", "ultra-light", "light", "normal", "regular", "book", "medium", "semi-bold",
  "demi-bold", "bold", "extra-bold", "ultra-bold", "black", "heavy", "extra-black", "ultra-black",
]);
const ALIAS = /^\{([^{}]+)\}$/;

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null && !Array.isArray(value);
function fail(message: string): never {
  throw new TokenError(message);
}

// --- Checking one file --------------------------------------------------------------------------------------------

function checkName(name: string, where: string) {
  if (name.startsWith("$")) fail(`${where}: "${name}" isn't a property the format knows. Check the spelling.`);
  if (/[.{}]/.test(name)) fail(`${where}: the name "${name}" can't contain ".", "{", or "}".`);
}

/** Checks a token file's shape: groups, tokens, names, and the properties each may have. Values are checked later. */
function checkFile(document: unknown, file: string) {
  if (!isObject(document)) fail(`${file}: a token file must be a JSON object.`);
  const walk = (node: Json, path: string[]) => {
    const where = `${file}: ${path.join(".") || "(top level)"}`;
    if ("$value" in node) {
      for (const key of Object.keys(node)) {
        if (TOKEN_KEYS.has(key)) continue;
        if (key.startsWith("$")) fail(`${where}: a token can't have "${key}". Its properties are ${[...TOKEN_KEYS].join(", ")}.`);
        fail(`${where}: a token can't also be a group, but it has "${key}" inside it.`);
      }
      if ("$type" in node && !TYPES.has(String(node.$type))) fail(`${where}: unknown $type "${String(node.$type)}".`);
      if ("$description" in node && typeof node.$description !== "string") fail(`${where}: $description must be a string.`);
      if ("$extensions" in node && !isObject(node.$extensions)) fail(`${where}: $extensions must be an object.`);
      if (isObject(node.$value) && "$ref" in node.$value) {
        fail(`${where}: $ref values aren't supported here. Point at a token with "{group.token}".`);
      }
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith("$")) {
        if (!GROUP_KEYS.has(key)) fail(`${where}: a group can't have "${key}". Its properties are ${[...GROUP_KEYS].join(", ")}.`);
        if (key === "$type" && !TYPES.has(String(child))) fail(`${where}: unknown $type "${String(child)}".`);
        continue;
      }
      checkName(key, where);
      if (!isObject(child)) fail(`${file}: ${[...path, key].join(".")} must be a token (with $value) or a group (an object).`);
      walk(child, [...path, key]);
    }
  };
  walk(document, []);
}

// --- Checking values ----------------------------------------------------------------------------------------------

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

function checkDimension(value: unknown, where: string, units: readonly string[] = ["px", "rem"]) {
  if (!isObject(value) || !isNumber(value.value) || !units.includes(String(value.unit))) {
    fail(`${where}: expected a dimension, { "value": number, "unit": ${units.map((u) => `"${u}"`).join(" or ")} }, got ${JSON.stringify(value)}.`);
  }
}

function checkColor(value: unknown, where: string) {
  if (!isObject(value)) fail(`${where}: expected a color object, got ${JSON.stringify(value)}. Colors are HSL only, written { "colorSpace": "hsl", "components": [H, S, L] }.`);
  const color = value as Json;
  if (color.colorSpace !== "hsl") fail(`${where}: colors are HSL only, but the color space is "${String(color.colorSpace)}".`);
  const parts = color.components;
  if (!Array.isArray(parts) || parts.length !== 3 || !parts.every(isNumber)) {
    fail(`${where}: an HSL color needs three numbers in components, [H, S, L].`);
  }
  const [h, s, l] = parts as number[];
  if (h! < 0 || h! >= 360) fail(`${where}: hue must be 0 up to 360, got ${h}.`);
  if (s! < 0 || s! > 100) fail(`${where}: saturation must be 0 to 100, got ${s}.`);
  if (l! < 0 || l! > 100) fail(`${where}: lightness must be 0 to 100, got ${l}.`);
  if ("alpha" in color && (!isNumber(color.alpha) || color.alpha < 0 || color.alpha > 1)) {
    fail(`${where}: alpha must be a number from 0 to 1.`);
  }
  for (const key of Object.keys(color)) {
    if (!["colorSpace", "components", "alpha", "hex"].includes(key)) fail(`${where}: a color can't have "${key}".`);
  }
}

function checkValue(type: TokenType, value: unknown, where: string) {
  switch (type) {
    case "color":
      return checkColor(value, where);
    case "dimension":
      return checkDimension(value, where);
    case "duration":
      return checkDimension(value, where, ["ms", "s"]);
    case "number":
      if (!isNumber(value)) fail(`${where}: expected a number, got ${JSON.stringify(value)}.`);
      return;
    case "fontFamily":
      if (typeof value === "string" && value) return;
      if (Array.isArray(value) && value.length && value.every((name) => typeof name === "string" && name)) return;
      return fail(`${where}: expected a font name or a list of them, got ${JSON.stringify(value)}.`);
    case "fontWeight":
      if (isNumber(value) && value >= 1 && value <= 1000) return;
      if (typeof value === "string" && FONT_WEIGHTS.has(value)) return;
      return fail(`${where}: expected a font weight from 1 to 1000, or a keyword such as "bold", got ${JSON.stringify(value)}.`);
    case "cubicBezier": {
      if (!Array.isArray(value) || value.length !== 4 || !value.every(isNumber)) {
        fail(`${where}: expected a cubic Bézier, four numbers [x1, y1, x2, y2].`);
      }
      const [x1, , x2] = value as number[];
      if (x1! < 0 || x1! > 1 || x2! < 0 || x2! > 1) fail(`${where}: a cubic Bézier's x values must be 0 to 1.`);
      return;
    }
    case "shadow": {
      const layers = Array.isArray(value) ? value : [value];
      if (!layers.length) fail(`${where}: a shadow needs at least one layer.`);
      layers.forEach((layer, index) => {
        const at = Array.isArray(value) ? `${where} [${index}]` : where;
        if (!isObject(layer)) return fail(`${at}: expected a shadow object.`);
        checkColor(layer.color, `${at} color`);
        for (const key of ["offsetX", "offsetY", "blur", "spread"]) checkDimension(layer[key], `${at} ${key}`);
        if ("inset" in layer && typeof layer.inset !== "boolean") fail(`${at}: inset must be true or false.`);
      });
      return;
    }
    case "typography": {
      if (!isObject(value)) return fail(`${where}: expected a typography object.`);
      for (const [key, part] of Object.entries(TYPOGRAPHY_PARTS)) {
        if (!(key in value)) fail(`${where}: typography needs ${key}.`);
        checkValue(part, value[key], `${where} ${key}`);
      }
      return;
    }
  }
}

/** The type each part of a composite value has, so an alias inside one can be checked. */
const TYPOGRAPHY_PARTS: Record<string, TokenType> = {
  fontFamily: "fontFamily",
  fontSize: "dimension",
  fontWeight: "fontWeight",
  letterSpacing: "dimension",
  lineHeight: "number",
};
const SHADOW_PARTS: Record<string, TokenType> = {
  color: "color",
  offsetX: "dimension",
  offsetY: "dimension",
  blur: "dimension",
  spread: "dimension",
};

// --- The resolver -------------------------------------------------------------------------------------------------

interface Source {
  name: string;
  kind: "set" | "modifier";
}

function readRefs(list: unknown, where: string, files: Record<string, unknown>): string[] {
  if (!Array.isArray(list)) return fail(`${where} must be a list of { "$ref": "file" }.`);
  return list.map((item, index) => {
    if (!isObject(item) || typeof item.$ref !== "string") {
      return fail(`${where} [${index}]: only { "$ref": "file" } sources are supported, not tokens written inline.`);
    }
    if (item.$ref.includes("#")) return fail(`${where} [${index}]: "${item.$ref}" must name a whole token file.`);
    if (!(item.$ref in files)) return fail(`${where} [${index}]: there's no token file "${item.$ref}".`);
    return item.$ref;
  });
}

function ownData(extensions: unknown): Record<string, unknown> {
  if (!isObject(extensions)) return {};
  const own = extensions[EXTENSION];
  return isObject(own) ? own : {};
}

/**
 * Reads a resolver document and the token files it names. `files` maps each file's path relative to the resolver
 * (as its `$ref`s write it) to the parsed JSON. Throws a {@link TokenError} with a clear message on any problem.
 */
export function createReader(resolverDocument: unknown, files: Record<string, unknown>) {
  const doc = resolverDocument;
  if (!isObject(doc)) return fail("The resolver must be a JSON object.");
  if (doc.version !== VERSION) fail(`The resolver's version must be "${VERSION}", got ${JSON.stringify(doc.version)}.`);

  const sets = new Map<string, string[]>();
  for (const [name, set] of Object.entries(isObject(doc.sets) ? doc.sets : {})) {
    if (!isObject(set)) fail(`Set "${name}" must be an object with sources.`);
    sets.set(name, readRefs((set as Json).sources, `Set "${name}" sources`, files));
  }

  const modifiers = new Map<string, Modifier & { files: Map<string, string[]> }>();
  for (const [name, modifier] of Object.entries(isObject(doc.modifiers) ? doc.modifiers : {})) {
    if (!isObject(modifier) || !isObject(modifier.contexts)) return fail(`Modifier "${name}" needs a contexts object.`);
    const contexts = Object.keys(modifier.contexts);
    if (contexts.length < 2) fail(`Modifier "${name}" needs at least two contexts to choose between.`);
    const fallback = modifier.default;
    if (typeof fallback !== "string" || !contexts.includes(fallback)) {
      fail(`Modifier "${name}" needs a default, one of ${contexts.join(", ")}.`);
    }
    const byContext = new Map(
      contexts.map((context) => [
        context,
        readRefs((modifier.contexts as Json)[context], `Modifier "${name}" context "${context}"`, files),
      ]),
    );
    modifiers.set(name, {
      name,
      description: typeof modifier.description === "string" ? modifier.description : undefined,
      contexts,
      default: fallback as string,
      own: ownData(modifier.$extensions),
      files: byContext,
    });
  }

  if (!Array.isArray(doc.resolutionOrder) || !doc.resolutionOrder.length) fail("The resolver needs a resolutionOrder list.");
  const order: Source[] = (doc.resolutionOrder as unknown[]).map((item, index) => {
    const ref = isObject(item) ? item.$ref : undefined;
    const match = typeof ref === "string" ? /^#\/(sets|modifiers)\/(.+)$/.exec(ref) : null;
    if (!match) return fail(`resolutionOrder [${index}] must be { "$ref": "#/sets/<name>" } or { "$ref": "#/modifiers/<name>" }.`);
    const kind = match[1] === "sets" ? "set" : "modifier";
    const name = match[2]!;
    if (!(kind === "set" ? sets.has(name) : modifiers.has(name))) fail(`resolutionOrder [${index}]: there's no ${kind} "${name}".`);
    return { kind, name };
  });

  const used = new Set([...sets.values(), ...[...modifiers.values()].flatMap((m) => [...m.files.values()])].flat());
  for (const file of used) checkFile(files[file], file);

  function filesFor(inputs: Inputs): string[] {
    for (const [name, context] of Object.entries(inputs)) {
      const modifier = modifiers.get(name);
      if (!modifier) fail(`There's no modifier "${name}". The modifiers are ${[...modifiers.keys()].join(", ")}.`);
      if (!modifier!.contexts.includes(context)) {
        fail(`Modifier "${name}" has no context "${context}". Its contexts are ${modifier!.contexts.join(", ")}.`);
      }
    }
    return order.flatMap(({ kind, name }) => {
      if (kind === "set") return sets.get(name)!;
      const modifier = modifiers.get(name)!;
      return modifier.files.get(inputs[name] ?? modifier.default)!;
    });
  }

  /** Every token in the files, in the order it was first defined, with its aliases resolved. */
  function resolve(inputs: Inputs = {}): Token[] {
    // Merge: groups merge, and a token defined again replaces the earlier one as a whole.
    interface Node {
      group: Json;
      children: Map<string, Node | { token: Json; file: string }>;
    }
    const tree: Node = { group: {}, children: new Map() };
    const merge = (into: Node, from: Json, file: string, path: string[]) => {
      for (const [key, value] of Object.entries(from)) {
        if (key.startsWith("$")) {
          into.group[key] = value;
          continue;
        }
        const child = value as Json;
        const existing = into.children.get(key);
        const at = [...path, key].join(".");
        if ("$value" in child) {
          if (existing && "children" in existing) fail(`${file}: ${at} is a token here but a group in an earlier file.`);
          into.children.set(key, { token: child, file });
        } else {
          if (existing && "token" in existing) fail(`${file}: ${at} is a group here but a token in an earlier file.`);
          const node = existing && "children" in existing ? existing : { group: {}, children: new Map() };
          into.children.set(key, node);
          merge(node, child, file, [...path, key]);
        }
      }
    };
    for (const file of filesFor(inputs)) merge(tree, files[file] as Json, file, []);

    // Flatten, with each token's type from itself or the nearest group.
    interface Entry {
      path: string;
      group: string;
      token: Json;
      file: string;
      type?: TokenType;
    }
    const entries = new Map<string, Entry>();
    const walk = (node: Node, path: string[], type: TokenType | undefined) => {
      const groupType = (node.group.$type as TokenType | undefined) ?? type;
      for (const [key, child] of node.children) {
        if ("token" in child) {
          const own = child.token.$type as TokenType | undefined;
          entries.set([...path, key].join("."), {
            path: [...path, key].join("."),
            group: path.join("."),
            token: child.token,
            file: child.file,
            type: own ?? groupType,
          });
        } else walk(child, [...path, key], groupType);
      }
    };
    walk(tree, [], undefined);

    // Resolve aliases, following chains and refusing loops.
    const done = new Map<string, { type: TokenType; value: unknown }>();
    const resolving: string[] = [];
    const resolveToken = (path: string, from: string): { type: TokenType; value: unknown } => {
      const known = done.get(path);
      if (known) return known;
      const entry = entries.get(path);
      if (!entry) return fail(`${from}: points at "{${path}}", but there's no such token.`);
      if (resolving.includes(path)) fail(`Aliases go round in a loop: ${[...resolving, path].join(" → ")}.`);
      resolving.push(path);
      const where = `${entry.file}: ${path}`;
      const raw = entry.token.$value;
      let type = entry.type;
      let value: unknown;
      const alias = typeof raw === "string" ? ALIAS.exec(raw) : null;
      if (alias) {
        const target = resolveToken(alias[1]!, where);
        if (type && type !== target.type) fail(`${where}: a ${type} token can't point at "{${alias[1]}}", which is a ${target.type}.`);
        type = target.type;
        value = target.value;
      } else {
        if (!type) fail(`${where}: has no $type, on itself or a group around it.`);
        value = resolveParts(type!, raw, where);
        checkValue(type!, value, where);
      }
      resolving.pop();
      const result = { type: type!, value };
      done.set(path, result);
      return result;
    };
    // An alias can also stand for one part of a composite value, such as a typography style's fontFamily.
    const resolvePart = (type: TokenType, raw: unknown, where: string) => {
      const alias = typeof raw === "string" ? ALIAS.exec(raw) : null;
      if (!alias) return raw;
      const target = resolveToken(alias[1]!, where);
      if (target.type !== type) fail(`${where}: points at "{${alias[1]}}", a ${target.type}, where a ${type} belongs.`);
      return target.value;
    };
    const resolveParts = (type: TokenType, raw: unknown, where: string): unknown => {
      const parts = type === "typography" ? TYPOGRAPHY_PARTS : type === "shadow" ? SHADOW_PARTS : undefined;
      if (!parts) return raw;
      const one = (layer: unknown) =>
        isObject(layer)
          ? Object.fromEntries(
              Object.entries(layer).map(([key, part]) => [key, parts[key] ? resolvePart(parts[key], part, `${where} ${key}`) : part]),
            )
          : layer;
      return Array.isArray(raw) ? raw.map(one) : one(raw);
    };

    const names = new Map<string, string>();
    return [...entries.values()].map((entry) => {
      const { type, value } = resolveToken(entry.path, entry.path);
      const name = entry.path.split(".").at(-1)!;
      const clash = names.get(name);
      if (clash) fail(`${entry.path} and ${clash} would both be the CSS variable --${name}. Rename one.`);
      names.set(name, entry.path);
      const raw = entry.token.$value;
      const alias = typeof raw === "string" ? ALIAS.exec(raw)?.[1] : undefined;
      const extensions = isObject(entry.token.$extensions) ? entry.token.$extensions : undefined;
      return {
        path: entry.path,
        name,
        group: entry.group,
        type,
        value,
        raw,
        ...(alias ? { alias } : {}),
        ...(typeof entry.token.$description === "string" ? { description: entry.token.$description } : {}),
        ...(extensions ? { extensions } : {}),
        own: ownData(extensions),
        file: entry.file,
      };
    });
  }

  /** The paths of the tokens a modifier's context sets, in the order its files list them. */
  function contextPaths(modifier: string, context: string): string[] {
    const found = modifiers.get(modifier)?.files.get(context);
    if (!found) return fail(`There's no context "${context}" in modifier "${modifier}".`);
    const paths: string[] = [];
    const walk = (node: Json, path: string[]) => {
      for (const [key, child] of Object.entries(node)) {
        if (key.startsWith("$")) continue;
        if ("$value" in (child as Json)) paths.push([...path, key].join("."));
        else walk(child as Json, [...path, key]);
      }
    };
    for (const file of found) walk(files[file] as Json, []);
    return [...new Set(paths)];
  }

  /**
   * Resolves every context of every modifier, the others left at their defaults, and checks that a context only
   * changes tokens the defaults already have, keeping their types. Throws on the first problem.
   */
  function check() {
    const defaults = new Map(resolve().map((token) => [token.path, token]));
    for (const modifier of modifiers.values()) {
      for (const context of modifier.contexts) {
        for (const token of resolve({ [modifier.name]: context })) {
          const base = defaults.get(token.path);
          if (!base) fail(`${token.file}: ${token.path} is new in ${modifier.name} "${context}". A context can only change tokens every context has.`);
          if (base!.type !== token.type) fail(`${token.file}: ${token.path} is a ${token.type} in ${modifier.name} "${context}" but a ${base!.type} by default.`);
        }
      }
    }
  }

  return {
    name: typeof doc.name === "string" ? doc.name : undefined,
    modifiers: [...modifiers.values()].map(({ files: _files, ...modifier }) => modifier as Modifier),
    resolve,
    contextPaths,
    check,
  };
}

export type Reader = ReturnType<typeof createReader>;

// --- Writing values as CSS ----------------------------------------------------------------------------------------

const format = (value: number) => String(value);
/** Font names CSS knows as keywords, which must not be quoted. */
const GENERIC_FAMILIES = new Set([
  "serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-serif", "ui-sans-serif", "ui-monospace",
  "ui-rounded", "math", "emoji", "fangsong", "-apple-system", "BlinkMacSystemFont",
]);

/** A color as CSS: `hsl(22 92% 55%)`, or `hsl(0 0% 0% / 0.08)` with alpha. */
export function cssColor(color: Color): string {
  const [h, s, l] = color.components;
  const alpha = color.alpha === undefined || color.alpha === 1 ? "" : ` / ${format(color.alpha)}`;
  return `hsl(${format(h)} ${format(s)}% ${format(l)}%${alpha})`;
}

/** A resolved value as CSS. Typography has no single CSS value, so it throws for that type. */
export function cssValue(type: TokenType, value: unknown): string {
  switch (type) {
    case "color":
      return cssColor(value as Color);
    case "dimension":
    case "duration": {
      const { value: amount, unit } = value as Dimension | Duration;
      return `${format(amount)}${unit}`;
    }
    case "number":
      return format(value as number);
    case "fontWeight":
      return String(value);
    case "fontFamily":
      return (Array.isArray(value) ? value : [value as string])
        .map((name) => (GENERIC_FAMILIES.has(name) ? name : `"${name}"`))
        .join(", ");
    case "cubicBezier":
      return `cubic-bezier(${(value as number[]).map(format).join(", ")})`;
    case "shadow": {
      // A zero length is written 0, and a zero spread is left out, as people write shadows by hand
      const length = (d: Dimension) => (d.value === 0 ? "0" : `${format(d.value)}${d.unit}`);
      const layers = Array.isArray(value) ? (value as ShadowLayer[]) : [value as ShadowLayer];
      return layers
        .map((layer) =>
          [
            layer.inset ? "inset" : "",
            length(layer.offsetX),
            length(layer.offsetY),
            length(layer.blur),
            layer.spread.value === 0 ? "" : length(layer.spread),
            cssColor(layer.color),
          ]
            .filter(Boolean)
            .join(" "),
        )
        .join(", ");
    }
    case "typography":
      throw new TokenError("A typography style has no single CSS value. Write its parts.");
  }
}

/** A token's value as CSS: `var(--name)` when it points at another token, so themes and modes keep working. */
export function cssOf(token: Token): string {
  return token.alias ? `var(--${token.alias.split(".").at(-1)})` : cssValue(token.type, token.value);
}

/**
 * Turns a resolved list back into one plain token file, with every alias replaced by its value: for tools that
 * don't read resolvers yet. A token whose description was left out by the context that set it keeps the one
 * from `describe`, if given.
 */
export function toDocument(tokens: Token[], describe?: Map<string, string | undefined>): Json {
  const root: Json = {};
  for (const token of tokens) {
    let node = root;
    for (const part of token.path.split(".").slice(0, -1)) {
      node[part] ??= {};
      node = node[part] as Json;
    }
    const description = token.description ?? describe?.get(token.path);
    node[token.name] = {
      $type: token.type,
      $value: token.value,
      ...(description ? { $description: description } : {}),
      ...(token.extensions ? { $extensions: token.extensions } : {}),
    };
  }
  return root;
}
