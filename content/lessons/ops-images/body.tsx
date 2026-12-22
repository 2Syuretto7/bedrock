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
import { LayerCache } from "@/components/viz/lazy";

/** Git, CI and containers, lesson 6: Images and Dockerfiles. */
export default function Body() {
  return (
    <>
      <p>
        Your training script needs Python 3.14, eleven libraries, one of which needs a C library, and a tool that you
        installed by hand and forgot. On your laptop that is all there. On four hundred machines in a data centre it is
        not. You could write a long page of instructions. Or you could send the files.
      </p>

      <h2 className="text-h4">Files in layers</h2>
      <Definition term="Image">
        <p>
          All the files that a program needs, from <Code>/bin/sh</Code> to your code, with the command that starts it
          and the variables it expects. An image is never changed. You run it, and what runs is a container, which is
          the next lesson.
        </p>
      </Definition>
      <p>
        The files are kept as a stack of layers. Each layer holds what one step of the build changed: files that are
        new, files that are different, and marks for files that are gone. What a program sees is the stack from above.
        Where two layers have the same path, the upper one counts.
      </p>
      <Picture>
        <p>
          Sheets of glass, one on another, each painted here and there. Look down and you see one picture. To rub
          something out on a lower sheet you can only put paint over it on a new one. It is out of sight, and it is
          still there.
        </p>
      </Picture>
      <Principle name="A layer is kept once">
        <p>
          A layer is named by a hash of what is in it, so two images that begin with the same steps share those layers.
          Ten services on the same Python image of 120 MB, with 20 MB each of their own, take 320 MB and not 1,400. A
          machine that has the first nine pulls 20 MB for the tenth.
        </p>
      </Principle>
      <Table
        label="Three names for an image"
        columns={["Name", "What it is"]}
        rows={[
          [
            <Code key="1">python:3.14-slim</Code>,
            "a repository and a tag; the tag may be moved to another image tomorrow",
          ],
          [<Code key="2">ghcr.io/lab/app:1.4</Code>, "the same, with the registry it is kept in"],
          [<Code key="3">python@sha256:9f2c…</Code>, "a digest, a hash of the image itself; it can never mean another"],
        ]}
      />
      <Gap>
        <p>
          <Code>latest</Code> is a tag like any other, the one you get if you name none. It does not mean the newest,
          only whatever was last given that name. For something that must run the same next month, name the digest.
        </p>
      </Gap>
      <Slot id="im-layers" />

      <h2 className="text-h4">Writing down how it is built</h2>
      <Example name="An image for a Python service">
        <CodeBlock label="Dockerfile">{`FROM python:3.14-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER nobody
CMD ["python", "serve.py"]`}</CodeBlock>
        <CodeBlock label="At the terminal">{`docker build -t lab/app:1.4 .
docker run lab/app:1.4`}</CodeBlock>
      </Example>
      <Table
        label="The words of a Dockerfile"
        columns={["Word", "What it does"]}
        rows={[
          [<Code key="f">FROM</Code>, "names the image to start from"],
          [<Code key="w">WORKDIR</Code>, "makes a folder and goes into it"],
          [<Code key="c">COPY</Code>, "brings in files from your folder"],
          [<Code key="r">RUN</Code>, "runs a command during the build, and keeps the files it changed"],
          [<Code key="e">ENV</Code>, "sets a variable, in the build and in every container"],
          [<Code key="u">USER</Code>, "says which user the rest runs as; without it, that is root"],
          [<Code key="m">CMD</Code>, "says what a container runs, and runs nothing now"],
        ]}
      />
      <p>
        The dot at the end of <Code>docker build</Code> is the folder whose files the build may see. A file called{" "}
        <Code>.dockerignore</Code> lists what to leave out of it, such as <Code>.git</Code>, data, and anything with a
        password in it.
      </p>
      <Principle name="When a step is taken from the cache">
        <p>
          If the step before it was, and its own input is the same as last time. For <Code>COPY</Code> the input is the
          contents of the files; when they were saved does not matter. For <Code>RUN</Code> it is the text of the
          command, and nothing more. Once one step runs again, every step after it does.
        </p>
      </Principle>
      <Interactive name="What runs again">
        <p className="text-body text-ink-secondary">
          Take the first Dockerfile, change <Code>app.py</Code>, and see what one line of code costs. Then do the same
          with the second. Find a change that costs the same in both.
        </p>
        <LayerCache />
      </Interactive>
      <p>
        So the order matters. Put first what seldom changes: the system, then the libraries, and the code last. That is
        why the list of requirements is copied by itself, ahead of the rest.
      </p>
      <Gap>
        <p>
          The text of <Code>RUN apt-get update</Code> is the same next month, so the cache gives you this month&rsquo;s
          list of packages, and an install in a step after it asks for versions that are no longer there. Write both in
          one step: <Code>RUN apt-get update && apt-get install -y curl</Code>.
        </p>
      </Gap>
      <Slot id="df-cache" />

      <h2 className="text-h4">Leaving things out</h2>
      <p>
        To compile a program you need a compiler, headers and the source. To run it you need the program. Yet it is easy
        to ship all of it, two gigabytes to print hello.
      </p>
      <Example name="Deleted, and still there">
        <CodeBlock label="Dockerfile">{`FROM python:3.14-slim
RUN curl -o /tmp/data.tar https://data.example/set.tar
RUN python /prepare.py /tmp/data.tar
RUN rm /tmp/data.tar`}</CodeBlock>
        <p>
          The last step hides the file. The layer of the second step still has it, and everyone who pulls the image
          pulls it. Fetch it, use it and delete it in one <Code>RUN</Code>, joined with <Code>&&</Code>, and no layer
          ever holds it.
        </p>
      </Example>
      <Gap>
        <p>
          The same is true of a password. <Code>COPY key.pem .</Code> and then <Code>RUN rm key.pem</Code> gives the key
          to anyone who has the image and opens its layers. A build that needs one should be given it for a single step,
          with <Code>RUN --mount=type=secret</Code>, which leaves nothing in any layer.
        </p>
      </Gap>
      <Definition term="Multi-stage build">
        <p>
          A Dockerfile with more than one <Code>FROM</Code>. Each begins a new stage, an image of its own. A later stage
          takes files from an earlier one with <Code>COPY --from</Code>, and only the last stage is the image you get.
        </p>
      </Definition>
      <Example name="Build in one, run in another">
        <CodeBlock label="Dockerfile">{`FROM gcc:15 AS build
COPY tokenise.c .
RUN gcc -O2 -static -o /tokenise tokenise.c

FROM alpine:3.22
COPY --from=build /tokenise /usr/local/bin/tokenise
CMD ["tokenise"]`}</CodeBlock>
        <p>
          The first image has a compiler and is over a gigabyte. The second is a few megabytes and the program. The
          program is linked statically, since the C library it would look for is not the same in both.
        </p>
      </Example>
      <Principle name="Ship what runs">
        <p>
          Less to pull means that a new machine is at work sooner. And whatever is not in the image cannot have a hole
          in it, and cannot be used by someone who got in.
        </p>
      </Principle>
      <Check>
        <p>
          A Dockerfile installs a compiler in its first <Code>RUN</Code>, builds a library in the second, and removes
          the compiler in the third. The image is 900 MB, as large as without the third. Why, and what are the two ways
          out?
        </p>
        <Answer>
          <p>
            The compiler is in the layer of the first step, and a later layer can only hide it. Either do all three in
            one <Code>RUN</Code>, so that the compiler is gone before the layer is kept, or build in a first stage and
            copy the library into a second. The second way keeps the steps apart, so the cache still helps.
          </p>
        </Answer>
      </Check>
      <Slot id="ms-small" />

      <Next>
        <NextLesson id="ops-containers">
          An image is files that do nothing. Next you run it, and see what a container is: a process like any other,
          with files, a network and limits of its own.
        </NextLesson>
        <p>
          <strong className="font-medium">Images on a cluster.</strong> When a training job starts on 500 machines, they
          all pull the same image at once, and with drivers and libraries it may be 20 GB. Then the order of the layers
          decides whether the job starts in one minute or in twenty.
        </p>
      </Next>
    </>
  );
}
