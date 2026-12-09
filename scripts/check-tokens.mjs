// Checks the token files in tokens/. Run by `pnpm check`, or alone with `pnpm check:tokens`.
//   1. Every token file and the resolver against the Design Tokens Community Group's own JSON Schemas for 2025.10,
//      kept in scripts/schemas/ (from https://www.designtokens.org/schemas/2025.10/), so the check needs no network.
//   2. The reader's own checks (src/tokens/reader.ts), which go further than the schemas: types, aliases, loops,
//      HSL ranges, CSS name clashes, and that a theme or mode only changes tokens every context has.
//   3. That the resolver names every token file, so none is silently left out.
import Ajv from "ajv";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createReader } from "../src/tokens/reader.ts";
import { readResolver, readTokenFiles, resolverFile, root } from "./load-tokens.mjs";

const problems = [];
const schema = (file) => {
  const ajv = new Ajv({ allErrors: true, strict: false });
  // Formats the schemas name for $schema and $ref strings; they don't affect token values
  ajv.addFormat("uri-reference", true);
  ajv.addFormat("json-pointer-uri-fragment", true);
  return ajv.compile(JSON.parse(readFileSync(join(root, "scripts/schemas", file), "utf8")));
};
const describe = (errors) =>
  errors
    .slice(0, 5)
    .map((error) => `    ${error.instancePath || "(top level)"} ${error.message}`)
    .join("\n");

const files = readTokenFiles();
const resolver = readResolver();

const format = schema("format-2025.10.json");
for (const [name, document] of Object.entries(files)) {
  if (!format(document)) problems.push(`tokens/${name} doesn't match the format's schema:\n${describe(format.errors)}`);
}
const resolverSchema = schema("resolver-2025.10.json");
if (!resolverSchema(resolver)) problems.push(`tokens/${resolverFile} doesn't match the resolver's schema:\n${describe(resolverSchema.errors)}`);

try {
  createReader(resolver, files).check();
} catch (error) {
  problems.push(error.name === "TokenError" ? `tokens: ${error.message}` : error.stack);
}

const named = new Set(JSON.stringify(resolver).match(/"\$ref":"[^"#]+"/g)?.map((ref) => ref.slice(8, -1)));
for (const name of Object.keys(files)) {
  if (!named.has(name)) problems.push(`tokens/${name} isn't in ${resolverFile}, so nothing reads it. Add it to a set or a modifier's context.`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Tokens: ${Object.keys(files).length} files and the resolver match the 2025.10 schemas and read cleanly.`);
