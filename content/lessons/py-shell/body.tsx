import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { ShellSession } from "@/components/viz/lazy";

/** The command line and Git, lesson 1: the shell, paths, and files and folders. */
export default function Body() {
  return (
    <>
      <p>
        Every program so far has run in the editor beside the lesson. On a real machine, programs are started from a
        terminal: a window where you type a command, a program called the shell runs it, and whatever it prints appears
        under it. Python files, pytest, Git and every tool of a research lab are run this way, often on a machine you
        reach only through a terminal. The shell here is bash, the shell of most Linux machines. The zsh of a Mac works
        the same way, though a Mac&rsquo;s own <Code>wc</Code> and <Code>uniq</Code> pad their numbers differently from
        the Linux outputs shown in this module.
      </p>

      <h2 className="text-h4">Where you are</h2>
      <Definition term="Working directory">
        <p>
          The folder the shell is in. Every command runs there: a file named without a path is looked for there, and a
          new file is made there. <Code>pwd</Code>, for print working directory, prints it. A new terminal starts in
          your home folder, which on this module&rsquo;s machine is <Code>/home/arnav</Code>.
        </p>
      </Definition>
      <Definition term="Path">
        <p>
          The names of folders, joined by <Code>/</Code>, ending with the folder or file it names. An <em>absolute</em>{" "}
          path starts with <Code>/</Code>, the root folder that holds every other, and means the same wherever you are:{" "}
          <Code>/home/arnav/work/notes.txt</Code>. A <em>relative</em> path has no <Code>/</Code> at the front and
          starts from the working directory: from <Code>/home/arnav</Code>, <Code>work/notes.txt</Code> names the same
          file. In any path, <Code>.</Code> is the folder you are at and <Code>..</Code> the folder above it, and a path
          that starts with <Code>~</Code> starts from home.
        </p>
      </Definition>
      <p>
        <Code>cd</Code>, for change directory, moves the shell to the folder its path names. It prints nothing.{" "}
        <Code>cd ..</Code> goes up a folder, and <Code>cd</Code> on its own goes home. This lesson writes each line of a
        session as it is typed, and what it prints under it:
      </p>
      <Example name="Moving about">
        <CodeBlock label="At the terminal">{`pwd
cd work/school
pwd
cd ../..
pwd`}</CodeBlock>
        <CodeBlock label="Printed">{`/home/arnav
/home/arnav/work/school
/home/arnav`}</CodeBlock>
        <p>
          <Code>work/school</Code> is relative, so it starts from <Code>/home/arnav</Code>. Then each <Code>..</Code>{" "}
          climbs one folder: from <Code>school</Code> to <Code>work</Code>, and from <Code>work</Code> to{" "}
          <Code>arnav</Code>.
        </p>
      </Example>
      <Definition term="ls">
        <p>
          Lists the names in a folder, the working directory if it is given none, in order. At a terminal it fits them
          across the line; the sessions in this lesson show them one a line, as <Code>ls</Code> prints them when what it
          prints goes into a file or another program. Names that start with a dot are left out unless you add{" "}
          <Code>-a</Code>.
        </p>
      </Definition>
      <p>
        <Code>mkdir notes</Code> makes a folder. It stops with an error if <Code>notes</Code> is already there, or if a
        folder in its path is missing; <Code>mkdir -p a/b/c</Code> makes every missing folder on the way, and says
        nothing if they are all there already. <Code>touch todo.txt</Code> makes an empty file.{" "}
        <Code>cat todo.txt</Code> prints what a file holds.
      </p>
      <Interactive name="A session, a line at a time">
        <p className="text-body text-ink-secondary">
          Each session starts in an empty folder called <Code>work</Code> in the home folder. Run it a line at a time:
          the terminal shows what each line printed, and the folder beside it shows what is in <Code>work</Code> and
          which folder the shell is in.
        </p>
        <ShellSession />
      </Interactive>
      <Slot id="sh-where" />

      <Principle name="Work a path out a name at a time">
        <p>
          To find the folder a relative path names, start at the working directory and read the path from left to right:
          a name goes into that folder, <Code>.</Code> stays put, and <Code>..</Code> goes up one. From{" "}
          <Code>/home/arnav/work/a</Code>, the path <Code>../b/./c</Code> goes up to <Code>work</Code>, into{" "}
          <Code>b</Code>, stays, then into <Code>c</Code>: <Code>/home/arnav/work/b/c</Code>. Above the root there is
          nothing, so <Code>..</Code> at <Code>/</Code> stays at <Code>/</Code>.
        </p>
      </Principle>
      <Gap>
        <p>
          A relative path in a program is relative to the working directory of the shell that ran it, not to the folder
          the program is saved in. A script that opens <Code>data.csv</Code> works when run from the folder that holds
          it and fails with <Code>FileNotFoundError</Code> from anywhere else. Run programs from the folder they expect,
          or build their paths from something fixed.
        </p>
      </Gap>
      <Slot id="sh-relative" />

      <h2 className="text-h4">Making and reading files</h2>
      <Definition term="echo, with > and >>">
        <p>
          <Code>echo buy milk</Code> prints its words, separated by single spaces, and a newline. Quotes keep words
          together as one, spaces and all, and are not printed. Add <Code>&gt; todo.txt</Code> and what echo would have
          printed goes into the file instead, replacing everything the file held, or making the file if there was none.{" "}
          <Code>&gt;&gt; todo.txt</Code> adds it to the end. Any command&rsquo;s printing can be sent to a file this
          way, which the next lesson takes further.
        </p>
      </Definition>
      <Example name="A list in a file">
        <CodeBlock label="At the terminal">{`mkdir notes
echo "buy milk" > notes/todo.txt
echo "call home" >> notes/todo.txt
echo "pay rent" > notes/done.txt
ls notes
cat notes/todo.txt`}</CodeBlock>
        <CodeBlock label="Printed">{`done.txt
todo.txt
buy milk
call home`}</CodeBlock>
      </Example>
      <Slot id="sh-make" />

      <h2 className="text-h4">Copying, moving and deleting</h2>
      <p>
        <Code>cp from to</Code> copies a file: the first stays, and the second path gets a file with the same text.{" "}
        <Code>mv from to</Code> moves it, which is also how a file is renamed: afterwards there is nothing at the first
        path. With either, if the second path is a folder that is already there, the file goes inside it and keeps its
        name: <Code>mv todo.txt notes</Code> makes <Code>notes/todo.txt</Code>. <Code>rm file</Code> deletes a file, and{" "}
        <Code>rm -r folder</Code> a folder and everything in it.
      </p>
      <Gap>
        <p>
          The shell does what it is told at once and asks nothing. <Code>rm</Code> has no bin to restore from, and{" "}
          <Code>cp</Code> or <Code>mv</Code> onto a file that is already there replaces it without a word. Read a line
          that deletes or replaces before you press Enter; Git, three lessons on, is what makes a mistake here something
          you can undo.
        </p>
      </Gap>
      <Check>
        <p>
          You are in <Code>/home/arnav/work</Code>, which holds a file <Code>a.txt</Code> and a folder <Code>b</Code>.
          You type <Code>mv a.txt b</Code>, then <Code>mv b c</Code>. Where is the text of <Code>a.txt</Code> now?
        </p>
        <Answer>
          <p>
            In <Code>/home/arnav/work/c/a.txt</Code>. The first line moves the file into the folder <Code>b</Code>,
            since <Code>b</Code> is a folder that is already there. The second renames the folder <Code>b</Code> to{" "}
            <Code>c</Code>, with the file still inside it.
          </p>
        </Answer>
      </Check>
      <Slot id="sh-move" />
      <TryIt id="sh-try-os">
        <p>
          Python can do all of this too, with the <Code>os</Code> module: <Code>os.getcwd()</Code> is <Code>pwd</Code>,{" "}
          <Code>os.chdir</Code> is <Code>cd</Code>, <Code>os.makedirs</Code> with <Code>exist_ok=True</Code> is{" "}
          <Code>mkdir -p</Code> and <Code>os.listdir</Code> is <Code>ls</Code>, though in no set order. Run it, then add
          a line that prints what <Code>marks.csv</Code> holds, using a relative path from the folder the program ends
          in.
        </p>
      </TryIt>

      <Next>
        <p>
          <strong className="font-medium">Pipes and redirection.</strong> Every command reads text and prints text.
          Sending what one prints into a file, or straight into the next command, builds a small program out of commands
          on one line, which is the next lesson.
        </p>
        <p>
          <strong className="font-medium">Programs with a command line.</strong> <Code>python3 report.py data.csv</Code>{" "}
          runs a Python file from the shell and gives it a file name to work on. How a program reads what it was given
          is the lesson after.
        </p>
      </Next>
    </>
  );
}
