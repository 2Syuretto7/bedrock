import "server-only";
import { amount, lines, term, typedNumber, typedSession, typedWord, writes } from "@/content/ops";

const RESOLVE = { concept: "ops.resolution", slot: "ev-resolve" };
const LOCK = { concept: "ops.lockfiles", slot: "ev-lock" };
const GPU = { concept: "ops.gpu-images", slot: "ev-gpu" };

/** A table of versions, and an expression over it that works the answer out (tests/unit/support/ops.py). */
const table = (rows: string[], ops: string) => ({ code: lines(rows), lang: "text" as const, run: { ops } });

/** The questions written for Reproducible environments, each served as written. */
export const questions = [
  // Resolution.
  amount(
    { ...RESOLVE, id: "ev-one-of-each", seconds: 40 },
    "One package asks for `arrays<2` and another for `arrays>=2`. How many versions of `arrays` can one Python environment hold at a time?",
    1,
    [2, 0, 3],
    {
      explanation:
        "import arrays finds one folder of that name, so there is room for one version. These two packages cannot be in the same environment, unless another version of one of them asks for something else.",
      hints: ["What does import look for?"],
    },
  ),
  term(
    { ...RESOLVE, id: "ev-no-candidate", seconds: 45 },
    "The range is `>=1.4`. Which of these versions does the resolver take?",
    "1.10",
    ["1.9", "2.0rc1", "1.4"],
    {
      ...table(
        ["trainer 1.4", "trainer 1.9", "trainer 1.10", "trainer 2.0rc1"],
        'resolutions(index(shown), {"trainer": ">=1.4"})[0]["trainer"]',
      ),
      explanation:
        "Versions are compared number by number, and 10 is more than 9. 2.0rc1 is a candidate for a release, put out for testing, and is not taken unless somebody asks for it.",
      hints: ["Is 1.10 the same as 1.1?", "rc stands for release candidate."],
    },
  ),
  term(
    { ...RESOLVE, id: "ev-nothing-left", seconds: 45 },
    "A resolver has taken `trainer 3.1`, and then finds that no version of `arrays` lies in all the ranges. `trainer 3.0` exists too. What does it do next?",
    "take back trainer 3.1",
    ["stop with an error", "install two arrays", "ignore one range"],
    {
      accept: ["go back", "try trainer 3.0", "take back trainer", "backtrack"],
      explanation:
        "It undoes the last choice and tries the next older version, which may ask for something else. It gives up only when every choice has been tried.",
      hints: ["How did you search for a way through a maze?"],
    },
  ),
  term(
    { ...RESOLVE, id: "ev-library-range", seconds: 50 },
    "You publish a library that works with every `arrays` from 1.9 on, 2.x included, and have not tried 3. Which range should it ask for?",
    "arrays>=1.9,<3",
    ["arrays==2.1", "arrays<2", "arrays>=2.1,<2.2"],
    {
      accept: [">=1.9,<3", "arrays<3,>=1.9", "arrays >=1.9, <3"],
      explanation:
        "Whoever installs a library has others beside it, and each range that is narrower than it need be is a possible conflict. Say what is true: from 1.9, and below the version you have not tried.",
      hints: ["Who else in the environment may ask for arrays?", "Which versions does it work with?"],
    },
  ),
  term(
    { ...RESOLVE, id: "ev-who-asked", seconds: 40 },
    "Your project names one package, `httpx`. The install brings eight. Who asked for the other seven?",
    "httpx and its dependencies",
    ["Python itself", "the lockfile", "the operating system"],
    {
      accept: ["httpx", "httpx's dependencies", "the dependencies of httpx", "its dependencies", "dependencies"],
      explanation:
        "httpx asks for some, and those ask for more. The resolver has to suit all of them, the ones you have never heard of too.",
      hints: ["A package can ask for packages of its own."],
    },
  ),
  typedWord(
    { ...RESOLVE, id: "ev-after-release", seconds: 130, difficulty: 0.75 },
    "The project asks for `trainer` and `tokens>=3.1`. Which version of `trainer` is installed?",
    "1.2",
    {
      ...table(
        [
          "trainer 1.3 needs arrays<2",
          "trainer 1.2 needs arrays>=1.9 and plots<5",
          "trainer 1.1 needs arrays>=1.9",
          "tokens 3.1 needs arrays>=2.1",
          "tokens 3.0 needs arrays>=1.9",
          "arrays 2.1",
          "arrays 1.9",
          "plots 5.0",
          "plots 4.8",
        ],
        'resolutions(index(shown), {"trainer": "", "tokens": ">=3.1"})[0]["trainer"]',
      ),
      explanation:
        "tokens must be 3.1, which needs arrays 2.1. trainer 1.3 does not accept that. 1.2 does, and it brings plots, for which 4.8 is allowed.",
      hints: [
        "Which version of tokens is allowed, and what does it ask for?",
        "Go through the versions of trainer from the newest.",
      ],
    },
  ),
  typedNumber(
    { ...RESOLVE, id: "ev-how-many-sets", seconds: 150, difficulty: 1 },
    "The project asks for `trainer` and `tokens`. How many different sets of three versions suit everybody?",
    4,
    {
      ...table(
        [
          "trainer 2.0 needs arrays>=2",
          "trainer 1.0 needs arrays<2",
          "tokens 3.1 needs arrays>=2.1",
          "tokens 3.0 needs arrays>=1.9",
          "arrays 2.1",
          "arrays 2.0",
          "arrays 1.9",
        ],
        'len(resolutions(index(shown), {"trainer": "", "tokens": ""}))',
      ),
      explanation:
        "Take each version of arrays. With 2.1: trainer 2.0, and either tokens, which is two sets. With 2.0: trainer 2.0 and tokens 3.0. With 1.9: trainer 1.0 and tokens 3.0. Together four.",
      hints: ["Begin with arrays, since everybody asks for it.", "For each of its versions, who can be beside it?"],
    },
  ),
  typedWord(
    { ...RESOLVE, id: "ev-widen-which", seconds: 120 },
    "Your project asks for `trainer<2` and `tokens>=3.1`. The resolver says: because `trainer<2` depends on `arrays<2` and `tokens>=3.1` depends on `arrays>=2.1`, your requirements are unsatisfiable. You need the new `tokens`, and `trainer 2.0` accepts `arrays>=2`. For which package do you change the range?",
    "trainer",
    {
      accept: ["trainer<2", "for trainer", "the trainer"],
      explanation:
        "arrays is where the two disagree, but you do not ask for arrays yourself. tokens has to stay, so trainer must be allowed to be 2.0, and then arrays 2.1 suits both.",
      hints: ["Which two requests are your own?", "Which of the two can you do without?"],
    },
  ),
  writes(
    { ...RESOLVE, id: "ev-write-newest", difficulty: 0.5 },
    'Write `newest(versions, ranges)`, which gives the newest version that lies in all the ranges, or `None`. `versions` is a list such as `["1.9", "1.10", "2.0"]`, in any order. Each range is a string such as `">=1.9,<2"`: one or more conditions with commas between, each one of `>=`, `<=`, `>`, `<`, `==` and `!=` and a version. Versions compare number by number, and `2` is the same as `2.0`. Return the version as it is written in the list.',
    {
      fileName: "newest.py",
      starterCode: `def newest(versions, ranges):
    """The newest version in every range, or None."""
    fit = [v for v in versions if all(v >= r.removeprefix(">=") for r in ranges)]
    return max(fit, default=None)
`,
      tests: `def test_one_range():
    expect_equal(newest(["1.9", "2.0", "2.1"], [">=1.9"]), "2.1")
    expect_equal(newest(["1.9", "2.0", "2.1"], ["<2"]), "1.9")


def test_ten_is_more_than_nine():
    expect_equal(newest(["1.9", "1.10", "1.2"], [">=1.2"]), "1.10")
    expect_equal(newest(["1.9", "1.10"], ["<1.10"]), "1.9")


def test_a_range_with_two_ends():
    expect_equal(newest(["1.8", "1.9", "1.12", "2.0"], [">=1.9,<2"]), "1.12")


def test_several_ranges():
    expect_equal(newest(["1.9", "2.0", "2.1", "3.0"], [">=1.9", "<3", "!=2.1"]), "2.0")


def test_all_the_signs():
    versions = ["1.0", "1.1", "1.2"]
    expect_equal(newest(versions, ["<=1.1"]), "1.1")
    expect_equal(newest(versions, [">1.1"]), "1.2")
    expect_equal(newest(versions, ["==1.0"]), "1.0")
    expect_equal(newest(versions, [">1.2"]), None)


def test_none():
    expect_equal(newest(["1.9", "2.0"], ["<2", ">=2"]), None)
    expect_equal(newest([], [">=1"]), None)


def test_no_ranges():
    expect_equal(newest(["1.9", "1.10"], []), "1.10")


def test_shorter_and_longer():
    expect_equal(newest(["2.0", "1.9.5"], ["<2"]), "1.9.5")
    expect_equal(newest(["2.0.0", "1.0"], ["==2"]), "2.0.0")
    expect_equal(newest(["2.0.1"], ["<=2"]), None)


def test_spaces():
    expect_equal(newest(["1.9", "2.0"], [">= 1.9, < 2"]), "1.9")
`,
      solution: `import operator

SIGNS = {
    ">=": operator.ge,
    "<=": operator.le,
    "==": operator.eq,
    "!=": operator.ne,
    ">": operator.gt,
    "<": operator.lt,
}


def numbers(version):
    """The numbers of a version, without zeros at the end."""
    parts = [int(part) for part in version.split(".")]
    while parts and parts[-1] == 0:
        parts.pop()
    return parts


def holds(version, condition):
    condition = condition.strip()
    # The signs of two characters come first, so that >= is not read as >.
    for sign, compare in SIGNS.items():
        if condition.startswith(sign):
            return compare(numbers(version), numbers(condition.removeprefix(sign).strip()))
    raise ValueError(f"cannot read {condition}")


def newest(versions, ranges):
    """The newest version in every range, or None."""
    conditions = [c for r in ranges for c in r.split(",")]
    fit = [v for v in versions if all(holds(v, c) for c in conditions)]
    return max(fit, key=numbers, default=None)
`,
      hints: [
        "Turn each version into a list of numbers. Python compares lists from the left.",
        "2 and 2.0 are the same version, so drop the zeros at the end before you compare.",
        "Look for the signs with two characters before those with one.",
      ],
    },
  ),

  // Lockfiles.
  term(
    { ...LOCK, id: "lk-other-hash", seconds: 45 },
    "The lockfile has `h11 0.16.0` and a hash. The file that arrives is called `h11-0.16.0` and has another hash. What does the installer do?",
    "stop with an error",
    ["install it and warn", "write the new hash", "take an older version"],
    {
      accept: ["stop", "it stops", "fail", "refuse it", "stops with an error", "refuse", "fails"],
      explanation:
        "It is not the file that was tested, whatever its name says. It may be damaged, or somebody may have changed it, so nothing is installed.",
      hints: ["Is it the same file?", "What would the hash be for if it were ignored?"],
    },
  ),
  term(
    { ...LOCK, id: "lk-where-is-it", seconds: 40 },
    "Your project names `httpx`, which brings `httpcore`, which brings `h11`. In which file of your repository is the version of `h11` written?",
    "uv.lock",
    ["pyproject.toml", "Dockerfile", "CODEOWNERS"],
    {
      accept: ["the lockfile", "lockfile", "the uv.lock"],
      explanation:
        "pyproject.toml has what you ask for, and you never asked for h11. The lockfile has everything that was brought in, however far down.",
      hints: ["Which file has only the packages that you name yourself?"],
    },
  ),
  term(
    { ...LOCK, id: "lk-ci-option", seconds: 45 },
    "Somebody adds a package to `pyproject.toml`, forgets to run `uv lock`, and opens a pull request. With which option does `uv sync` in CI fail and say so?",
    "--locked",
    ["--frozen", "--upgrade", "--no-dev"],
    {
      accept: ["locked"],
      explanation:
        "--locked checks that the lockfile still answers pyproject.toml, and fails if not. --frozen would install the old set without a word, and the new package would be missing.",
      hints: ["Two options install what is locked. Which of them looks at pyproject.toml first?"],
    },
  ),
  term(
    { ...LOCK, id: "lk-not-in-it", seconds: 45 },
    "The image is built from a lockfile. Which of these can still change from one build to the next, if `FROM` names a tag?",
    "the C library",
    ["httpx", "h11", "a hash in uv.lock"],
    {
      accept: ["C library", "libc", "glibc"],
      explanation:
        "The lockfile covers the Python packages, all of them. The system below, with its C library and Python itself, comes with the base image, and only a digest keeps that the same.",
      hints: ["What does uv install, and what was there before uv ran?"],
    },
  ),
  amount(
    { ...LOCK, id: "lk-new-releases", seconds: 40 },
    "`httpx` is locked at 0.27.2. A year later five newer versions are out, all of them in the range of `pyproject.toml`. How many of the five might `uv sync --locked` install?",
    0,
    [5, 1, 4],
    {
      explanation:
        "It installs 0.27.2, this year and next. New versions come in when somebody runs uv lock with --upgrade-package, and commits the lockfile that it writes.",
      hints: ["Does uv sync --locked look for new versions?"],
    },
  ),
  typedWord(
    { ...LOCK, id: "lk-wider-range", seconds: 100, difficulty: 0.75 },
    "The range was `httpx>=0.27,<0.28`. You change it to `httpx>=0.27,<1` and run `uv lock`. Which version of `httpx` does the lockfile have then?",
    "0.27.2",
    {
      ...table(
        ["locked 0.27.2", "released 0.27.2", "released 0.28.1", "released 0.29.0"],
        'locking("uv lock", shown, ">=0.27,<1")',
      ),
      explanation:
        "uv lock keeps every version that still fits, and 0.27.2 does. A wider range only allows a change. uv lock --upgrade-package httpx would make it, and take 0.29.0.",
      hints: ["Does 0.27.2 lie in the new range?", "What does uv lock do with a version that still fits?"],
    },
  ),
  typedWord(
    { ...LOCK, id: "lk-base-image", seconds: 80 },
    "Two builds of the same commit, six weeks apart, have the same Python packages and two different versions of Python. The first line is `FROM python:3.14-slim`. By what should it name the image, instead of by that tag?",
    "a digest",
    {
      accept: ["digest", "its digest", "the digest", "sha256", "a hash", "its hash", "by digest"],
      explanation:
        "The tag 3.14-slim is moved to each new release of 3.14. A digest is a hash of the image, so it always means the same one, and a pull request can change it when you want the new one.",
      hints: ["Which name of an image can nobody move?"],
    },
  ),
  typedSession(
    { ...LOCK, id: "lk-one-byte", seconds: 100 },
    [
      "echo 'version = 1' > pkg.py",
      "sha256sum pkg.py > lock",
      "sha256sum --check --status lock && echo install || echo stop",
      "touch pkg.py",
      "sha256sum --check --status lock && echo install || echo stop",
      "echo '# hello' >> pkg.py",
      "sha256sum --check --status lock && echo install || echo stop",
    ],
    "install\ninstall\nstop",
    {
      explanation:
        "The hash is made from the contents alone, so touch, which changes only the time, leaves it the same. One line more, even a comment, gives another hash.",
      hints: ["What goes into the hash: the name, the time or the contents?", "What does touch change?"],
    },
  ),
  writes(
    { ...LOCK, id: "lk-write-diff", difficulty: 0.75 },
    'Write `changes(before, after)`, which says what a pull request does to a lockfile. Each argument is a dict from the name of a package to its version. Return a list of lines, sorted by name: `"+ rich 14.0"` for a package that is new, `"- six 1.16.0"` for one that is gone, `"httpx 0.27.2 -> 0.29.0"` for one that moved up, and the same with `" (older)"` at the end for one that went back. Versions compare number by number. Leave out what has not changed.',
    {
      fileName: "changes.py",
      starterCode: `def changes(before, after):
    """What changed between two lockfiles, a line for each package."""
    return [f"{name} {before[name]} -> {after[name]}" for name in before if before[name] != after[name]]
`,
      tests: `def test_nothing():
    expect_equal(changes({"a": "1.0"}, {"a": "1.0"}), [])
    expect_equal(changes({}, {}), [])


def test_up():
    expect_equal(changes({"httpx": "0.27.2"}, {"httpx": "0.29.0"}), ["httpx 0.27.2 -> 0.29.0"])


def test_new_and_gone():
    expect_equal(changes({"six": "1.16.0"}, {"rich": "14.0"}), ["+ rich 14.0", "- six 1.16.0"])


def test_back():
    expect_equal(changes({"a": "2.0"}, {"a": "1.9"}), ["a 2.0 -> 1.9 (older)"])


def test_ten_is_more_than_nine():
    expect_equal(changes({"a": "1.9"}, {"a": "1.10"}), ["a 1.9 -> 1.10"])
    expect_equal(changes({"a": "1.10"}, {"a": "1.9"}), ["a 1.10 -> 1.9 (older)"])


def test_sorted_by_name():
    before = {"zlib": "1.0", "h11": "0.14", "anyio": "4.0", "idna": "3.7"}
    after = {"zlib": "1.1", "certifi": "2026.1", "h11": "0.14", "anyio": "3.9"}
    expect_equal(
        changes(before, after),
        ["anyio 4.0 -> 3.9 (older)", "+ certifi 2026.1", "- idna 3.7", "zlib 1.0 -> 1.1"],
    )


def test_lockfiles_are_left_alone():
    before, after = {"a": "1.0"}, {"b": "1.0"}
    changes(before, after)
    expect_equal((before, after), ({"a": "1.0"}, {"b": "1.0"}))
`,
      solution: `def numbers(version):
    return [int(part) for part in version.split(".")]


def changes(before, after):
    """What changed between two lockfiles, a line for each package."""
    found = []
    for name in sorted(before.keys() | after.keys()):
        old, new = before.get(name), after.get(name)
        if old == new:
            continue
        if old is None:
            found.append(f"+ {name} {new}")
        elif new is None:
            found.append(f"- {name} {old}")
        else:
            back = " (older)" if numbers(new) < numbers(old) else ""
            found.append(f"{name} {old} -> {new}{back}")
    return found
`,
      hints: [
        "Go through the names of both together, in order.",
        "A name can be missing on either side.",
        "Compare the versions as lists of numbers, not as text.",
      ],
    },
  ),

  // GPU images.
  term(
    { ...GPU, id: "gp-whose-driver", seconds: 40 },
    "A container uses a GPU. Where does the NVIDIA driver that it runs on come from?",
    "the machine",
    ["the image", "PyTorch's wheel", "a volume"],
    {
      accept: ["the host", "machine", "the machine's kernel", "from the machine", "host"],
      explanation:
        "The driver is part of the machine's kernel, and a container has no kernel of its own. An image can bring CUDA's libraries, and they have to suit the driver that they meet.",
      hints: ["Of what is a driver a part?", "What does a container share with the machine?"],
    },
  ),
  term(
    { ...GPU, id: "gp-which-option", seconds: 35 },
    "The machine has eight GPUs, and `nvidia-smi` works there. In the container no GPU is found. Which option was most likely left out of `docker run`?",
    "--gpus all",
    ["--cpus 8", "--memory 80g", "-v cuda:/cuda"],
    {
      accept: ["--gpus", "gpus all", "--gpus=all"],
      explanation:
        "A container sees no device of the machine unless it is given it. --gpus all gives it all the cards, with the driver's library, and --gpus 2 any two.",
      hints: ["Does a container see what is on the machine by itself?"],
    },
  ),
  term(
    { ...GPU, id: "gp-two-numbers", seconds: 50 },
    "`nvidia-smi` prints `CUDA Version: 13.0`, and `torch.version.cuda` is `12.8`. Which CUDA does your program use?",
    "12.8",
    ["13.0", "both", "neither"],
    {
      accept: ["CUDA 12.8", "12.8, from PyTorch"],
      explanation:
        "PyTorch brings the CUDA that it was built with, 12.8. What nvidia-smi shows is the newest that the driver supports, and since 12.8 is older, all is well.",
      hints: ["Which of the two numbers is about the driver?"],
    },
  ),
  term(
    { ...GPU, id: "gp-none", seconds: 50 },
    "In the container `nvidia-smi` shows the GPU, `torch.cuda.is_available()` is `False`, and `torch.version.cuda` is `None`. What is wrong?",
    "PyTorch's build",
    ["the driver's age", "a missing --gpus", "the GPU's memory"],
    {
      accept: [
        "the PyTorch build",
        "a CPU build",
        "a CPU-only PyTorch",
        "the build of PyTorch",
        "PyTorch is CPU only",
        "CPU-only build",
      ],
      explanation:
        "None means that this PyTorch was built for processors only. Install it from an index with a CUDA in its name, such as cu128. The container has the GPU already, for nvidia-smi sees it.",
      hints: ["What does torch.version.cuda say of a build with CUDA?", "nvidia-smi works, so what is in order?"],
    },
  ),
  term(
    { ...GPU, id: "gp-weights", seconds: 40 },
    "Ten versions of a service use the same 40 GB of weights. Where do the weights belong?",
    "in a volume",
    ["in the image", "in the lockfile", "in the repository"],
    {
      accept: ["a volume", "volume", "a mount", "mounted", "in a mount", "in a bind mount"],
      explanation:
        "Mounted, they are on the machine once and no version has to be built or pulled with them. In the image they would make each push and pull 40 GB, unless their layer lay below everything that changes.",
      hints: ["Do the weights change with the code?", "What is kept outside the container?"],
    },
  ),
  typedNumber(
    { ...GPU, id: "gp-least-driver", seconds: 80 },
    "A cluster has driver 535. A new model needs a PyTorch built for CUDA 13.0. What is the lowest driver, by its first number, that the cluster must move to?",
    580,
    {
      explanation:
        "Every CUDA 13.x needs driver 580 or newer. 535 is enough for 12.x, whose least is 525, so until the cluster has moved, a build for CUDA 12 is what runs there.",
      hints: ["Look at the least driver for each CUDA.", "It is the same for all of 13.x."],
      check: "{11: 450, 12: 525, 13: 580}[13]",
    },
  ),
  typedWord(
    { ...GPU, id: "gp-new-card", seconds: 90 },
    "You move an image to a machine with an RTX 5090 and driver 580. PyTorch, built for CUDA 12.4, finds the card and says that it is not compatible with the current PyTorch installation. What do you replace: the driver, PyTorch or the card?",
    "PyTorch",
    {
      accept: ["the PyTorch build", "PyTorch's build", "torch", "the build of PyTorch", "the PyTorch"],
      explanation:
        "The driver is new enough for every CUDA 12. The build is older than the card and has no code for it. A PyTorch built for CUDA 12.8 or later has.",
      hints: ["Is driver 580 new enough for CUDA 12.4?", "Which of the three was made before the card came out?"],
    },
  ),
  typedNumber(
    { ...GPU, id: "gp-disk", seconds: 110, difficulty: 0.75 },
    "An image has 8 GB of PyTorch and CUDA in its lower layers and 0.25 GB of code on top. The 30 GB of weights are mounted. A machine keeps the last 6 versions of the image, between which only the code has changed, and the weights. How many GB is that?",
    39.5,
    {
      explanation: "The lower layers are shared, so they count once: 8 + 6 × 0.25 + 30 = 39.5.",
      hints: ["How often are the 8 GB on the disk?", "And the weights?"],
      check: "8 + 6 * 0.25 + 30",
    },
  ),
  writes(
    { ...GPU, id: "gp-write-runs", difficulty: 0.5 },
    'Write `problem(image, machine)`, which says why an image cannot use the GPU of a machine, or gives `None` if it can. `image` has `"cuda"`, such as `"12.8"`, or `None` for a build for processors only, and `"cards"`, the kinds of GPU it has code for, such as `["sm_80", "sm_90"]`. `machine` has `"driver"`, such as `"535.104.05"`, or `None` if there is none, and `"card"`. Return the first of these that is true: `"no driver"`, `"no CUDA in the build"`, `"driver too old"`, `"card not in the build"`. `LEAST` gives the least driver for each CUDA.',
    {
      fileName: "gpu.py",
      starterCode: `LEAST = {11: 450, 12: 525, 13: 580}


def problem(image, machine):
    """Why the image cannot use the machine's GPU, or None if it can."""
    if machine["driver"] < str(LEAST[int(image["cuda"][:2])]):
        return "driver too old"
    return None
`,
      tests: `image = {"cuda": "12.8", "cards": ["sm_80", "sm_90", "sm_120"]}
machine = {"driver": "535.104.05", "card": "sm_90"}


def test_it_runs():
    expect_equal(problem(image, machine), None)


def test_an_old_driver():
    expect_equal(problem(image, machine | {"driver": "470.82"}), "driver too old")
    expect_equal(problem(image | {"cuda": "13.0"}, machine), "driver too old")


def test_the_least_is_enough():
    expect_equal(problem(image, machine | {"driver": "525.60.13"}), None)
    expect_equal(problem(image | {"cuda": "13.0"}, machine | {"driver": "580.65"}), None)
    expect_equal(problem(image | {"cuda": "11.8"}, machine | {"driver": "450"}), None)


def test_a_new_driver_runs_an_old_cuda():
    expect_equal(problem(image | {"cuda": "11.8"}, machine | {"driver": "1010.2"}), None)


def test_a_driver_with_two_digits():
    expect_equal(problem(image, machine | {"driver": "96.43"}), "driver too old")


def test_for_processors_only():
    expect_equal(problem({"cuda": None, "cards": []}, machine), "no CUDA in the build")


def test_no_driver_comes_first():
    expect_equal(problem({"cuda": None, "cards": []}, {"driver": None, "card": None}), "no driver")


def test_a_card_it_has_no_code_for():
    old = {"cuda": "12.4", "cards": ["sm_80", "sm_90"]}
    expect_equal(problem(old, {"driver": "580.65", "card": "sm_120"}), "card not in the build")
    expect_equal(problem(old, {"driver": "470.82", "card": "sm_120"}), "driver too old")
`,
      solution: `LEAST = {11: 450, 12: 525, 13: 580}


def first_number(version):
    return int(version.split(".")[0])


def problem(image, machine):
    """Why the image cannot use the machine's GPU, or None if it can."""
    if machine["driver"] is None:
        return "no driver"
    if image["cuda"] is None:
        return "no CUDA in the build"
    if first_number(machine["driver"]) < LEAST[first_number(image["cuda"])]:
        return "driver too old"
    if machine["card"] not in image["cards"]:
        return "card not in the build"
    return None
`,
      hints: [
        "Check the four in the order in which they are given, and return at the first that holds.",
        "Only the first number of a version counts here, and it must be compared as a number.",
      ],
    },
  ),
];
