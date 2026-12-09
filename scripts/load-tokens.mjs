// Loads tokens/tokens.resolver.json and every token file in tokens/, and hands them to the reader in
// src/tokens/reader.ts, which merges and checks them. Every script that needs the tokens starts here.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { createReader } from "../src/tokens/reader.ts";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const tokensDir = join(root, "tokens");
export const resolverFile = "tokens.resolver.json";

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

/** Every *.tokens.json file in tokens/, by its path from tokens/ (themes/dark.tokens.json), parsed. */
export function readTokenFiles() {
  const files = {};
  for (const path of walk(tokensDir).filter((path) => path.endsWith(".tokens.json")).sort()) {
    const name = relative(tokensDir, path).split("\\").join("/");
    try {
      files[name] = JSON.parse(readFileSync(path, "utf8"));
    } catch (error) {
      throw new Error(`tokens/${name} isn't valid JSON: ${error.message}`);
    }
  }
  return files;
}

export function readResolver() {
  return JSON.parse(readFileSync(join(tokensDir, resolverFile), "utf8"));
}

/** The reader for the repo's tokens. */
export function loadTokens() {
  return createReader(readResolver(), readTokenFiles());
}
