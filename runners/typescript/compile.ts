/**
 * Checks and compiles a TypeScript program with the real TypeScript
 * compiler, as `tsc --strict` would, for the browser's runner and for the
 * content tests alike. It imports types only, so the compiler itself is
 * handed in: loaded from Bedrock's own origin in the browser
 * (./compile-worker.ts) and from node_modules in the tests.
 *
 * A question's tests are checked and run in one file with the learner's
 * code, just after it, so they call its functions by name whether or not it
 * exports them. A type error in a test belongs to that test alone: with
 * `// @ts-expect-error` above a call, a test fails unless TypeScript
 * rejects the call, so a question can mark the types as well as the values.
 */
import type * as TS from "typescript";

/** One of the compiler's errors, at a line and column of the learner's file, both counted from 1. */
export type Diagnostic = { line: number; column: number; code: string; message: string };

export type Compiled =
  | {
      ok: true;
      js: string;
      /** For each line of `js`, the line of the source it came from, counted from 1. */
      lines: number[];
      /** Tests TypeScript rejects, by name, with what it says of them. */
      testErrors: Record<string, string>;
    }
  | { ok: false; diagnostics: Diagnostic[] };

/** The type declarations a program is checked against: the language's, and the web's as Node.js has them too. */
export const LIBS = [
  "lib.es2024.d.ts",
  "lib.webworker.d.ts",
  "lib.webworker.iterable.d.ts",
  "lib.webworker.asynciterable.d.ts",
];

/** What a question's tests may call, declared for the type checker; ./harness.ts defines them. */
export const TEST_HELPERS = `declare function test(name: string, body: () => void | Promise<void>): void;
declare function expectEqual<T>(actual: T, expected: NoInfer<T>, message?: string): void;
declare function expectClose(actual: number, expected: number, tolerance?: number): void;
declare function expectThrows(body: () => unknown, type?: abstract new (...args: never[]) => Error): Error;
declare function expectRejects(
  work: Promise<unknown> | (() => Promise<unknown>),
  type?: abstract new (...args: never[]) => Error,
): Promise<Error>;
declare function output(): string;
/** True when two types are the same type, for a test on the type of an answer. */
type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
declare function expectType<Holds extends true>(): void;
`;
const HELPERS_FILE = "/bedrock-tests.d.ts";

const UNUSED_EXPECTATION = 2578;

export function optionsFor(ts: typeof TS): TS.CompilerOptions {
  return {
    target: ts.ScriptTarget.ES2023,
    module: ts.ModuleKind.ESNext,
    // Every file is a module, so a program may name its own things `name` or `status`, which the web's globals use.
    moduleDetection: ts.ModuleDetectionKind.Force,
    lib: LIBS,
    types: [],
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    // Only types are erased, as Node.js and Bedrock run TypeScript: no enums or namespaces.
    erasableSyntaxOnly: true,
  };
}

const BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** The source line of each generated line, from a source map's mappings. */
export function linesOf(mappings: string): number[] {
  const lines: number[] = [];
  let source = 0;
  let last = 1;
  for (const group of mappings.split(";")) {
    let first: number | null = null;
    for (const segment of group.split(",")) {
      if (!segment) continue;
      const fields: number[] = [];
      let value = 0;
      let shift = 0;
      for (const char of segment) {
        const digit = BASE64.indexOf(char);
        value += (digit & 31) * 2 ** shift;
        if (digit & 32) shift += 5;
        else {
          fields.push(value % 2 === 1 ? -Math.floor(value / 2) : value / 2);
          value = 0;
          shift = 0;
        }
      }
      if (fields.length >= 4) {
        source += fields[2];
        first ??= source + 1;
      }
    }
    last = first ?? last;
    lines.push(last);
  }
  return lines;
}

/** The names a question's tests give themselves, in order: `test("greets by name", ...)`. */
export function testNamesIn(ts: typeof TS, file: TS.SourceFile): { name: string; from: number; to: number }[] {
  return file.statements.flatMap((statement) => {
    if (!ts.isExpressionStatement(statement) || !ts.isCallExpression(statement.expression)) return [];
    const { expression, arguments: args } = statement.expression;
    if (!ts.isIdentifier(expression) || expression.text !== "test" || !args[0] || !ts.isStringLiteralLike(args[0]))
      return [];
    return [{ name: args[0].text, from: statement.getFullStart(), to: statement.end }];
  });
}

