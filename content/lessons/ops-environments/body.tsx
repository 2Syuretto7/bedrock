import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
  Table,
} from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Resolver } from "@/components/viz/lazy";

/** Git, CI and containers, lesson 8: Reproducible environments. */
export default function Body() {
  return (
    <>
      <p>
        In March your evaluation gave 71.4 per cent. In June you build the image again, from the same commit, and it
        gives 69.8. No line of your code has changed. One of the forty packages under it has: a tokeniser released a new
        version in May, and your file of requirements said that any would do.
      </p>

      <h2 className="text-h4">One set that suits everybody</h2>
      <p>
        You ask for three packages. They ask for others, and those for others again, each with a range:{" "}
        <Code>arrays&gt;=2</Code>, <Code>arrays&lt;3</Code>. A Python environment has room for one version of each
        package, since <Code>import arrays</Code> can find only one. So somebody has to choose.
      </p>
      <Definition term="Resolution">
        <p>
          Finding one version for every package that is needed, so that each lies in all the ranges that anybody asks of
          it. pip and uv do this before they install anything.
        </p>
      </Definition>
      <Picture>
        <p>
          A dinner for ten, and one dish for all. Each guest rules something out. You think of the best dish first, and
          each time somebody cannot eat it you go back to the next best. In the end there is a dish for all, or you know
          which two guests cannot be asked together.
        </p>
      </Picture>
      <p>
        A resolver works the way you solved puzzles by backtracking. It takes the newest version that is allowed, adds
        what that version asks for, and goes on. When some package has no version left it takes back the last choice and
        tries the next older one.
      </p>
      <Interactive name="A resolver at work">
        <p className="text-body text-ink-secondary">
          Go through the moves for each of the three projects. In the second, watch for the moment when{" "}
          <Code>arrays</Code> has nothing left, and see which choice is taken back. In the third, find out why no set
          exists at all.
        </p>
        <Resolver />
      </Interactive>
      <Principle name="Read a conflict from its two ends">
        <p>
          When there is no set, the message names a package and the ranges that exclude each other. Ask who wants the
          lower one and who the higher. Then either widen a range of your own, or change the package that holds the
          others back, for a newer one or for another.
        </p>
      </Principle>
      <Gap>
        <p>
          The newest set is not the newest of everything. One old package that says <Code>arrays&lt;2</Code> keeps every
          other package at versions that still accept <Code>arrays</Code> 1. If a library that you upgrade stays where
          it was, look for who is holding it.
        </p>
      </Gap>
      <p>
        So how wide should a range be? A library is installed beside others, and every narrow range of its own is a
        possible conflict: it asks for what it needs, <Code>&gt;=1.9,&lt;3</Code>, and tests both ends in CI with a
        matrix. An application is installed alone, and it can do better than a range.
      </p>
      <Slot id="ev-resolve" />

      <h2 className="text-h4">Writing the answer down</h2>
      <p>
        A range is a question, and its answer changes whenever somebody releases a version. The same command gives one
        set in March and another in June. If you want the set that you tested, keep the answer.
      </p>
      <Definition term="Lockfile">
        <p>
          A file with the whole answer: every package, those that you named and those that came with them, each with one
          exact version and the hash of the file that was downloaded. A tool writes it. You commit it beside{" "}
          <Code>pyproject.toml</Code>.
        </p>
      </Definition>
      <Example name="Ranges, and what they became">
        <CodeBlock label="pyproject.toml">{`dependencies = ["httpx>=0.27,<1"]`}</CodeBlock>
        <CodeBlock label="uv.lock, one of its nine packages">{`[[package]]
name = "h11"
version = "0.16.0"
wheels = [
    { url = "https://files.pythonhosted.org/…/h11-0.16.0-py3-none-any.whl",
      hash = "sha256:63cf8bbe7522…" },
]`}</CodeBlock>
        <p>
          Nobody asked for <Code>h11</Code>. It came with <Code>httpcore</Code>, which came with <Code>httpx</Code>, and
          it can break your service as well as any other.
        </p>
      </Example>
      <Table
        label="Commands of uv"
        columns={["Command", "What it does"]}
        rows={[
          [<Code key="l">uv lock</Code>, "writes the lockfile, and keeps the versions in it that still fit"],
          [
            <Code key="u">uv lock --upgrade-package httpx</Code>,
            "lets that one package move to the newest that is allowed",
          ],
          [
            <Code key="s">uv sync --locked</Code>,
            "installs what is locked, and fails if pyproject.toml has changed since",
          ],
          [
            <Code key="f">uv sync --frozen</Code>,
            "installs what is locked, and does not look whether it is out of date",
          ],
        ]}
      />
      <Principle name="The hash is part of the version">
        <p>
          A name and a number are a promise; the hash is the file. If the file that arrives has another hash, the
          install stops. It may be a broken download, or a package that somebody has tampered with, and either way you
          do not want it.
        </p>
      </Principle>
      <p>
        A lockfile does not mean that nothing moves. It means that things move when you say so: one pull request, with
        the change of the lockfile in it, and CI that tests the new set before it reaches <Code>main</Code>. If
        something breaks, the change that did it is a commit, and you can revert it.
      </p>
      <Example name="In an image">
        <CodeBlock label="Dockerfile">{`FROM python:3.14-slim@sha256:5f8e…
COPY --from=ghcr.io/astral-sh/uv:0.11 /uv /bin/uv
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-install-project
COPY . .
CMD [".venv/bin/python", "serve.py"]`}</CodeBlock>
        <p>
          The lockfile is copied before the code, so its hash decides whether the install comes from the cache, as it
          did in CI. The digest pins what the lockfile cannot: Python itself, the C library and everything else below.
        </p>
      </Example>
      <Gap>
        <p>
          The same files do not promise the same numbers. Sums of floating-point numbers depend on their order, and
          another GPU may add in another. Keep the seed, the kind of GPU and the versions with every result, and expect
          the last digits to differ.
        </p>
      </Gap>
      <Slot id="ev-lock" />

      <h2 className="text-h4">What a GPU adds</h2>
      <p>A program on a GPU stands on a pile, and an image can carry only the upper part of it.</p>
      <Table
        label="From your code down to the card"
        columns={["Part", "Where it is"]}
        rows={[
          ["your code", "in the image"],
          ["PyTorch, built for one version of CUDA", "in the image"],
          ["that version’s CUDA libraries, a few gigabytes", "in the image, brought by PyTorch’s wheels"],
          ["the NVIDIA driver", "on the machine, as part of its kernel"],
          ["the GPU", "on the machine"],
        ]}
      />
      <p>
        A container runs on the machine&rsquo;s kernel, and the driver belongs to the kernel, so a driver in an image
        would do nothing. <Code>docker run --gpus all</Code> gives the container the cards and the driver&rsquo;s own
        library from the machine. In a Compose file it is <Code>gpus: all</Code>. Without it the container sees no GPU,
        however well the image was built.
      </p>
      <Principle name="The driver must be new enough">
        <p>
          A driver runs programs built for the CUDA of its time and for every older one. Each version of CUDA has a
          least driver below which it does not run.
        </p>
      </Principle>
      <Table
        label="The least driver"
        columns={["Built for", "Driver"]}
        rows={[
          ["CUDA 11.x", "450 or newer"],
          ["CUDA 12.x", "525 or newer"],
          ["CUDA 13.x", "580 or newer"],
        ]}
      />
      <Example name="One image for two clusters">
        <p>
          One cluster has driver 580 and the other 535. An image built for CUDA 13 runs on the first alone. One built
          for CUDA 12 runs on both. So look at the oldest driver you must run on, and choose the build of PyTorch from
          that:
        </p>
        <CodeBlock label="At the terminal">{`uv pip install torch --index-url https://download.pytorch.org/whl/cu128`}</CodeBlock>
        <p>
          The name at the end is the CUDA it is built for, 12.8. In the lockfile the version then reads{" "}
          <Code>2.9.1+cu128</Code>.
        </p>
      </Example>
      <Gap>
        <p>
          <Code>nvidia-smi</Code> prints <Code>CUDA Version: 13.0</Code> on a machine where no CUDA is installed. It is
          the newest that this driver supports. What your program uses is in <Code>torch.version.cuda</Code>, and that
          is <Code>None</Code> if you have the build for processors only.
        </p>
      </Gap>
      <p>
        The card can also be too new. An RTX 5090 needs a PyTorch built for CUDA 12.8 or later. An older build finds the
        card and then says that it is not compatible with the current PyTorch installation. Changing the driver does not
        help there, only a newer build.
      </p>
      <p>
        Such an image is large, so what you know about layers counts double: PyTorch in a layer of its own, low down,
        and the code last. Weights and data do not belong in it at all. Mount them.
      </p>
      <Check>
        <p>
          <Code>torch.cuda.is_available()</Code> is <Code>False</Code> in your container, though the machine has a GPU
          and <Code>nvidia-smi</Code> works on it. Name three possible reasons, and say how to tell them apart.
        </p>
        <Answer>
          <p>
            The container was started without <Code>--gpus all</Code>: then <Code>nvidia-smi</Code> fails inside it. The
            image has the build of PyTorch for processors: then <Code>torch.version.cuda</Code> is <Code>None</Code>. Or
            the driver is too old for the CUDA it was built with: compare the driver&rsquo;s version with the table.
          </p>
        </Answer>
      </Check>
      <Slot id="ev-gpu" />

      <Next>
        <NextLesson id="nm-floating-point">
          Two machines can run the same image, byte for byte, and still differ in the last digits of a sum. Next you
          look at the numbers themselves: how a float is stored, where it rounds, and how to compute well with it all
          the same.
        </NextLesson>
        <p>
          <strong className="font-medium">Training on many machines.</strong> A run on 64 machines is 64 containers from
          one digest, with one lockfile inside. They find each other by a name and a port, as your service found its
          database, and one machine with an older driver is enough to stop them all.
        </p>
        <p>
          <strong className="font-medium">Reproducible research.</strong> A commit, a digest, a seed and the
          data&rsquo;s hash, kept beside every number in a table. With those, somebody else can ask whether a result is
          true, and so can you, a year later.
        </p>
      </Next>
    </>
  );
}
