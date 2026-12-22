import "server-only";
import { amount, heredoc, lines, session, term, typedNumber, typedSession, typedWord, writes } from "@/content/ops";

const LAYERS = { concept: "ops.images", slot: "im-layers" };
const CACHE = { concept: "ops.dockerfiles", slot: "df-cache" };
const SMALL = { concept: "ops.multi-stage", slot: "ms-small" };

/** A Dockerfile, and the session that asks real Docker what the question asks (tests/unit/support/docker.ts). */
const image = (file: string[], ...script: string[]) => ({
  code: lines(file),
  lang: "dockerfile" as const,
  run: { docker: lines(script) },
});

const PROJECT = ["echo 'print(1)' > app.py", "echo fastapi > requirements.txt", "echo notes > README.md"];

const SERVICE = [
  "FROM python:3.14-slim",
  "WORKDIR /app",
  "COPY requirements.txt .",
  "RUN pip install -r requirements.txt",
  "COPY . .",
  'CMD ["python", "app.py"]',
];

/** The questions written for Images and Dockerfiles, each served as written. */
export const questions = [
  // Images.
  session(
    { ...LAYERS, id: "im-moved-tag", seconds: 65 },
    [
      heredoc("Dockerfile", 'FROM alpine:3.22\nCOPY version /version\nCMD ["cat", "/version"]'),
      "echo one > version",
      "docker build -q -t lab/app:latest . > /dev/null",
      "docker tag lab/app:latest lab/app:1.0",
      "echo two > version",
      "docker build -q -t lab/app:latest . > /dev/null",
      "docker run --rm lab/app:latest",
      "docker run --rm lab/app:1.0",
    ],
    "two\none",
    ["two\ntwo", "one\none", "one\ntwo"],
    {
      explanation:
        "docker tag gives the first image a second name. The second build makes another image and moves latest to it. 1.0 still names the first.",
      hints: ["How many images are there in the end?", "Which of the names does the second build move?"],
    },
  ),
  term(
    { ...LAYERS, id: "im-same-next-month", seconds: 40 },
    "A paper says which image its results were made with. In five years, which name is certain to mean that very image, if it is still kept anywhere?",
    "lab/train@sha256:1c9e07",
    ["lab/train:latest", "lab/train:2.4", "lab/train:2026-12-22"],
    {
      accept: ["the digest", "the one with the digest"],
      explanation:
        "What stands after the @ is a digest, a hash of the image itself. Any tag, even one that looks like a date, can be moved to another image by whoever owns the name.",
      hints: ["Which of these names can someone give to another image?", "What is a hash made from?"],
    },
  ),
  term(
    { ...LAYERS, id: "im-start-is-quick", seconds: 45 },
    "Fifty containers start from one image of 2 GB on one machine, and nothing has been written yet. How often is the image's 2 GB on the disk?",
    "once",
    ["50 times", "51 times", "not at all"],
    {
      accept: ["1", "one time", "1 time", "only once", "just once"],
      explanation:
        "All of them read the same layers, which none of them can change. Each has only a thin layer of its own for what it writes, and that is why a container starts in a fraction of a second.",
      hints: ["Can a container change a layer of its image?", "Then does it need a copy?"],
    },
  ),
  amount(
    { ...LAYERS, id: "im-shared-disk", seconds: 50 },
    "Six services are built on the same base image of 150 MB. Each adds 30 MB of layers of its own. How many MB do the six images take on one machine?",
    330,
    [1080, 180, 900],
    {
      explanation: "The base's layers are kept once, and each service adds its own: 150 + 6 × 30 = 330.",
      hints: ["How often is a layer kept that six images share?", "What does each service add?"],
      check: "150 + 6 * 30",
    },
  ),
  amount(
    { ...LAYERS, id: "im-how-many-layers", seconds: 55 },
    "How many layers with files in them does this image have on top of those of `alpine:3.22`?",
    3,
    [5, 4, 2],
    {
      ...image(
        [
          "FROM alpine:3.22",
          "ENV MODE=fast",
          "COPY app.py /app.py",
          "RUN echo ready > /ready",
          "RUN echo done > /done",
          'CMD ["cat", "/ready"]',
        ],
        ...PROJECT,
        "docker build -q -t made . > /dev/null 2>&1",
        "echo $(($(docker image inspect --format '{{len .RootFS.Layers}}' made) - $(docker image inspect --format '{{len .RootFS.Layers}}' alpine:3.22)))",
      ),
      explanation:
        "COPY and the two RUNs each change files, and each makes a layer. ENV and CMD change no file: they are notes that go with the image.",
      hints: ["A layer holds the files that a step changed.", "Which of the steps change a file?"],
    },
  ),
  typedSession(
    { ...LAYERS, id: "im-never-changed", seconds: 110 },
    [
      heredoc("Dockerfile", "FROM alpine:3.22\nRUN echo first > /note"),
      "docker build -q -t lab/note . > /dev/null",
      "docker run --rm lab/note sh -c 'echo second > /note; cat /note'",
      "docker run --rm lab/note cat /note",
    ],
    "second\nfirst",
    {
      explanation:
        "What the first container writes goes into a layer of its own, on top of the image, and is thrown away with it. The image is as it was built, so the second container finds what the build wrote.",
      hints: [
        "Can a container change the image that it was started from?",
        "What does the second container start with?",
      ],
    },
  ),
  typedNumber(
    { ...LAYERS, id: "im-pull", seconds: 100 },
    "Version 1 of an image has layers of 80, 300, 40 and 5 MB, from the bottom up. In version 2 only the third step runs again, and what comes after it. The new third layer has 45 MB and the fourth 5. A machine that has version 1 pulls version 2. How many MB does it fetch?",
    50,
    {
      explanation:
        "The two lowest layers are the same as in version 1, so they are there already. The other two are new: 45 + 5 = 50. The libraries of 300 MB are below the code, and stay where they are.",
      hints: ["Which layers do the two versions share?", "Does the machine fetch a layer that it has?"],
      check: "45 + 5",
    },
  ),
  typedWord({ ...LAYERS, id: "im-top-counts", seconds: 90 }, "What does a container of this image print?", "blue", {
    ...image(
      [
        "FROM alpine:3.22",
        "RUN echo red > /colour",
        "RUN cp /colour /colour.old",
        "RUN echo blue > /colour",
        "RUN rm /colour.old",
        'CMD ["cat", "/colour"]',
      ],
      "docker build -q -t made . > /dev/null 2>&1",
      "docker run --rm made",
    ),
    explanation:
      "Two layers have the file /colour, those of the first step and the third, and the upper one says blue. The copy that is deleted at the end is another file.",
    hints: ["Which steps write the file /colour?", "If two layers have the same path, which one counts?"],
  }),
  writes(
    { ...LAYERS, id: "im-write-view", difficulty: 1 },
    'Write `view(layers)`, which gives the files that a container sees. `layers` is a list of dicts from the bottom up, each from a path such as `"/app/run.py"` to that file\'s text, or to `None` if the layer deletes that path. Deleting a folder deletes everything below it that lower layers have, though not what the same layer puts there. Return a dict from each path that is left to a pair: the text, and the number of the layer it comes from, counting the lowest as 0.',
    {
      fileName: "layers.py",
      starterCode: `def view(layers):
    """The files a container sees, and the layer that each one comes from."""
    files = {}
    for number, layer in enumerate(layers):
        for path, text in layer.items():
            files[path] = (text, number)
    return files
`,
      tests: `def test_one_layer():
    expect_equal(view([{"/a": "1"}]), {"/a": ("1", 0)})


def test_the_upper_one_counts():
    expect_equal(view([{"/a": "1", "/b": "2"}, {"/a": "3"}]), {"/a": ("3", 1), "/b": ("2", 0)})


def test_a_deleted_file():
    expect_equal(view([{"/a": "1", "/b": "2"}, {"/a": None}]), {"/b": ("2", 0)})


def test_deleted_and_made_again():
    expect_equal(view([{"/a": "1"}, {"/a": None}, {"/a": "2"}]), {"/a": ("2", 2)})


def test_a_deleted_folder():
    layers = [{"/tmp/x/a": "1", "/tmp/x/deep/b": "2", "/tmp/xy": "3"}, {"/tmp/x": None}]
    expect_equal(view(layers), {"/tmp/xy": ("3", 0)})


def test_a_folder_emptied_and_filled_in_one_layer():
    layers = [{"/app/old.py": "1", "/app/run.py": "2"}, {"/app/run.py": "3", "/app": None}]
    expect_equal(view(layers), {"/app/run.py": ("3", 1)})


def test_deleting_what_is_not_there():
    expect_equal(view([{"/a": None}, {"/b": "1"}]), {"/b": ("1", 1)})


def test_an_empty_file_is_a_file():
    expect_equal(view([{"/a": ""}]), {"/a": ("", 0)})


def test_no_layers():
    expect_equal(view([]), {})


def test_layers_are_left_alone():
    layers = [{"/a": "1"}, {"/a": None}]
    view(layers)
    expect_equal(layers, [{"/a": "1"}, {"/a": None}])
`,
      solution: `def view(layers):
    """The files a container sees, and the layer that each one comes from."""
    files = {}
    for number, layer in enumerate(layers):
        gone = [path for path, text in layer.items() if text is None]
        files = {
            path: found
            for path, found in files.items()
            if not any(path == g or path.startswith(g + "/") for g in gone)
        }
        for path, text in layer.items():
            if text is not None:
                files[path] = (text, number)
    return files
`,
      hints: [
        "Take a layer in two goes: first all that it deletes, and then all that it writes.",
        "A path lies below a folder if it begins with the folder's path and a slash.",
        "An empty text is not None.",
      ],
    },
  ),

  // Dockerfiles and the build cache.
  amount(
    { ...CACHE, id: "df-code-change", seconds: 60 },
    "The image has been built. You change `app.py` and build again. How many of the steps after `FROM` run again, `CMD` left out?",
    1,
    [4, 2, 0],
    {
      ...image(SERVICE, ...PROJECT, "ran > /dev/null", "echo 'print(2)' > app.py", "ran"),
      explanation:
        "WORKDIR, the copy of requirements.txt and the install have the same input as before, so they come from the cache. Only COPY . . reads app.py.",
      hints: ["Which is the first step that reads app.py?", "What comes after it?"],
    },
  ),
  amount(
    { ...CACHE, id: "df-wrong-order", seconds: 60 },
    "The image has been built. You change `app.py` and build again. How many of the steps after `FROM` run again, `CMD` left out?",
    2,
    [1, 3, 0],
    {
      ...image(
        [
          "FROM python:3.14-slim",
          "WORKDIR /app",
          "COPY . .",
          "RUN pip install -r requirements.txt",
          'CMD ["python", "app.py"]',
        ],
        ...PROJECT,
        "ran > /dev/null",
        "echo 'print(2)' > app.py",
        "ran",
      ),
      explanation:
        "COPY . . reads app.py, so it runs again. The install comes after it, and runs again too, though the requirements are the same as before. That is a minute or more for every change to the code.",
      hints: ["Which is the first step that reads app.py?", "What happens to the steps after one that ran?"],
    },
  ),
  term(
    { ...CACHE, id: "df-old-list", seconds: 50 },
    "A Dockerfile has `RUN apt-get update` and, as its next step, `RUN apt-get install -y curl`. In March you add `git` to the second line and build on the machine where you built it in January. Which list of packages does the install use?",
    "January's",
    ["March's", "none", "both lists"],
    {
      accept: ["January", "the one from January", "the old one", "the list from January"],
      explanation:
        "The text of the first step is the same, so it comes from the cache, with January's list. The versions on it may be gone from the server. Write both in one RUN, and a change to either runs the two.",
      hints: ["Has the text of the first step changed?", "Does Docker look at what a command would do today?"],
    },
  ),
  term(
    { ...CACHE, id: "df-ignore", seconds: 40 },
    "`COPY . .` brings in the folder `.git` and a file with passwords. In which file do you list what the build is not to see?",
    ".dockerignore",
    [".gitignore", "Dockerfile", ".env"],
    {
      accept: ["dockerignore", "the .dockerignore", "a .dockerignore"],
      explanation:
        "What .dockerignore names is never sent to the build, so no COPY can bring it in, and a change to it runs nothing again. .gitignore is Git's and means nothing to Docker.",
      hints: ["Its name begins with a dot.", "It does for Docker what another file does for Git."],
    },
  ),
  term(
    { ...CACHE, id: "df-when-cmd", seconds: 40 },
    "Which word of a Dockerfile gives a command that is not run while the image is built, only when a container starts?",
    "CMD",
    ["RUN", "COPY", "FROM"],
    {
      accept: ["cmd", "the CMD", "CMD or ENTRYPOINT", "ENTRYPOINT"],
      explanation:
        "CMD writes the command into the image and runs nothing. RUN runs its command during the build and keeps the files that it changed.",
      hints: ["It stands on the last line, as a rule."],
    },
  ),
  typedNumber(
    { ...CACHE, id: "df-touched", seconds: 90 },
    "The image has been built. You run `touch app.py`, which gives the file a new time and leaves its contents alone, and build again. How many of the steps after `FROM` run again, `CMD` left out?",
    0,
    {
      ...image(SERVICE, ...PROJECT, "ran > /dev/null", "touch -d '2 days' app.py", "ran"),
      explanation:
        "For COPY the input is what is in the files. The time at which they were saved is no part of it, so nothing has changed. make would have built again, for it does go by the time.",
      hints: ["What does Docker compare to see whether a COPY has the same input?"],
    },
  ),
  typedNumber(
    { ...CACHE, id: "df-new-library", seconds: 100 },
    "The image has been built. You add a line to `requirements.txt` and another to `README.md`, and build again. How many of the steps after `FROM` run again, `CMD` left out?",
    4,
    {
      ...image(
        [
          "FROM python:3.14-slim",
          "WORKDIR /app",
          "RUN apt-get install -y curl",
          "COPY requirements.txt .",
          "RUN pip install -r requirements.txt",
          "COPY . .",
          "RUN python -m compileall .",
          'CMD ["python", "app.py"]',
        ],
        ...PROJECT,
        "ran > /dev/null",
        "echo httpx >> requirements.txt",
        "echo more >> README.md",
        "ran",
      ),
      explanation:
        "The copy of requirements.txt is the first step with a new input. It runs, and so does all that follows: the install, the copy of everything and the last RUN. WORKDIR and curl come from the cache.",
      hints: ["Which is the first step that reads one of the two files?", "Count it and every step after it."],
    },
  ),
  typedNumber(
    { ...CACHE, id: "df-minutes", seconds: 120, difficulty: 0.75 },
    "A build has four steps after `FROM`. A: copy the list of requirements, no time. B: install them, 3 minutes. C: copy the code, no time. D: compile it, 2 minutes. In a week the requirements change twice and the code alone 30 times, each time with a new build. How many minutes of building is that?",
    70,
    {
      explanation:
        "A change to the requirements runs all four steps, 5 minutes, and a change to the code alone runs C and D, 2 minutes: 2 × 5 + 30 × 2 = 70. With the code copied first, every one of the 32 would take 5 minutes: 160.",
      hints: ["Which steps run after a change to the code alone?", "And after a change to the requirements?"],
      check: "2 * (3 + 2) + 30 * 2",
    },
  ),
  writes(
    { ...CACHE, id: "df-write", difficulty: 1 },
    'Write `rebuilt(steps, before, after)`, which gives the numbers of the steps that a second build runs, counting from 0. Each step is a pair: `("RUN", command)`, `("COPY", path)` or `("ENV", text)`. A path is a file such as `app.py`, a folder ending in `/`, or `"."` for everything. `before` and `after` are dicts from each file\'s path to its text, at the first build and at the second. The steps are the same in both. A `COPY` has a new input if a file that it copies was added, taken away or changed. An `ENV` step runs nothing, so it is never in the result.',
    {
      fileName: "rebuilt.py",
      starterCode: `def rebuilt(steps, before, after):
    """The steps that a second build runs, by number."""
    changed = {path for path in after if before[path] != after[path]}
    return [n for n, (kind, what) in enumerate(steps) if kind == "COPY" and what in changed]
`,
      tests: `steps = [
    ("ENV", "MODE=fast"),
    ("COPY", "requirements.txt"),
    ("RUN", "pip install -r requirements.txt"),
    ("COPY", "lab/"),
    ("ENV", "LEVEL=2"),
    ("RUN", "python -m compileall lab"),
    ("COPY", "."),
]
files = {"requirements.txt": "numpy", "lab/train.py": "1", "lab/deep/model.py": "2", "README.md": "hello"}


def changed(**more):
    return files | {k.replace("__", "/").replace("_dot_", "."): v for k, v in more.items()}


def test_nothing_changed():
    expect_equal(rebuilt(steps, files, dict(files)), [])


def test_the_first_copy():
    expect_equal(rebuilt(steps, files, files | {"requirements.txt": "numpy\\nhttpx"}), [1, 2, 3, 5, 6])


def test_a_file_in_a_folder():
    expect_equal(rebuilt(steps, files, files | {"lab/train.py": "3"}), [3, 5, 6])
    expect_equal(rebuilt(steps, files, files | {"lab/deep/model.py": "3"}), [3, 5, 6])


def test_only_the_last():
    expect_equal(rebuilt(steps, files, files | {"README.md": "bye"}), [6])


def test_a_new_file():
    expect_equal(rebuilt(steps, files, files | {"lab/new.py": ""}), [3, 5, 6])
    expect_equal(rebuilt(steps, files, files | {"labels.txt": "x"}), [6])


def test_a_file_taken_away():
    less = {k: v for k, v in files.items() if k != "lab/train.py"}
    expect_equal(rebuilt(steps, files, less), [3, 5, 6])


def test_no_step_reads_it():
    expect_equal(rebuilt(steps[:4], files, files | {"README.md": "bye"}), [])


def test_no_steps():
    expect_equal(rebuilt([], files, {}), [])
`,
      solution: `def copies(what, path):
    return what == "." or path == what or (what.endswith("/") and path.startswith(what))


def rebuilt(steps, before, after):
    """The steps that a second build runs, by number."""
    changed = {p for p in before.keys() | after.keys() if before.get(p) != after.get(p)}
    runs = []
    broken = False
    for number, (kind, what) in enumerate(steps):
        if kind == "COPY" and any(copies(what, path) for path in changed):
            broken = True
        if broken and kind != "ENV":
            runs.append(number)
    return runs
`,
      hints: [
        "First find every path whose text differs, those on one side only among them.",
        "Go through the steps and remember whether one has run yet. After that they all do.",
        "Write a function that tells whether a COPY takes a path.",
      ],
    },
  ),

  // Small images.
  amount(
    { ...SMALL, id: "ms-deleted-later", seconds: 55 },
    "The first step writes a file of 40 MB. How many MB does the image have on top of its base?",
    40,
    [0, 80, 20],
    {
      ...image(
        ["FROM alpine:3.22", "RUN head -c 40000000 /dev/zero > /data.bin", "RUN rm /data.bin"],
        "docker build -q -t made . > /dev/null 2>&1",
        "megabytes made",
      ),
      explanation:
        "The layer of the first step has the file and is never changed. The second step's layer only says that the file is gone. Nobody can see it, and everybody pulls it.",
      hints: ["What is in the layer of the first step?", "Can a later step change that layer?"],
    },
  ),
  amount(
    { ...SMALL, id: "ms-one-step", seconds: 55 },
    "The step writes files of 40 MB and of 5 MB, and deletes the larger. How many MB does the image have on top of its base?",
    5,
    [45, 40, 0],
    {
      ...image(
        [
          "FROM alpine:3.22",
          "RUN head -c 40000000 /dev/zero > /data.bin \\",
          " && head -c 5000000 /dev/zero > /result.bin \\",
          " && rm /data.bin",
        ],
        "docker build -q -t made . > /dev/null 2>&1",
        "megabytes made",
      ),
      explanation:
        "A layer is what a step has changed when it is over. By then the large file is gone, so only the 5 MB that are left go into the layer.",
      hints: ["When is a step's layer made: as it goes, or at its end?", "Which files are there at that moment?"],
    },
  ),
  term(
    { ...SMALL, id: "ms-secret", seconds: 45 },
    "A Dockerfile has `COPY key.pem /key.pem`, a `RUN` that uses it, and then `RUN rm /key.pem`. Someone pulls the image. Where can they find the key?",
    "in a layer",
    ["nowhere", "in /key.pem", "in the Dockerfile"],
    {
      accept: ["a layer", "in the layer", "in its layer", "in the layer of the copy", "in the COPY layer"],
      explanation:
        "The layer of the COPY holds the key, and anyone with the image can unpack its layers one by one. Deleting it later only hides it from a container.",
      hints: ["Is a layer changed by a step that comes after it?", "What does someone have who has the image?"],
    },
  ),
  term(
    { ...SMALL, id: "ms-copy-from", seconds: 45 },
    "The gap stands for a word that takes the program out of the first stage. What goes there?",
    "--from=build",
    ["--stage=build", "FROM build", "build:"],
    {
      ...image(
        [
          "FROM gcc:15 AS build",
          "RUN echo program > /tool",
          "",
          "FROM alpine:3.22",
          "COPY ____ /tool /tool",
          'CMD ["cat", "/tool"]',
        ],
        "for way in --stage=build 'FROM build' build: --from=build; do",
        '  sed "s|____|$way|" Dockerfile > try',
        '  docker build -q -t made -f try . > /dev/null 2>&1 && echo "$way"',
        "done",
      ),
      accept: ["from=build"],
      explanation:
        "COPY takes files from your folder unless --from names a stage. AS build gave the first one its name. Everything else in that stage is left behind.",
      hints: ["What is the first stage called?", "It is an option of COPY, so it begins with two dashes."],
    },
  ),
  term(
    { ...SMALL, id: "ms-which-is-kept", seconds: 40 },
    "A Dockerfile has three stages, called `deps`, `build` and `run`, in that order. You run `docker build -t lab/app .`. Which stage does `lab/app` name?",
    "run",
    ["deps", "build", "all three"],
    {
      accept: ["the run stage", "the last", "the last stage", "the last one"],
      explanation:
        "The image you get is the last stage. The others are built only as far as it needs them. docker build --target build would stop at the second.",
      hints: ["The stages before are there to make something for a later one."],
    },
  ),
  typedNumber(
    { ...SMALL, id: "ms-two-stages", seconds: 100 },
    "How many MB does the finished image have on top of `alpine:3.22`?",
    7,
    {
      ...image(
        [
          "FROM alpine:3.22 AS build",
          "RUN head -c 30000000 /dev/zero > /compiler",
          "RUN head -c 7000000 /dev/zero > /program",
          "RUN head -c 2000000 /dev/zero > /program.log",
          "",
          "FROM alpine:3.22",
          "COPY --from=build /program /program",
        ],
        "docker build -q -t made . > /dev/null 2>&1",
        "megabytes made",
      ),
      explanation:
        "Only the last stage is the image. It begins again from the base, and has one layer more, with the program of 7 MB. The compiler and the log were in the first stage.",
      hints: ["Which stage is the image that you get?", "What does that stage add to its base?"],
    },
  ),
  typedNumber(
    { ...SMALL, id: "ms-changed-owner", seconds: 110, difficulty: 0.75 },
    "The first step writes a file of 20 MB. The second changes only who may read it. How many MB does the image have on top of its base?",
    40,
    {
      ...image(
        ["FROM alpine:3.22", "RUN head -c 20000000 /dev/zero > /model.bin", "RUN chmod 600 /model.bin"],
        "docker build -q -t made . > /dev/null 2>&1",
        "megabytes made",
      ),
      explanation:
        "A layer holds whole files. Whatever a step changes about a file, even its permissions alone, the whole file goes into the new layer: 20 + 20 = 40. COPY --chmod=600 sets them as the file comes in.",
      hints: [
        "What goes into a layer when a file from below is changed in any way?",
        "Does a layer hold parts of files?",
      ],
    },
  ),
  typedWord(
    { ...SMALL, id: "ms-what-is-there", seconds: 100 },
    "Someone runs `cat /notes` in a container of this image. What is printed: `draft`, `final`, or `nothing`, since there is no such file?",
    "nothing",
    {
      ...image(
        [
          "FROM alpine:3.22 AS first",
          "RUN echo draft > /notes",
          "",
          "FROM first AS second",
          "RUN echo final > /notes && cp /notes /result",
          "",
          "FROM alpine:3.22",
          "COPY --from=second /result /answer",
        ],
        "docker build -q -t made . > /dev/null 2>&1",
        "docker run --rm made cat /notes 2> /dev/null || echo nothing",
      ),
      explanation:
        "The last stage begins from alpine and not from either of the others, and takes one file, which it calls /answer. No layer with /notes is below it.",
      hints: ["From which image does the last stage begin?", "Which files does it take, and what does it call them?"],
    },
  ),
  writes(
    { ...SMALL, id: "ms-write-wasted", difficulty: 0.75 },
    "Write `wasted(layers)`, which tells how much of an image nobody can use. `layers` is a list of dicts from the bottom up, each from a path to a file's size in bytes, or to `None` if the layer deletes that file. Return a dict from each path that wastes space to how many bytes of it are kept in layers and cannot be seen, because an upper layer has the same path or has deleted it. Leave out paths that waste nothing.",
    {
      fileName: "wasted.py",
      starterCode: `def wasted(layers):
    """For each path, the bytes that are kept and cannot be seen."""
    deleted = {path for layer in layers for path, size in layer.items() if size is None}
    return {path: layers[0].get(path, 0) for path in deleted}
`,
      tests: `def test_nothing_wasted():
    expect_equal(wasted([{"/a": 5}, {"/b": 7}]), {})
    expect_equal(wasted([]), {})


def test_deleted_later():
    expect_equal(wasted([{"/data": 400, "/app": 3}, {"/data": None}]), {"/data": 400})


def test_written_again():
    expect_equal(wasted([{"/m": 20}, {"/m": 20}]), {"/m": 20})
    expect_equal(wasted([{"/m": 20}, {"/m": 25}, {"/m": 30}]), {"/m": 45})


def test_deleted_and_written_again():
    expect_equal(wasted([{"/a": 5}, {"/a": None}, {"/a": 8}]), {"/a": 5})


def test_in_an_upper_layer():
    expect_equal(wasted([{}, {"/a": 5}, {"/b": 1}, {"/a": None}]), {"/a": 5})


def test_deleting_what_was_never_there():
    expect_equal(wasted([{"/a": None}, {"/b": 2}]), {})


def test_an_empty_file_wastes_nothing():
    expect_equal(wasted([{"/a": 0}, {"/a": None}]), {})


def test_layers_are_left_alone():
    layers = [{"/a": 5}, {"/a": None}]
    wasted(layers)
    expect_equal(layers, [{"/a": 5}, {"/a": None}])
`,
      solution: `def wasted(layers):
    """For each path, the bytes that are kept and cannot be seen."""
    kept = {}
    seen = {}
    for layer in layers:
        for path, size in layer.items():
            kept[path] = kept.get(path, 0) + (size or 0)
            seen[path] = size or 0
    return {path: kept[path] - seen[path] for path in kept if kept[path] > seen[path]}
`,
      hints: [
        "For each path, add up what all the layers keep of it.",
        "What can be seen is the size in the topmost layer that names the path, and 0 if that one deletes it.",
      ],
    },
  ),
];
