import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Scrollbar thumbs are controls, so they keep 3:1 against the canvas and
 * raised surfaces in both themes (WCAG 1.4.11), and brighten under the
 * pointer, as in Axiom.
 */

const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
const AA_UI = 3;

const palette = Object.fromEntries(
  Array.from(css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6});/gi), ([, name, hex]) => [name, hex.toLowerCase()]),
);

/** The custom properties set in the first block that starts with `selector {`. */
function block(selector: string) {
  const start = css.indexOf(`${selector} {`);
  expect(start, selector).toBeGreaterThanOrEqual(0);
  const body = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries(
    Array.from(body.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/gi), ([, name, value]) => [name, value.trim()]),
  );
}

function hex(value: string): string {
  const reference = /^var\(--color-([a-z0-9-]+)\)$/.exec(value);
  const resolved = reference ? palette[reference[1]] : value;
  expect(resolved, value).toMatch(/^#[0-9a-f]{6}$/);
  return resolved;
}

function luminance(colour: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(colour.slice(at, at + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [high, low] = [luminance(hex(a)), luminance(hex(b))].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

describe.each([
  ["light", block(":root")],
  ["dark", block(":root.dark,\n.dark")],
])("%s theme", (_theme, tokens) => {
  it.each(["--scrollbar-thumb", "--scrollbar-thumb-hover"])(
    "%s is visible against the canvas and raised surfaces",
    (role) => {
      expect(contrast(tokens[role], tokens["--canvas"])).toBeGreaterThanOrEqual(AA_UI);
      expect(contrast(tokens[role], tokens["--raised"])).toBeGreaterThanOrEqual(AA_UI);
    },
  );

  it("a scrollbar thumb brightens under the pointer", () => {
    expect(contrast(tokens["--scrollbar-thumb-hover"], tokens["--canvas"])).toBeGreaterThan(
      contrast(tokens["--scrollbar-thumb"], tokens["--canvas"]),
    );
  });
});
