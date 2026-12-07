import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Guards for the design rules in CLAUDE.md, run over every source file.
 * They keep raw colours inside the token layer, keep surfaces square,
 * keep headings at weight 500, keep emojis out and keep the reference
 * brand out of the build.
 */

const ROOT = join(__dirname, "..", "..");
const SOURCE_DIRS = ["app", "components", "lib", "engine", "db"];
// Lessons and capstones: prose, so only the checks on what they render apply.
const CONTENT_DIRS = ["content"];
const EXTENSIONS = /\.(tsx?|css|mjs)$/;

// Files allowed to hold raw colour values.
const COLOUR_ALLOWLIST = new Set(["app/globals.css", "app/layout.tsx", "app/manifest.ts", "lib/theme.ts"]);

function sourceFiles(dirs: string[]): string[] {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) walk(path);
      else if (EXTENSIONS.test(entry)) files.push(path);
    }
  };
  for (const dir of dirs) walk(join(ROOT, dir));
  return files;
}

const read = (dirs: string[]) =>
  sourceFiles(dirs).map((path) => ({
    path: relative(ROOT, path).split("\\").join("/"),
    text: readFileSync(path, "utf8"),
  }));
const files = read(SOURCE_DIRS);
const content = read(CONTENT_DIRS);

function offenders(pattern: RegExp, skip: (path: string) => boolean = () => false, within = files) {
  return within
    .filter(({ path }) => !skip(path))
    .flatMap(({ path, text }) =>
      text
        .split("\n")
        .map((line, index) => ({ line, index }))
        .filter(({ line }) => pattern.test(line))
        .map(({ index, line }) => `${path}:${index + 1}: ${line.trim()}`),
    );
}

describe("design guard", () => {
  it("finds the source files", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it("keeps raw colour values inside the token layer", () => {
    const rawColour = /#[0-9a-fA-F]{3,8}\b(?![-\w])|\brgba?\(|\bhsla?\(|\boklch\(/;
    expect(offenders(rawColour, (path) => COLOUR_ALLOWLIST.has(path))).toEqual([]);
  });

  it("keeps surfaces square: no radius utilities beyond the tokens", () => {
    const radius = /\brounded(-[trblse]{1,2})?(-(xs|sm|md|lg|xl|2xl|3xl|4xl))?\b(?!-)/;
    const allowed = /\brounded(-[trblse]{1,2})?-(control|full|none|app)\b/;
    const hits = offenders(radius).filter((hit) => !allowed.test(hit) || /\brounded(\s|"|`|$)/.test(hit));
    expect(hits).toEqual([]);
  });

  it("never uses bold weights", () => {
    expect(offenders(/\bfont-(bold|extrabold|black)\b/)).toEqual([]);
    expect(offenders(/\bfont-(bold|extrabold|black)\b/, undefined, content)).toEqual([]);
    // A bare <strong> or <b> takes the browser's bolder weight: give it font-medium.
    expect(offenders(/<(strong|b)>/, undefined, [...files, ...content])).toEqual([]);
  });

  it("contains no emojis", () => {
    // An arrow is a symbol of logic, such as ↔ for "if and only if", not an emoji, unless asked to look like one.
    const emoji = /(?![\u2190-\u21ff](?!\ufe0f))\p{Extended_Pictographic}/u;
    expect(offenders(emoji, undefined, [...files, ...content])).toEqual([]);
  });

  it("ships nothing from the reference brand", () => {
    const brand = /\bRender\b(?!s?\s*(\(|=|:))|Neue Montreal|Roobert|#8A05FF|#9B52FB|#48008C|#2A0052|#C29EFF|#6C35F5/i;
    const hits = offenders(brand).filter((hit) => !/\brender(ed|ing|s)?\b/.test(hit));
    expect(hits).toEqual([]);
  });
});
