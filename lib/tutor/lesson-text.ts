/**
 * What the tutor reads of a lesson: its text, in order, with each question
 * where it stands, and each question's own prompt and hints.
 *
 * Axiom's lessons are Markdown, so its tutor reads the source. Bedrock's are
 * pages written in React (content/lessons/<id>/body.tsx), so this walks the
 * page's element tree on the server and writes it out as plain Markdown:
 * headings, paragraphs, code, formulas, tables and blocks. It never calls a
 * client component; a question is found by its id, from the lesson's spec,
 * and its prompt is the text inside it. Answers are never in the page, so
 * none can be here: they stay in content/lessons/<id>/key.ts.
 */
import { Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { Aside, Definition, Example, Gap, Interactive, Picture, Table, Task, WideTable } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { RunningYourCode } from "@/components/lesson/running-your-code";
import { Tex, TexBlock } from "@/components/maths/tex";
import type { LessonSpec, QuestionSpec } from "@/content/types";

export type QuestionText = {
  /** The prompt as the page shows it, with any code and options from the spec. */
  prompt: string;
  /** The hints the page gives one at a time; never the answer. */
  hints: string[];
};

export type LessonText = {
  /** The whole lesson as Markdown, questions included where they stand. */
  body: string;
  questions: Map<string, QuestionText>;
};

type Props = Record<string, unknown> & { children?: ReactNode };

const CLIENT_REFERENCE = Symbol.for("react.client.reference");

/** Components whose meaning is known, by identity, so minified names do not matter. */
const BLOCKS = new Map<unknown, (props: Props) => string>([
  [Definition, (p) => `Definition: ${String(p.term ?? "")}`],
  [Example, (p) => (p.name ? `Example: ${String(p.name)}` : "Example")],
  [Picture, () => "Picture it"],
  [Gap, () => "Watch for"],
  [Task, () => "Your task"],
  [Interactive, (p) => `Interactive: ${String(p.name ?? "")}`],
  [Aside, (p) => String(p.label ?? "")],
]);

const squash = (text: string) => text.replace(/\n{3,}/g, "\n\n").trim();

const fence = (code: string, language = "python") => `\n\n\`\`\`${language}\n${code.replace(/\n+$/, "")}\n\`\`\`\n\n`;

/** Plain text with `code` between backticks, as the spec writes options and hints. */
const plain = (text: string) => text;

/** The question as the tutor reads it: the prompt the page gives, then the spec's code and options. */
function questionPrompt(spec: QuestionSpec, prompt: string): string {
  const parts = [prompt.trim()];
  if (spec.kind !== "code" && "code" in spec && spec.code) parts.push(fence(spec.code).trim());
  if (spec.kind === "choice") {
    parts.push(`Options:\n${spec.options.map((option, index) => `${index + 1}. ${plain(option)}`).join("\n")}`);
  }
  if (spec.kind === "code") {
    parts.push(`Starter code (${spec.fileName}):${fence(spec.starterCode)}`.trim());
    parts.push(`The tests the code must pass:${fence(spec.tests)}`.trim());
  }
  return parts.filter(Boolean).join("\n\n");
}

const KIND_LABEL: Record<QuestionSpec["kind"], string> = {
  number: "a number",
  expression: "a formula",
  choice: "choose one",
  output: "what the code prints",
  code: "write the code",
};

export function lessonText(lesson: LessonSpec, Body: () => ReactNode): LessonText {
  const questions = new Map<string, QuestionText>();
  const byId = new Map(lesson.questions.map((question, index) => [question.id, { question, number: index + 1 }]));
  const tries = new Map((lesson.tries ?? []).map((item) => [item.id, item]));
  const total = lesson.questions.length;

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

    // A question, or code to try, is found by its id in the lesson's spec.
    const id = typeof props.id === "string" ? props.id : null;
    const found = id ? byId.get(id) : undefined;
    if (id && found) {
      const prompt = squash(walk(children));
      const hints = Array.isArray(props.hints) ? props.hints.filter((h): h is string => typeof h === "string") : [];
      const full = questionPrompt(found.question, prompt);
      questions.set(id, { prompt: full, hints });
      return `\n\n<question number="${found.number}" of="${total}" kind="${KIND_LABEL[found.question.kind]}">\n${full}\n</question>\n\n`;
    }
    const tried = id ? tries.get(id) : undefined;
    if (tried) {
      const note = squash(walk(children));
      return `\n\nTry it (${tried.fileName}):${fence(tried.code)}${note}\n\n`;
    }

    if (type === Tex) return `$${String(children ?? "")}$`;
    if (type === TexBlock) return `\n\n$$${String(children ?? "")}$$\n\n`;
    if (type === Code) return `\`${walk(children, true)}\``;
    if (type === CodeBlock) return fence(walk(children, true));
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

  const body = squash(walk(Body()));
  return { body, questions };
}