export function createCompiler(ts: typeof TS, readLib: (name: string) => string | undefined) {
  const options = optionsFor(ts);
  const libs = new Map<string, TS.SourceFile | undefined>();
  const lib = (name: string) => {
    if (!libs.has(name)) {
      const text = readLib(name);
      libs.set(name, text === undefined ? undefined : ts.createSourceFile(`/${name}`, text, options.target!, true));
    }
    return libs.get(name);
  };

  /** A program of these files, checked against the declarations, which are parsed once and kept. */
  function programOf(files: Record<string, string>): TS.Program {
    const host: TS.CompilerHost = {
      getSourceFile: (name, language) =>
        Object.hasOwn(files, name)
          ? ts.createSourceFile(name, files[name], language, true)
          : lib(name.replace(/^\//, "")),
      getDefaultLibFileName: () => "/lib.es2024.d.ts",
      getDefaultLibLocation: () => "/",
      writeFile: () => {},
      getCurrentDirectory: () => "/",
      getCanonicalFileName: (name) => name,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => "\n",
      fileExists: (name) => Object.hasOwn(files, name) || lib(name.replace(/^\//, "")) !== undefined,
      readFile: () => undefined,
    };
    return ts.createProgram({ rootNames: Object.keys(files), options, host });
  }

  const messageOf = (d: TS.Diagnostic) => ts.flattenDiagnosticMessageText(d.messageText, "\n");
  const diagnosticOf = (d: TS.Diagnostic): Diagnostic => {
    const at = d.file ? ts.getLineAndCharacterOfPosition(d.file, d.start ?? 0) : { line: 0, character: 0 };
    return { line: at.line + 1, column: at.character + 1, code: `TS${d.code}`, message: messageOf(d) };
  };

  /** Every error in one file of a program, in order: its syntax's if it does not parse, and its types' otherwise. */
  function errorsIn(program: TS.Program, name: string): TS.Diagnostic[] {
    const file = program.getSourceFile(name)!;
    const syntax = program.getSyntacticDiagnostics(file);
    const found = syntax.length > 0 ? syntax : program.getSemanticDiagnostics(file);
    return [...found].sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
  }

  type Job = { code: string; tests: string | null; fileName?: string };

  /** One checked program and its tests, or what TypeScript says against them. */
  function finish({ tests }: Job, name: string, source: string, own: string, program: TS.Program): Compiled {
    const fileName = name.slice(name.lastIndexOf("/") + 1);
    // The learner's own syntax first, on its own, so an unclosed bracket is never blamed on the tests.
    const alone = ts.transpileModule(own, { compilerOptions: options, fileName, reportDiagnostics: true });
    if (alone.diagnostics?.length) return { ok: false, diagnostics: alone.diagnostics.map(diagnosticOf) };

    const errors = errorsIn(program, name);
    const mine = errors.filter((d) => (d.start ?? 0) < own.length);
    if (mine.length > 0) return { ok: false, diagnostics: mine.map(diagnosticOf) };

    const testErrors: Record<string, string> = {};
    if (tests !== null) {
      const named = testNamesIn(ts, program.getSourceFile(name)!);
      for (const error of errors) {
        const at = error.start ?? 0;
        const home = named.find((t) => t.from <= at && at < t.to);
        if (!home) return { ok: false, diagnostics: [diagnosticOf(error)] };
        if (home.name in testErrors) continue;
        const { line } = ts.getLineAndCharacterOfPosition(error.file!, at);
        const next = source.split("\n")[line + 1]?.trim() ?? "";
        testErrors[home.name] =
          error.code === UNUSED_EXPECTATION
            ? `TypeScript should reject this, and does not: ${next}`
            : `TypeScript rejects this test (TS${error.code}): ${messageOf(error)}`;
      }
    }

    const { outputText, sourceMapText } = ts.transpileModule(source, {
      fileName,
      compilerOptions: { target: options.target, module: ts.ModuleKind.CommonJS, sourceMap: true },
    });
    const { mappings } = JSON.parse(sourceMapText!) as { mappings: string };
    return {
      ok: true,
      js: outputText.replace(/\n\/\/# sourceMappingURL=.*\s*$/, "\n"),
      lines: linesOf(mappings),
      testErrors,
    };
  }

  /**
   * Many programs, each a module of its own that sees nothing of the
   * others, checked at once: the content tests check thousands, and the
   * declarations are what takes the time.
   */
  function compileAll(jobs: Job[]): Compiled[] {
    const done: Compiled[] = [];
    // Only a program with tests knows the names its tests call.
    for (const tested of [false, true]) {
      const files: Record<string, string> = tested ? { [HELPERS_FILE]: TEST_HELPERS } : {};
      const mine = jobs.flatMap((job, index) => {
        if ((job.tests !== null) !== tested) return [];
        const own = job.code.endsWith("\n") ? job.code : `${job.code}\n`;
        const name = `/${index}/${job.fileName ?? "main.ts"}`;
        files[name] = own + (job.tests ?? "");
        return [{ index, job, name, own }];
      });
      if (mine.length === 0) continue;
      const program = programOf(files);
      for (const { index, job, name, own } of mine) done[index] = finish(job, name, files[name], own, program);
    }
    return done;
  }

  const compile = (code: string, tests: string | null, fileName = "main.ts") =>
    compileAll([{ code, tests, fileName }])[0];

  /**
   * The type of each name a `^?` in a comment points up at, in order, as
   * the TypeScript playground shows it.
   */
  function typesAt(code: string): string[] {
    const name = "/main.ts";
    const program = programOf({ [name]: code });
    const file = program.getSourceFile(name)!;
    const checker = program.getTypeChecker();
    const lines = code.split("\n");
    return lines.flatMap((line, index) => {
      const column = /^\s*\/\/\s*\^\?/.test(line) ? line.indexOf("^") : -1;
      if (column < 0 || index === 0) return [];
      const position = ts.getPositionOfLineAndCharacter(file, index - 1, column);
      let node: TS.Node = file;
      for (;;) {
        const within = node.getChildren(file).find((c) => c.getStart(file) <= position && position < c.end);
        if (!within) break;
        node = within;
      }
      const type = checker.getTypeAtLocation(node);
      return [checker.typeToString(type, node, ts.TypeFormatFlags.NoTruncation)];
    });
  }

  return { compile, compileAll, typesAt };
}

export type Compiler = ReturnType<typeof createCompiler>;

/** The compiler's errors as tsc prints them in a terminal, one to a line. */
export const asTsc = (fileName: string, diagnostics: Diagnostic[]) =>
  diagnostics.map((d) => `${fileName}:${d.line}:${d.column} - error ${d.code}: ${d.message}`).join("\n");
