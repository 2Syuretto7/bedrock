/**
 * What the tutor reads of a lesson: its text, in order, and where its
 * practice questions sit.
 *
 * Axiom's lessons are Markdown, so its tutor reads the source. Bedrock's are
 * pages written in React (content/lessons/<id>/body.tsx), so this walks the
 * page's element tree on the server and writes it out as plain Markdown:
 * headings, paragraphs, code, formulas, tables and blocks. It never calls a
 * client component. Questions are not in the page, only the `<Slot>`s they
 * are served into, so no answer can be here: they stay in the lesson's bank.
 */
import { Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import {
  Answer,
  Aside,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
  Proof,
  Table,
  Task,
  Theorem,
  WideTable,
} from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { RunningYourCode } from "@/components/lesson/running-your-code";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { LESSONS } from "@/content/lessons";
import { BODIES } from "@/content/lessons/bodies";
import type { LessonSpec } from "@/content/types";

export type LessonText = {
  /** The whole lesson as Markdown. */
  body: string;
  /** The slots its practice questions are served into, in reading order. */
  slots: string[];
  /** The same, with each slot marked, so a learner's own questions can be put in place (`lessonTextWith`). */
  marked: string;
};

/** Where a slot sits in `marked`: its id between two of these. */
const MARK = "\u0001";
const SLOT_NOTE = "(Practice questions on the ideas so far sit here.)";

/** The lesson's text with what sits at each slot: the learner's questions there, or a note that questions sit there. */
export function lessonTextWith(text: LessonText, at: (slot: string) => string | null): string {
  return text.marked.replace(
    new RegExp(`${MARK}([^${MARK}]+)${MARK}`, "g"),
    (_, slot: string) => at(slot) ?? SLOT_NOTE,
  );
}

type Props = Record<string, unknown> & { children?: ReactNode };

const CLIENT_REFERENCE = Symbol.for("react.client.reference");

/** Components whose meaning is known, by identity, so minified names do not matter. */
const BLOCKS = new Map<unknown, (props: Props) => string>([
  [Definition, (p) => `Definition: ${String(p.term ?? "")}`],
  [Principle, (p) => (p.name ? `Principle: ${String(p.name)}` : "Principle")],
  [Theorem, (p) => (p.name ? `Theorem: ${String(p.name)}` : "Theorem")],
  [Proof, () => "Proof"],
  [Check, () => "Try it"],
  [Answer, () => "Answer"],
  [Next, () => "Where this goes"],
  [Example, (p) => (p.name ? `Example: ${String(p.name)}` : "Example")],
  [Picture, () => "Picture it"],
  [Gap, () => "Watch for"],
  [Task, () => "Your task"],
  [Interactive, (p) => `Interactive: ${String(p.name ?? "")}`],
  [Aside, (p) => String(p.label ?? "")],
]);

const squash = (text: string) => text.replace(/\n{3,}/g, "\n\n").trim();

const fence = (code: string, language = "python") => `\n\n\`\`\`${language}\n${code.replace(/\n+$/, "")}\n\`\`\`\n\n`;

/**
 * A code block's language, from the label above it: C++, C, TypeScript, SQL or a
 * terminal by name, Python when unlabelled or a Python file, YAML or a Dockerfile by its
 * file's name, and otherwise plain text,
 * such as what a program printed.
 */
const LANGUAGES: Record<string, string> = {
  "In C++": "cpp",
  "In TypeScript": "typescript",
  "In C": "c",
  "In SQL": "sql",
  "Two sessions in Postgres": "sql",
  "At the terminal": "bash",
  "A terminal": "bash",
  "In a terminal": "bash",
};
function languageOf(label: unknown): string {
  if (label === undefined || label === null) return "python";
  if (typeof label !== "string") return "";
  return (
    LANGUAGES[label] ??
    (/\.py$|Python/.test(label)
      ? "python"
      : /\.ts$/.test(label)
        ? "typescript"
        : /\.sql$/.test(label)
          ? "sql"
          : /\.h$/.test(label)
            ? "c"
            : /\.ya?ml$/.test(label)
              ? "yaml"
              : /^Dockerfile\b/.test(label)
                ? "dockerfile"
                : "")
  );
}

export function lessonText(lesson: LessonSpec, Body: () => ReactNode): LessonText {
  const slots: string[] = [];
  const tries = new Map((lesson.tries ?? []).map((item) => [item.id, item]));

  function walk(node: ReactNode, inPre = false): string {
    if (node === null || node === undefined || typeof node === "boolean") return "";
    if (typeof node === "string" || typeof node === "number" || typeof node === "bigint") return String(node);
    if (Array.isArray(node)) return node.map((child) => walk(child, inPre)).join("");
    if (!isValidElement(node)) return "";
    const element = node as ReactElement<Props>;
    const props = element.props ?? {};
    const children = props.children;
    const type = element.type as unknown;

    if (typeof type === "string") {
      const inner = walk(children, inPre || type === "pre");
      switch (type) {
        case "h1":
        case "h2":
          return `\n\n## ${inner.trim()}\n\n`;
        case "h3":
        case "h4":
          return `\n\n### ${inner.trim()}\n\n`;
        case "p":
        case "div":
        case "section":
        case "figure":
          return `\n\n${inner.trim()}\n\n`;
        case "li":
          return `\n- ${inner.trim()}`;
        case "ul":
        case "ol":
          return `\n${inner}\n\n`;
        case "pre":
          return fence(inner, "");
        case "code":
          return inPre ? inner : `\`${inner}\``;
        case "br":
          return "\n";
        case "tr":
          return `\n| ${inner}`;
        case "th":
        case "td":
          return `${inner.trim()} | `;
        case "table":
          return `\n\n${inner.trim()}\n\n`;
        default:
          return inner;
      }
    }

    if (type === Fragment) return walk(children, inPre);

    // Where practice questions are served, and code to try, found by id.
    const id = typeof props.id === "string" ? props.id : null;
    if (type === Slot && id) {
      slots.push(id);
      return `\n\n${MARK}${id}${MARK}\n\n`;
    }
    const tried = id ? tries.get(id) : undefined;
    if (tried) {
      const note = squash(walk(children));
      return `\n\nTry it (${tried.fileName}):${fence(tried.code, languageOf(tried.fileName))}${note}\n\n`;
    }

    if (type === Tex) return `$${String(children ?? "")}$`;
    if (type === TexBlock) return `\n\n$$${String(children ?? "")}$$\n\n`;
    if (type === Code) return `\`${walk(children, true)}\``;
    if (type === CodeBlock) return fence(walk(children, true), languageOf(props.label));
    if (type === RunningYourCode) return "";
    if (type === WideTable) return walk(children, inPre);
    if (type === Table) {
      const columns = Array.isArray(props.columns) ? props.columns.map(String) : [];
      const rows = Array.isArray(props.rows) ? (props.rows as ReactNode[][]) : [];
      const line = (cells: string[]) => `| ${cells.join(" | ")} |`;
      return `\n\n${[line(columns), ...rows.map((row) => line(row.map((cell) => walk(cell).trim())))].join("\n")}\n\n`;
    }
    const block = BLOCKS.get(type);
    if (block) return `\n\n${block(props)}\n\n${walk(children).trim()}\n\n`;

    // Any other component of the page's own, such as a trace table: read what it draws. A
    // client component (a visualisation, say) cannot be drawn here, so only its children count.
    if (typeof type === "function" && (type as { $$typeof?: symbol }).$$typeof !== CLIENT_REFERENCE) {
      try {
        const drawn = (type as (props: Props) => unknown)(props);
        if (!(drawn instanceof Promise)) return walk(drawn as ReactNode, inPre);
      } catch {
        // A component that needs React to draw it: fall back to its children.
      }
    }
    return walk(children, inPre);
  }

  const marked = squash(walk(Body()));
  const text = { body: "", slots, marked };
  return { ...text, body: lessonTextWith(text, () => null) };
}

/** Each lesson's text is the same for every request, so it is read once per server. */
const texts = new Map<string, LessonText>();

export function lessonTextOf(lessonId: string): LessonText | null {
  const cached = texts.get(lessonId);
  if (cached) return cached;
  const lesson = Object.hasOwn(LESSONS, lessonId) ? LESSONS[lessonId] : null;
  const Body = Object.hasOwn(BODIES, lessonId) ? BODIES[lessonId] : null;
  if (!lesson || !Body) return null;
  const text = lessonText(lesson, Body as () => ReactNode);
  texts.set(lessonId, text);
  return text;
}
