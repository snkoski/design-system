import { Fragment, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";
import * as system from "@/index";

/* Turns the React elements a demo renders back into the JSX that makes them, for "How it works" pages, so the JSX
   shown is always what's on screen, and follows the demo as you change it. */

/** The package's name, as an app imports it */
export const PACKAGE = "design-system";

/** How far a line can run before an element's props go on lines of their own */
const WIDTH = 80;

/** Every component the package exports, by the name an app imports it as. Read from the package's own exports, not
    from the function's name, which a production build shortens. */
const exported = new Map<unknown, string>(
  Object.entries(system)
    .filter(([name, value]) => /^[A-Z]/.test(name) && value != null)
    .map(([name, value]) => [value, name]),
);

const FORWARD_REF = Symbol.for("react.forward_ref");

interface Named {
  name: string;
  /** Where an app imports it from, or undefined for an HTML element or a component it would write itself */
  from?: string;
}

/** An element's name in JSX, and where it's imported from */
function nameOf(type: unknown): Named {
  if (typeof type === "string") return { name: type };
  const system = exported.get(type);
  if (system) return { name: system, from: PACKAGE };
  const component = type as { displayName?: string; name?: string; $$typeof?: symbol };
  // lucide-react's icons are the only components in the demos made with forwardRef: each has its icon's name
  if (component.$$typeof === FORWARD_REF && component.displayName) return { name: component.displayName, from: "lucide-react" };
  return { name: component.displayName || component.name || "Component" };
}

/** What a prop's value looks like in JSX, after `name=` */
function value(prop: unknown, indent: string, imports: Map<string, Set<string>>): string {
  if (typeof prop === "string") return /["\n]/.test(prop) ? `{${JSON.stringify(prop)}}` : `"${prop}"`;
  if (typeof prop === "number" || typeof prop === "boolean" || prop === null) return `{${String(prop)}}`;
  if (typeof prop === "function" || typeof prop === "symbol" || typeof prop === "bigint") return "{…}";
  if (isValidElement(prop)) {
    // On the prop's line if it fits there, otherwise on lines of its own inside the braces, as Prettier writes it
    const inline = element(prop, indent, imports);
    if (!inline.includes("\n")) return `{${inline}}`;
    return `{\n${indent}  ${element(prop, `${indent}  `, imports)}\n${indent}}`;
  }
  return `{${literal(prop, indent, imports)}}`;
}

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/**
 * A value as it would be written in JavaScript: arrays and plain objects as literals, on one line if it fits, otherwise
 * one item a line. Anything that isn't data, such as a function, a ref (`{ current }`), or an element on the page,
 * shows as `…`: it can't be written out, and a ref to an element would loop forever.
 */
function literal(item: unknown, indent: string, imports: Map<string, Set<string>>): string {
  if (typeof item === "string") return JSON.stringify(item);
  if (typeof item === "number" || typeof item === "boolean" || item === null || item === undefined) return String(item);
  if (isValidElement(item)) return element(item, indent, imports);
  const inner = `${indent}  `;
  const fits = (line: string) => !line.includes("\n") && indent.length + line.length + 12 <= WIDTH;
  if (Array.isArray(item)) {
    const inline = `[${item.map((entry) => literal(entry, indent, imports)).join(", ")}]`;
    if (fits(inline)) return inline;
    return `[\n${item.map((entry) => `${inner}${literal(entry, inner, imports)},`).join("\n")}\n${indent}]`;
  }
  // A date-fns locale, which an app imports from the package's second entry point by the name its code gives:
  // "en-GB" is enGB
  const locale = item as { code?: unknown; localize?: unknown; formatLong?: unknown };
  if (typeof locale.code === "string" && locale.localize && locale.formatLong) {
    const name = locale.code.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
    const from = `${PACKAGE}/date-locales`;
    imports.set(from, (imports.get(from) ?? new Set()).add(name));
    return name;
  }
  const prototype = typeof item === "object" ? Object.getPrototypeOf(item) : undefined;
  const plain = prototype === Object.prototype || prototype === null;
  const keys = plain ? Object.keys(item as object) : [];
  if (!plain || (keys.length === 1 && keys[0] === "current")) return "…";
  const entries = Object.entries(item as Record<string, unknown>)
    .filter(([, entry]) => entry !== undefined)
    .map(([key, entry]) => `${IDENTIFIER.test(key) ? key : JSON.stringify(key)}: ${literal(entry, inner, imports)}`);
  if (entries.length === 0) return "{}";
  const inline = `{ ${entries.join(", ")} }`;
  if (fits(inline)) return inline;
  return `{\n${entries.map((entry) => `${inner}${entry},`).join("\n")}\n${indent}}`;
}

/** Text as it would be written between tags */
const text = (words: string) => words.replace(/[{}<>]/g, (character) => `{"${character}"}`);

/** The children that show up in JSX: no booleans, null, or undefined, and arrays and fragments without keys flattened */
function shown(children: ReactNode): ReactNode[] {
  if (children === null || children === undefined || typeof children === "boolean") return [];
  if (Array.isArray(children)) return children.flatMap(shown);
  return [children];
}

/** One element as JSX, at the given indent, on one line if it fits, otherwise over several */
function element(node: ReactElement, indent: string, imports: Map<string, Set<string>>): string {
  const { name, from } = node.type === Fragment ? { name: "" } : nameOf(node.type);
  if (from) imports.set(from, (imports.get(from) ?? new Set()).add(name));
  const { children, ...props } = node.props as Record<string, unknown> & { children?: ReactNode };
  const inner = `${indent}  `;
  const attributes = Object.entries(props)
    .filter(([, prop]) => prop !== undefined)
    .map(([key, prop]) => (prop === true ? key : `${key}=${value(prop, inner, imports)}`));
  const kids = shown(children);
  const printed = kids.map((kid) => (isValidElement(kid) ? element(kid, inner, imports) : text(String(kid))));

  const open = (attributesText: string) => `<${name}${attributesText}`;
  const oneLineAttributes = attributes.map((attribute) => ` ${attribute}`).join("");
  const fits = (line: string) => !line.includes("\n") && indent.length + line.length <= WIDTH;

  if (kids.length === 0) {
    const line = `${open(oneLineAttributes)} />`;
    if (fits(line)) return line;
    return `${open("")}\n${attributes.map((attribute) => `${inner}${attribute}`).join("\n")}\n${indent}/>`;
  }
  // Several children with an element among them get a line each
  const severalElements = kids.length > 1 && kids.some((kid) => isValidElement(kid));
  const line = `${open(oneLineAttributes)}>${printed.join("")}</${name}>`;
  if (fits(line) && !severalElements) return line;
  const head = fits(`${open(oneLineAttributes)}>`)
    ? `${open(oneLineAttributes)}>`
    : `${open("")}\n${attributes.map((attribute) => `${inner}${attribute}`).join("\n")}\n${indent}>`;
  return `${head}\n${printed.map((kid) => `${inner}${kid}`).join("\n")}\n${indent}</${name}>`;
}

/** The JSX for what a demo renders, with the imports it needs above it */
export function toJsx(node: ReactNode) {
  const imports = new Map<string, Set<string>>();
  const body = shown(node)
    .map((kid) => (isValidElement(kid) ? element(kid, "", imports) : text(String(kid))))
    .join("\n");
  const lines = [...imports]
    .sort(([a], [b]) => (a === PACKAGE ? -1 : b === PACKAGE ? 1 : a.localeCompare(b)))
    .map(([from, names]) => `import { ${[...names].sort().join(", ")} } from "${from}";`);
  return lines.length ? `${lines.join("\n")}\n\n${body}` : body;
}
