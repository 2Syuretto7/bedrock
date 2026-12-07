/**
 * A program with a command line, as the command line lesson's visual runs
 * it: greet.py, which reads its arguments with argparse. For each command
 * line it gives sys.argv, what argparse makes of it, and what the program
 * prints to standard output and standard error, with its exit status.
 * tests/unit/viz-cli.test.ts runs every command line with real Python, so
 * the visual never shows something Python would not.
 */
import { words } from "./shell";

/** The program the visual runs. */
export const GREET = `import argparse

parser = argparse.ArgumentParser(description="Say hello.")
parser.add_argument("name", help="who to greet")
parser.add_argument("--times", type=int, default=1, help="how many times")
parser.add_argument("--shout", action="store_true", help="greet in capitals")
args = parser.parse_args()

greeting = f"Hello, {args.name}!"
if args.shout:
    greeting = greeting.upper()
for _ in range(args.times):
    print(greeting)
`;

export const GREET_FILE = "greet.py";

/** The command lines the visual offers, each typed at the shell. */
export const COMMAND_LINES = [
  "python3 greet.py Asha",
  "python3 greet.py Asha --times 2",
  "python3 greet.py --shout Ravi",
  'python3 greet.py "Asha Raja" --shout --times 2',
  "python3 greet.py Asha Raja",
  "python3 greet.py --times 2",
  "python3 greet.py Asha --times two",
  "python3 greet.py Asha --times",
  "python3 greet.py -h",
] as const;

export type CommandLine = (typeof COMMAND_LINES)[number];

const USAGE = "usage: greet.py [-h] [--times TIMES] [--shout] name\n";

/** What `-h` prints, as argparse lays it out. */
export const HELP = `${USAGE}
Say hello.

positional arguments:
  name           who to greet

options:
  -h, --help     show this help message and exit
  --times TIMES  how many times
  --shout        greet in capitals
`;

export type CliRun = {
  /** sys.argv while the program runs: the words after python3. */
  argv: string[];
  /** What argparse made of the arguments, as Python prints the Namespace, or null if it stopped the program. */
  namespace: string | null;
  stdout: string;
  stderr: string;
  status: number;
};

const pyString = (s: string) => (s.includes("'") && !s.includes('"') ? `"${s}"` : `'${s.replaceAll("'", "\\'")}'`);
const pyList = (xs: string[]) => `[${xs.map(pyString).join(", ")}]`;

/** The words of the command line after python3: what sys.argv holds. */
export const argvOf = (line: string) => words(line).slice(1);

/** A failure as argparse reports it: the usage, then the program's name and the message, and status 2. */
const failure = (argv: string[], message: string): CliRun => ({
  argv,
  namespace: null,
  stdout: "",
  stderr: `${USAGE}greet.py: error: ${message}\n`,
  status: 2,
});

/** Runs greet.py with a command line, as Python and argparse would. */
export function runGreet(line: string): CliRun {
  const argv = argvOf(line);
  const args = argv.slice(1);
  if (args.includes("-h") || args.includes("--help")) {
    return { argv, namespace: null, stdout: HELP, stderr: "", status: 0 };
  }
  const positional: string[] = [];
  let times = 1;
  let shout = false;
  for (let i = 0; i < args.length; i++) {
    const word = args[i];
    if (word === "--shout") shout = true;
    else if (word === "--times") {
      const value = args[i + 1];
      if (value === undefined || value.startsWith("-")) return failure(argv, "argument --times: expected one argument");
      if (!/^[+-]?\d+$/.test(value.trim()))
        return failure(argv, `argument --times: invalid int value: ${pyString(value)}`);
      times = Number(value);
      i++;
    } else positional.push(word);
  }
  if (positional.length === 0) return failure(argv, "the following arguments are required: name");
  if (positional.length > 1) return failure(argv, `unrecognized arguments: ${positional.slice(1).join(" ")}`);
  const name = positional[0];
  const greeting = shout ? `Hello, ${name}!`.toUpperCase() : `Hello, ${name}!`;
  return {
    argv,
    namespace: `Namespace(name=${pyString(name)}, times=${times}, shout=${shout ? "True" : "False"})`,
    stdout: Array.from({ length: Math.max(0, times) }, () => `${greeting}\n`).join(""),
    stderr: "",
    status: 0,
  };
}

/** sys.argv as Python prints it. */
export const argvText = (argv: string[]) => pyList(argv);
