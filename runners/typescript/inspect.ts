/**
 * What console.log prints for a value, as Node.js prints it: the browser's
 * own console keeps objects as objects, and Bedrock's shows text. This
 * follows Node's util.inspect with its default options (depth 2, lines of
 * at most 72 characters before an object is broken over several, long lists
 * of short items set in columns), for the values the lessons use, and
 * tests/unit/typescript-runner.test.ts compares the two.
 */

/** How deep an object's own objects are shown before `[Object]`. */
const DEPTH = 2;
/** The most items of a list shown. */
const MOST_ITEMS = 100;
const BREAK_LENGTH = 80;
/** The most levels of objects inside one that is still set on one line. */
const COMPACT = 3;

const isIdentifier = (key: string) => /^[A-Za-z_$][\w$]*$/.test(key);

/** Text in quotes, as Node chooses them: single, unless that would need an escape. */
function quoted(text: string): string {
  const quote = !text.includes("'") ? "'" : !text.includes('"') ? '"' : !text.includes("`") ? "`" : "'";
  const escaped = text
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/\t/g, "\\t")
    .replace(/\r/g, "\\r")
    .replace(/[\x00-\x1f\x7f]/g, (c) => `\\x${c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`);
  return quote + (quote === "'" ? escaped.replace(/'/g, "\\'") : escaped) + quote;
}

type Context = { seen: object[]; indentation: number; deepest: number; circular: Map<object, number> };

function primitive(value: unknown): string {
  if (typeof value === "string") return quoted(value);
  if (typeof value === "bigint") return `${value}n`;
  if (typeof value === "number") return Object.is(value, -0) ? "-0" : String(value);
  if (typeof value === "symbol") return value.toString();
  return String(value);
}

/** Node's columns for a list of more than six short items. */
function inColumns(output: string[], value: unknown[] | null): string[] {
  let total = 0;
  let longest = 0;
  const separator = 2;
  const extra = value && value.length > MOST_ITEMS ? 1 : 0;
  const count = output.length - extra;
  const lengths: number[] = [];
  for (let i = 0; i < count; i++) {
    lengths.push(output[i].length);
    total += output[i].length + separator;
    longest = Math.max(longest, output[i].length);
  }
  const width = longest + separator;
  if (width * 3 >= BREAK_LENGTH || !(total / width > 5 || longest <= 6)) return output;
  const bias = Math.sqrt(width - total / output.length);
  const biased = Math.max(width - 3 - bias, 1);
  const columns = Math.min(
    Math.round(Math.sqrt(2.5 * biased * count) / biased),
    Math.floor((BREAK_LENGTH - 0) / width),
    COMPACT * 4,
    15,
  );
  if (columns <= 1) return output;
  const rows: string[] = [];
  const widths: number[] = [];
  for (let i = 0; i < columns; i++) {
    let widest = 0;
    for (let j = i; j < count; j += columns) widest = Math.max(widest, lengths[j]);
    widths.push(widest + separator);
  }
  const numbers = !!value && value.every((v) => typeof v === "number" || typeof v === "bigint");
  for (let i = 0; i < count; i += columns) {
    const end = Math.min(i + columns, count);
    let row = "";
    let j = i;
    for (; j < end - 1; j++) {
      const cell = `${output[j]}, `;
      row += numbers ? cell.padStart(widths[j - i]) : cell.padEnd(widths[j - i]);
    }
    row += numbers ? output[j].padStart(widths[j - i] - separator) : output[j];
    rows.push(row);
  }
  if (extra) rows.push(output[count]);
  return rows;
}

/** The parts of an object on one line if they fit, or one to a line. */
function joined(
  ctx: Context,
  output: string[],
  base: string,
  open: string,
  close: string,
  list: unknown[] | null,
  level: number,
) {
  const entries = output.length;
  const parts = list && entries > 6 ? inColumns(output, list) : output;
  const start = parts.length + ctx.indentation + open.length + base.length + 10;
  if (ctx.deepest - level < COMPACT && entries === parts.length) {
    const total = parts.reduce((sum, part) => sum + part.length, parts.length + start);
    if (total + parts.length <= BREAK_LENGTH && !parts.some((part) => part.includes("\n")))
      return `${base ? `${base} ` : ""}${open} ${parts.join(", ")} ${close}`;
  }
  const indent = `\n${" ".repeat(ctx.indentation)}`;
  return `${base ? `${base} ` : ""}${open}${indent}  ${parts.join(`,${indent}  `)}${indent}${close}`;
}

function className(value: object): string | null {
  const proto = Object.getPrototypeOf(value) as { constructor?: { name?: string } } | null;
  return proto === null ? null : (proto.constructor?.name ?? "Object");
}

/** An error as Node shows it: its stack, or without one its name and message. */
export function errorText(error: Error): string {
  const head = error.message ? `${error.name}: ${error.message}` : error.name;
  return `[${head}]`;
}

function show(ctx: Context, value: unknown, level: number): string {
  if ((typeof value !== "object" && typeof value !== "function") || value === null) return primitive(value);
  if (ctx.seen.includes(value)) {
    if (!ctx.circular.has(value)) ctx.circular.set(value, ctx.circular.size + 1);
    return `[Circular *${ctx.circular.get(value)}]`;
  }
  const name = className(value);
  const keys: PropertyKey[] = [
    ...Object.keys(value),
    ...Object.getOwnPropertySymbols(value).filter((s) => Object.prototype.propertyIsEnumerable.call(value, s)),
  ];
  let base = "";
  let open = "{";
  let close = "}";
  let list: unknown[] | null = null;
  let own = keys;
  let parts: ((inner: Context) => string)[] = [];
  const named = (kind: string) => (name === null ? `[${kind}: null prototype]` : name);

  if (Array.isArray(value)) {
    list = value;
    open = name === "Array" ? "[" : `${named("Array")}(${value.length}) [`;
    close = "]";
    own = keys.filter((k) => typeof k !== "string" || !/^\d+$/.test(k));
    const items = value;
    for (let i = 0; i < Math.min(items.length, MOST_ITEMS); i++) {
      if (!(i in items)) {
        let holes = 1;
        while (i + holes < items.length && !(i + holes in items)) holes++;
        parts.push(() => `<${holes} empty item${holes === 1 ? "" : "s"}>`);
        i += holes - 1;
      } else parts.push((c) => show(c, items[i], level + 1));
    }
    const more = items.length - MOST_ITEMS;
    if (more > 0) parts.push(() => `... ${more} more item${more === 1 ? "" : "s"}`);
    if (parts.length === 0 && own.length === 0) return `${open}]`;
  } else if (value instanceof Map) {
    open = `${named("Map")}(${value.size}) {`;
    parts = [...value].map(
      ([k, v]) =>
        (c: Context) =>
          `${show(c, k, level + 1)} => ${show(c, v, level + 1)}`,
    );
    if (parts.length === 0 && own.length === 0) return `${open}}`;
  } else if (value instanceof Set) {
    open = `${named("Set")}(${value.size}) {`;
    parts = [...value].map((v) => (c: Context) => show(c, v, level + 1));
    if (parts.length === 0 && own.length === 0) return `${open}}`;
  } else if (ArrayBuffer.isView(value) && !(value instanceof DataView)) {
    const items = Array.from(value as unknown as ArrayLike<number | bigint>);
    list = items;
    open = `${named("TypedArray")}(${items.length}) [`;
    close = "]";
    own = [];
    parts = items.slice(0, MOST_ITEMS).map((v) => () => primitive(v));
    if (items.length > MOST_ITEMS) parts.push(() => `... ${items.length - MOST_ITEMS} more items`);
    if (parts.length === 0) return `${open}]`;
  } else if (typeof value === "function") {
    const isClass = /^class\b/.test(Function.prototype.toString.call(value));
    const parent = isClass ? (Object.getPrototypeOf(value) as { name?: string }).name : "";
    const kind = isClass ? "class" : (name ?? "Function");
    base = `[${kind}${value.name ? `${isClass ? " " : ": "}${value.name}` : isClass ? " (anonymous)" : " (anonymous)"}${parent ? ` extends ${parent}` : ""}]`;
    if (own.length === 0) return base;
  } else if (value instanceof Error) {
    base = errorText(value);
    own = keys.filter((k) => k !== "stack" && k !== "message");
    if (own.length === 0) return base;
  } else if (value instanceof Date) {
    base = Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
    if (own.length === 0) return base;
  } else if (value instanceof RegExp) {
    base = value.toString();
    if (own.length === 0) return base;
  } else if (value instanceof Promise) {
    // A promise's state cannot be read without waiting for it.
    return "Promise { <pending> }";
  } else {
    if (name === null) open = "[Object: null prototype] {";
    else if (name !== "Object") open = `${name} {`;
    if (own.length === 0) return `${open}}`;
  }

  if (level > DEPTH) return `[${Array.isArray(value) ? "Array" : (name ?? "Object: null prototype")}]`;

  ctx.seen.push(value);
  ctx.deepest = level;
  const output = parts.map((part) => {
    ctx.indentation += 2;
    const text = part(ctx);
    ctx.indentation -= 2;
    return text;
  });
  for (const key of own) {
    const label =
      typeof key === "symbol" ? `[${key.toString()}]` : isIdentifier(String(key)) ? String(key) : quoted(String(key));
    const slot = Object.getOwnPropertyDescriptor(value, key)!;
    let text: string;
    if (slot.get) text = slot.set ? "[Getter/Setter]" : "[Getter]";
    else if (slot.set) text = "[Setter]";
    else {
      const indent = list ? 2 : 2;
      ctx.indentation += indent;
      text = show(ctx, slot.value, level + 1);
      ctx.indentation -= indent;
    }
    output.push(`${label}: ${text}`);
  }
  ctx.seen.pop();
  const text = joined(ctx, output, base, open, close, list, level);
  const reference = ctx.circular.get(value);
  return reference === undefined ? text : `<ref *${reference}> ${text}`;
}

/** One value, as Node's util.inspect writes it. */
export function inspect(value: unknown): string {
  return show({ seen: [], indentation: 0, deepest: 0, circular: new Map() }, value, 0);
}

/** A call of console.log, as Node prints it: text as it is, anything else inspected, and %s, %d, %j and %o filled in. */
export function format(args: unknown[]): string {
  let rest = args;
  let text = "";
  if (typeof args[0] === "string" && args.length > 1 && args[0].includes("%")) {
    let next = 1;
    text = args[0].replace(/%([sdifjoO%])/g, (match, kind: string) => {
      if (kind === "%") return "%";
      if (next >= args.length) return match;
      const value = args[next++];
      if (kind === "s") return typeof value === "string" ? value : inspect(value);
      if (kind === "d") return typeof value === "object" ? "NaN" : String(Number(value));
      if (kind === "i") return typeof value === "object" ? "NaN" : String(parseInt(String(value), 10));
      if (kind === "f") return String(parseFloat(String(value)));
      if (kind === "j") return JSON.stringify(value) ?? "undefined";
      return inspect(value);
    });
    rest = args.slice(next);
    if (rest.length === 0) return text;
    text += " ";
  }
  return text + rest.map((a) => (typeof a === "string" ? a : inspect(a))).join(" ");
}
