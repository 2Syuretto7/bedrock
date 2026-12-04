"use client";

import { useState } from "react";
import { Choice, Readout, Reading, Slider, Toggle } from "./controls";

/** One term: its coefficient and its kind, "" for a plain number. */
type Term = { c: number; kind: "x" | "y" | "x²" | "" };

const EXPRESSIONS: Record<string, Term[]> = {
  "4x + 3y − x + 5y": [
    { c: 4, kind: "x" },
    { c: 3, kind: "y" },
    { c: -1, kind: "x" },
    { c: 5, kind: "y" },
  ],
  "2x + 7 − 5x + 1": [
    { c: 2, kind: "x" },
    { c: 7, kind: "" },
    { c: -5, kind: "x" },
    { c: 1, kind: "" },
  ],
  "3x² + 2x − x² + 4x": [
    { c: 3, kind: "x²" },
    { c: 2, kind: "x" },
    { c: -1, kind: "x²" },
    { c: 4, kind: "x" },
  ],
};
type Name = keyof typeof EXPRESSIONS;
const NAMES = Object.keys(EXPRESSIONS) as Name[];
const KINDS = ["x²", "x", "y", ""] as const;
const KIND_WORDS: Record<Term["kind"], string> = { "x²": "x² terms", x: "x terms", y: "y terms", "": "numbers" };

const minus = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** A term as written: 1x is x, −1x is −x. With lead false, its sign joins it to the term before. */
function term(t: Term, lead: boolean): string {
  const size = Math.abs(t.c);
  const body = t.kind === "" ? String(size) : `${size === 1 ? "" : size}${t.kind}`;
  if (lead) return t.c < 0 ? `−${body}` : body;
  return t.c < 0 ? ` − ${body}` : ` + ${body}`;
}
const written = (terms: Term[]) => (terms.length === 0 ? "0" : terms.map((t, i) => term(t, i === 0)).join(""));

/** A term's value at x and y. */
const valueOf = (t: Term, x: number, y: number) =>
  t.c * (t.kind === "x" ? x : t.kind === "y" ? y : t.kind === "x²" ? x * x : 1);
const shown = (t: Term, x: number, y: number) => {
  const v = t.kind === "x" ? x : t.kind === "y" ? y : x;
  const put = v < 0 ? `(${minus(v)})` : String(v);
  if (t.kind === "") return String(Math.abs(t.c));
  const times = Math.abs(t.c) === 1 ? "" : `${Math.abs(t.c)} × `;
  return t.kind === "x²" ? `${times}${put}²` : `${times}${put}`;
};
const working = (terms: Term[], x: number, y: number) =>
  terms.map((t, i) => `${i === 0 ? (t.c < 0 ? "−" : "") : t.c < 0 ? " − " : " + "}${shown(t, x, y)}`).join("");

/**
 * Collecting like terms: an expression's terms as tiles, sorted into
 * kinds at the press of a button, each kind added up. Put in numbers for
 * x and y and the long and the short forms always give the same value.
 * Built for the lesson on expressions and like terms.
 */
export function LikeTerms() {
  const [x, setX] = useState(2);
  const [y, setY] = useState(-1);
  const [name, setName] = useState<Name>(NAMES[0]);
  const [sorted, setSorted] = useState(false);
  const terms = EXPRESSIONS[name];
  const usesY = terms.some((t) => t.kind === "y");
  const groups = KINDS.map((kind) => ({ kind, terms: terms.filter((t) => t.kind === kind) })).filter(
    (g) => g.terms.length > 0,
  );
  const collected = groups
    .map((g) => ({ kind: g.kind, c: g.terms.reduce((s, t) => s + t.c, 0) }))
    .filter((t) => t.c !== 0);
  const long = terms.reduce((s, t) => s + valueOf(t, x, y), 0);
  const short = collected.reduce((s, t) => s + valueOf(t, x, y), 0);
  const tiles = sorted
    ? groups.flatMap((g) => g.terms.map((t) => ({ t, key: terms.indexOf(t) })))
    : terms.map((t, key) => ({ t, key }));

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider code label="x" value={x} min={-5} max={5} onChange={setX} display={minus(x)} />
        {usesY ? <Slider code label="y" value={y} min={-5} max={5} onChange={setY} display={minus(y)} /> : null}
      </div>
      <Choice
        label="Expression"
        options={NAMES}
        value={name}
        onChange={(n) => {
          setName(n);
          setSorted(false);
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Toggle on={sorted} onClick={() => setSorted(!sorted)}>
          {sorted ? "Sorted into like terms" : "Sort into like terms"}
        </Toggle>
      </div>
      <ul aria-label="The terms" className="flex flex-wrap gap-2">
        {tiles.map(({ t, key }, i) => {
          const first = !sorted || i === 0 || tiles[i - 1].t.kind !== t.kind;
          return (
            <li
              key={key}
              className={`flex flex-col items-center border border-hairline px-3 py-2 font-mono transition-colors duration-150 ease-standard ${
                sorted && first && i > 0 ? "ml-4" : ""
              } ${t.kind === "x" || t.kind === "x²" ? "bg-raised" : ""}`}
            >
              <span className="text-small text-ink">{term(t, true)}</span>
              <span className="text-mono-label text-ink-faint uppercase">
                {t.kind === "" ? "number" : `${t.kind} term`}
              </span>
            </li>
          );
        })}
      </ul>
      {sorted ? (
        <Readout className="flex flex-col gap-1">
          {groups.map((g) => (
            <Reading key={g.kind} label={KIND_WORDS[g.kind]}>
              {`${written(g.terms)} = ${written([{ kind: g.kind, c: g.terms.reduce((s, t) => s + t.c, 0) }])}`}
            </Reading>
          ))}
          <Reading label="Simplified">{written(collected)}</Reading>
        </Readout>
      ) : null}
      <Readout className="flex flex-col gap-1">
        <Reading label="Long form">{`${working(terms, x, y)} = ${minus(long)}`}</Reading>
        <Reading label="Short form">{`${working(collected, x, y)} = ${minus(short)}`}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {name === "3x² + 2x − x² + 4x"
          ? `x² and x are different kinds of term: at x = ${minus(x)} they are ${x * x} and ${minus(x)}, so they never combine. `
          : ""}
        Both forms give {minus(long)} at these values, and they agree whatever numbers you choose: collecting like terms
        changes how the expression looks, never its value.
      </p>
    </div>
  );
}
