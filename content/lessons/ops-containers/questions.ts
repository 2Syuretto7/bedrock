import "server-only";
import { amount, heredoc, lines, session, term, typedNumber, typedSession, typedWord, writes } from "@/content/ops";

const PROCESS = { concept: "ops.containers", slot: "ct-process" };
const FILES = { concept: "ops.volumes", slot: "vol-files" };
const NAMES = { concept: "ops.container-networks", slot: "net-names" };
const COMPOSE = { concept: "ops.compose", slot: "cmp-up" };

/** A small web server in a container, which answers every call with one word. */
const serves = (word: string, port: number) =>
  `sh -c 'mkdir /w; echo ${word} > /w/index.html; httpd -f -p ${port} -h /w'`;

/** The questions written for Running containers, each served as written. */
export const questions = [
  // Containers.
  session(
    { ...PROCESS, id: "ct-first-ends", seconds: 60 },
    [
      "docker run -d --name job alpine:3.22 sh -c 'sleep 1000 & echo started' > /dev/null",
      "sleep 1",
      "docker logs job",
      "docker ps -q | wc -l",
    ],
    "started\n0",
    ["started\n1", "started\n2", "0"],
    {
      explanation:
        "The first process is the shell. It puts sleep in the background, prints, and has nothing more to do. When it ends the container ends, and sleep with it.",
      hints: ["Which process does the container live as long as?", "What does the shell wait for after echo?"],
    },
  ),
  amount(
    { ...PROCESS, id: "ct-ten-seconds", seconds: 40 },
    "A container's first process has no handler for SIGTERM, and it is in the middle of an endless loop. You type `docker stop` and its name, with no option. After how many seconds is it gone?",
    10,
    [0, 1, 60],
    {
      explanation:
        "Process 1 gets no default for SIGTERM, so without a handler the signal does nothing. Docker waits for its ten seconds and sends SIGKILL, which nothing can ignore.",
      hints: [
        "What does the kernel do with a SIGTERM that process 1 has no handler for?",
        "How long does Docker wait?",
      ],
    },
  ),
  term(
    { ...PROCESS, id: "ct-ran-out", seconds: 45 },
    "A training container ends with status 137 in the middle of an epoch. Nobody stopped it, and its log says nothing. What did it most likely run out of?",
    "memory",
    ["disk space", "file descriptors", "processor time"],
    {
      accept: ["RAM", "main memory", "its memory"],
      explanation:
        "137 is 128 + 9, SIGKILL. When nobody sent it, it was the kernel, which kills a process of a container that has gone over its limit. A full disk is an ordinary error, with a message.",
      hints: ["Which signal is 137 − 128?", "Who sends that signal when nobody types a command?"],
    },
  ),
  term(
    { ...PROCESS, id: "ct-whose-kernel", seconds: 40 },
    "The machine runs Debian with kernel 6.12. A container is started from the image `ubuntu:24.04`. Whose kernel does the program in it run on?",
    "the machine's",
    ["Ubuntu's", "the image's", "its own"],
    {
      accept: ["Debian's", "the host's", "the machine's kernel", "the machine", "machine's", "6.12"],
      explanation:
        "A container is a process of the machine, and there is one kernel for all of them. The image brings Ubuntu's files, its libraries and tools, and no kernel.",
      hints: ["What does an image hold?", "Is a container a computer of its own?"],
    },
  ),
  term(
    { ...PROCESS, id: "ct-look-inside", seconds: 40 },
    "The container `api` is running and behaves oddly. Which command runs a shell inside that same container, so that you can look at its files?",
    "docker exec",
    ["docker run", "docker start", "docker build"],
    {
      accept: ["exec", "docker exec -it", "docker exec -it api sh", "docker exec api sh", "docker container exec"],
      explanation:
        "docker exec -it api sh starts one more process within the walls of api. docker run would start another container from the image, which has none of the files that api wrote.",
      hints: ["One of these makes a new container.", "Its name is that of a system call."],
    },
  ),
  typedNumber(
    { ...PROCESS, id: "ct-lines-in-log", seconds: 100 },
    "The image `lab/app` has a command that adds one line to `/log` each time it starts, and then waits. How many lines does `/log` have at the end, as the container `app` sees it?",
    2,
    {
      code: lines([
        "docker run -d --name app lab/app",
        "docker restart app",
        "docker stop app",
        "docker start app",
        "docker rm -f app",
        "docker run -d --name app lab/app",
        "docker restart app",
      ]),
      lang: "text",
      run: {
        docker: lines([
          heredoc("Dockerfile", 'FROM alpine:3.22\nCMD ["sh", "-c", "echo start >> /log; exec sleep 1000"]'),
          "docker build -q -t lab/app . > /dev/null",
          "grep docker compose.yaml | sed 's/restart/restart -t 0/; s/stop/stop -t 0/; s/$/ > \\/dev\\/null/' > steps",
          ". ./steps",
          "sleep 0.5",
          "docker exec app cat /log | wc -l",
        ]),
      },
      explanation:
        "Three lines were in the first container's own layer, and docker rm took it away. The name app is then given to a new container, which starts twice.",
      hints: [
        "Does stopping a container change its files? Does removing it?",
        "The second docker run makes a container that has only the name in common with the first.",
      ],
    },
  ),
  typedSession(
    { ...PROCESS, id: "ct-asked-nicely", seconds: 110 },
    [
      `docker run -d --name one alpine:3.22 sh -c 'trap "exit 0" TERM; sleep 1000 & wait' > /dev/null`,
      "docker run -d --name two alpine:3.22 sleep 1000 > /dev/null",
      "sleep 1",
      "docker stop one two > /dev/null",
      "docker inspect --format '{{.State.ExitCode}}' one two",
    ],
    "0\n137",
    {
      explanation:
        "one has a handler for SIGTERM, which ends it with status 0. two is a sleep as process 1, with no handler, so it ignores SIGTERM and is killed after ten seconds: 128 + 9.",
      hints: [
        "trap sets a handler, here for SIGTERM.",
        "What happens to process 1 when it gets a SIGTERM that it has no handler for?",
      ],
    },
  ),
  typedNumber(
    { ...PROCESS, id: "ct-too-many-workers", seconds: 110 },
    "A container is started with `--cpus 4 --memory 40g` on a machine with 64 cores. Its data loader starts `os.cpu_count()` workers, and each needs 1.5 GB. How many GB do the workers need together?",
    96,
    {
      explanation:
        "The limit on processors is on their time, and os.cpu_count() still says 64: 64 × 1.5 = 96 GB. That is far over 40, so the kernel kills it, and the status is 137. Set the number of workers yourself.",
      hints: ["What does os.cpu_count() say in a container with --cpus 4?", "Multiply that by what each worker needs."],
      check: "64 * 1.5",
    },
  ),
  writes(
    { ...PROCESS, id: "ct-write-look", difficulty: 0.5 },
    'Write `to_look_at(text)`, which reads what `docker ps -a` printed, one container to a line, as its name, a tab and its status, such as `"api\\tUp 3 hours"` or `"train\\tExited (137) 2 minutes ago"`. Return a dict from the name of each container that needs a look to the reason: `"unhealthy"` if the status of a running one ends in `(unhealthy)`; `"signal 9"` if it was ended by a signal, with that signal\'s number; `"error 2"` for any other status that is not 0. A container that SIGTERM ended was asked to stop, so leave it out.',
    {
      fileName: "containers.py",
      starterCode: `def to_look_at(text):
    """The containers that need a look, and why."""
    found = {}
    for line in text.splitlines():
        name, status = line.split("\\t")
        if status.startswith("Exited"):
            found[name] = "error " + status[8]
    return found
`,
      tests: `def test_all_is_well():
    expect_equal(to_look_at("api\\tUp 3 hours\\ndb\\tUp 3 hours (healthy)\\n"), {})
    expect_equal(to_look_at(""), {})


def test_finished():
    expect_equal(to_look_at("migrate\\tExited (0) 5 minutes ago"), {})


def test_errors():
    text = "a\\tExited (1) 2 minutes ago\\nb\\tExited (127) About an hour ago\\nc\\tExited (12) 3 days ago"
    expect_equal(to_look_at(text), {"a": "error 1", "b": "error 127", "c": "error 12"})


def test_signals():
    text = "train\\tExited (137) 2 minutes ago\\nold\\tExited (139) 4 weeks ago"
    expect_equal(to_look_at(text), {"train": "signal 9", "old": "signal 11"})


def test_asked_to_stop():
    expect_equal(to_look_at("api\\tExited (143) 2 minutes ago"), {})


def test_unhealthy():
    text = "db\\tUp 2 minutes (unhealthy)\\nweb\\tUp 2 minutes (health: starting)"
    expect_equal(to_look_at(text), {"db": "unhealthy"})


def test_a_name_that_misleads():
    text = "Exited (1)\\tUp 5 minutes\\nunhealthy\\tExited (0) 1 second ago"
    expect_equal(to_look_at(text), {})


def test_the_edge_of_signals():
    expect_equal(to_look_at("a\\tExited (128) 1 day ago\\nb\\tExited (129) 1 day ago"), {"a": "error 128", "b": "signal 1"})


def test_never_started():
    expect_equal(to_look_at("later\\tCreated"), {})
`,
      solution: `def reason(status):
    """Why a container with this status needs a look, or None if it does not."""
    if status.startswith("Up"):
        return "unhealthy" if status.endswith("(unhealthy)") else None
    if not status.startswith("Exited ("):
        return None
    code = int(status.removeprefix("Exited (").split(")")[0])
    if code in (0, 128 + 15):
        return None
    return f"signal {code - 128}" if code > 128 else f"error {code}"


def to_look_at(text):
    """The containers that need a look, and why."""
    found = {}
    for line in text.splitlines():
        name, status = line.split("\\t")
        why = reason(status)
        if why is not None:
            found[name] = why
    return found
`,
      hints: [
        "The number stands between the brackets, and it may have one, two or three digits.",
        "A status above 128 is 128 and the number of the signal.",
        "Look at the status alone. The name could say anything.",
      ],
    },
  ),

  // Volumes and bind mounts.
  session(
    { ...FILES, id: "vl-one-of-two", seconds: 65 },
    [
      "docker run --rm -v rows:/data alpine:3.22 sh -c 'echo kept > /data/one; echo also > /tmp/two'",
      "docker run --rm -v rows:/data alpine:3.22 sh -c 'cat /data/one; cat /tmp/two 2> /dev/null || echo lost'",
    ],
    "kept\nlost",
    ["kept\nalso", "lost", "lost\nalso"],
    {
      explanation:
        "The volume is at /data in both containers, so the second finds the first file. /tmp/two was in the first container's own layer, and --rm removed that with it.",
      hints: ["Which of the two files was written into the volume?", "What does --rm do when a container ends?"],
    },
  ),
  amount(
    { ...FILES, id: "vl-covered", seconds: 45 },
    "The image has 9 files in `/app`. Your folder `code` has 4. How many files does the container see in `/app` with `-v ./code:/app`?",
    4,
    [13, 9, 5],
    {
      explanation:
        "The folder is put over /app, and what the image has there is covered, not merged. The 9 files are still in the image and nobody sees them.",
      hints: ["Are the two sets of files put together?", "What does a mount do with what is under it?"],
    },
  ),
  term(
    { ...FILES, id: "vl-read-only", seconds: 35 },
    "The container should read your folder `set` and never change it: `-v ./set:/data` and three characters more. Which?",
    ":ro",
    [":rm", ":no", ":wo"],
    {
      accept: ["ro"],
      explanation:
        "With :ro the mount is read-only, and a write to it fails with an error, whoever the program runs as.",
      hints: ["It is short for read-only.", "The first of the three is a colon."],
    },
  ),
  term(
    { ...FILES, id: "vl-which-store", seconds: 45 },
    "A database in a container keeps its rows in files that nobody opens by hand. They must survive every new version of the container. Where do they belong?",
    "in a volume",
    ["in the image", "in the container's layer", "in the Dockerfile"],
    {
      accept: ["a volume", "volume", "a named volume", "in a named volume"],
      explanation:
        "A volume is apart from every container, and Docker looks after it. An image never changes, and the container's layer goes when the old version is removed.",
      hints: ["A new version is a new container. What does the old one take with it?"],
    },
  ),
  term(
    { ...FILES, id: "vl-delete", seconds: 40 },
    "The container that used the volume `rows` has been stopped and removed. Which command deletes the rows themselves?",
    "docker volume rm rows",
    ["docker rm rows", "docker image rm rows", "docker stop rows"],
    {
      accept: ["docker volume remove rows"],
      explanation:
        "A volume outlives its containers until you delete it by name. docker rm rows would look for a container that is called rows.",
      hints: ["Is rows a container, an image or something else?"],
    },
  ),
  typedNumber(
    { ...FILES, id: "vl-old-volume", seconds: 120, difficulty: 0.75 },
    "The image is built from this file and run with `-v rows:/data`, where `rows` is new. The container adds one file to `/data` and is removed. Now the image is built again with two more files in `/data`, `d` and `e`, and is run with `-v rows:/data`. How many files does that container see in `/data`?",
    4,
    {
      code: lines([
        "FROM alpine:3.22",
        "RUN mkdir /data",
        "RUN touch /data/a /data/b /data/c",
        'CMD ["sleep", "1000"]',
      ]),
      lang: "dockerfile",
      run: {
        docker: lines([
          "docker build -q -t lab/app . > /dev/null",
          "docker run --rm -v rows:/data lab/app touch /data/new",
          "sed -i 's#/data/c#/data/c /data/d /data/e#' Dockerfile",
          "docker build -q -t lab/app . > /dev/null",
          "docker run --rm -v rows:/data lab/app ls /data | wc -l",
        ]),
      },
      explanation:
        "A new, empty volume gets a copy of what the image has at that path: a, b and c. The container adds one, which makes four. The second time the volume is not empty, so nothing is copied, and d and e stay covered.",
      hints: [
        "What is in the volume just after the first container starts?",
        "When does Docker copy the image's files into a volume, and when not?",
      ],
    },
  ),
  typedWord(
    { ...FILES, id: "vl-whose-file", seconds: 80 },
    "You are the user `asha`. A container runs as root, with `-v ./out:/out`, and writes `/out/model.bin`. Your machine then lists the file with `ls -l out`. Which user does it say the file belongs to?",
    "root",
    {
      explanation:
        "The kernel writes down the number of the user, and root is 0 inside and outside alike. asha can read the file and cannot delete it without sudo if the folder is root's too. Run the container with --user and your own number.",
      hints: ["A user is a number to the kernel, and it is one kernel.", "Which user did the writing?"],
      accept: ["the user root", "0", "root's"],
    },
  ),
  typedSession(
    { ...FILES, id: "vl-two-at-once", seconds: 110 },
    [
      "docker run -d --name train -v shared:/out alpine:3.22 sh -c 'echo step 1 > /out/log; exec sleep 1000' > /dev/null",
      "sleep 1",
      "docker run --rm -v shared:/in:ro alpine:3.22 cat /in/log",
      "docker run --rm -v shared:/in:ro alpine:3.22 rm /in/log 2> /dev/null || echo refused",
      "docker exec train cat /out/log",
    ],
    "step 1\nrefused\nstep 1",
    {
      explanation:
        "Two containers can have the same volume at once, each at a path of its own. The second has it read-only, so rm fails, and the file is still there for train.",
      hints: ["What one container has at /out the other has at /in: it is one volume.", "What does :ro refuse?"],
    },
  ),
  writes(
    { ...FILES, id: "vl-write-where", difficulty: 0.75 },
    'Write `where(path, mounts)`, which says where a file that a container writes ends up. `path` is its path in the container, and `mounts` is a list of `-v` options such as `"rows:/data"` or `"./set:/data/set:ro"`. Return a tuple of the source, such as `"rows"`, the path below it, such as `"day/1.csv"`, and whether the container may write there. If several mounts hold the path, the deepest counts. If none does, return `None`, for the container\'s own layer. `/database` is not below `/data`.',
    {
      fileName: "mounts.py",
      starterCode: `def where(path, mounts):
    """The mount that a path belongs to, the path below it, and whether it can be written."""
    for mount in mounts:
        source, target = mount.split(":")[:2]
        if path.startswith(target):
            return source, path[len(target) + 1 :], True
    return None
`,
      tests: `def test_in_a_volume():
    expect_equal(where("/data/day/1.csv", ["rows:/data"]), ("rows", "day/1.csv", True))


def test_read_only():
    expect_equal(where("/set/a", ["./set:/set:ro"]), ("./set", "a", False))
    expect_equal(where("/set/a", ["./set:/set:rw"]), ("./set", "a", True))


def test_not_mounted():
    expect_equal(where("/tmp/notes", ["rows:/data"]), None)
    expect_equal(where("/tmp/notes", []), None)


def test_a_name_that_begins_the_same():
    expect_equal(where("/database/a", ["rows:/data"]), None)
    expect_equal(where("/database/a", ["rows:/data", "db:/database"]), ("db", "a", True))


def test_the_deepest_counts():
    mounts = ["rows:/data", "cache:/data/cache", "./set:/data/set:ro"]
    expect_equal(where("/data/cache/x", mounts), ("cache", "x", True))
    expect_equal(where("/data/set/x/y", mounts), ("./set", "x/y", False))
    expect_equal(where("/data/other", mounts), ("rows", "other", True))


def test_in_any_order():
    mounts = ["./set:/data/set:ro", "cache:/data/set/cache", "rows:/data"]
    expect_equal(where("/data/set/cache/x", mounts), ("cache", "x", True))
    expect_equal(where("/data/set/x", mounts), ("./set", "x", False))


def test_the_source_does_not_mislead():
    expect_equal(where("/data/a", ["/data:/backup", "rows:/data"]), ("rows", "a", True))
`,
      solution: `def where(path, mounts):
    """The mount that a path belongs to, the path below it, and whether it can be written."""
    best = None
    depth = -1
    for mount in mounts:
        source, target, *options = mount.split(":")
        if path.startswith(target + "/") and len(target) > depth:
            best = (source, path[len(target) + 1 :], "ro" not in options)
            depth = len(target)
    return best
`,
      hints: [
        "Compare with the target and a slash after it, so that /database is not taken for /data.",
        "Of the targets that fit, the longest is the deepest.",
        "Splitting at the colons gives two parts or three.",
      ],
    },
  ),

  // Networks.
  session(
    { ...NAMES, id: "nt-own-localhost", seconds: 75 },
    [
      "docker network create lab > /dev/null",
      `docker run -d --name web --network lab alpine:3.22 ${serves("hello", 8000)} > /dev/null`,
      "sleep 1",
      "docker run --rm --network lab alpine:3.22 wget -qO- http://web:8000",
      "docker run --rm --network lab alpine:3.22 wget -qO- http://localhost:8000 2> /dev/null || echo refused",
    ],
    "hello\nrefused",
    ["hello\nhello", "refused\nhello", "refused\nrefused"],
    {
      explanation:
        "The name web is looked up on the network lab and leads to the first container. localhost is the container that asks, and nothing listens there.",
      hints: ["What does localhost mean inside a container?", "Which name do the two containers share a network for?"],
    },
  ),
  term(
    { ...NAMES, id: "nt-listen", seconds: 45 },
    "A service is started with `-p 8080:8000`. Its log says `listening on 127.0.0.1:8000`, and every call from outside is refused. On which address should it listen instead?",
    "0.0.0.0",
    ["localhost", "127.0.0.1:8080", "the machine's name"],
    {
      accept: ["0.0.0.0:8000", "on 0.0.0.0", "::"],
      explanation:
        "In a container 127.0.0.1 can be reached from that container alone. A call through the published port arrives at the container's other address, and 0.0.0.0 means every address that it has.",
      hints: ["Who can reach 127.0.0.1 in a container?", "One address stands for all of them."],
    },
  ),
  amount(
    { ...NAMES, id: "nt-same-port", seconds: 40 },
    "Six containers are started from one image. Each listens on port 8000, and none is started with `-p`. How many of them get the port?",
    6,
    [1, 0, 5],
    {
      explanation:
        "Each container has a network of its own with all the ports, so none is in another's way. Only the ports of the machine are shared, and those are what -p takes.",
      hints: ["Whose ports are these: the machine's or the container's?"],
    },
  ),
  term(
    { ...NAMES, id: "nt-leave-out", seconds: 40 },
    "Only two other containers, on the same network, use a database. Which option is best left out when it is started?",
    "-p",
    ["-v", "--network", "--name"],
    {
      accept: ["p", "--publish", "the -p"],
      explanation:
        "Containers on one network reach each other without a published port. With -p the database would also answer the machine and, as a rule, every machine that can reach it.",
      hints: ["Which option is there for callers from outside?"],
    },
  ),
  term(
    { ...NAMES, id: "nt-who-answers", seconds: 45 },
    "On a network that you made with `docker network create`, a container looks up the name `db`. Who answers?",
    "Docker",
    ["the internet's DNS servers", "the container db", "the router"],
    {
      accept: ["Docker's DNS server", "Docker itself", "the Docker daemon", "Docker's own DNS", "Docker's DNS"],
      explanation:
        "Docker answers look-ups on such a network with the addresses of its containers, and passes on any name that it does not know. So a container that is replaced, with a new address, keeps its name.",
      hints: ["Who knows the addresses of the containers?"],
    },
  ),
  typedSession(
    { ...NAMES, id: "nt-two-networks", seconds: 120 },
    [
      "docker network create front > /dev/null",
      "docker network create back > /dev/null",
      `docker run -d --name web --network front alpine:3.22 ${serves("hello", 80)} > /dev/null`,
      "sleep 1",
      "docker run --rm --network back alpine:3.22 wget -qO- http://web 2> /dev/null || echo unknown",
      "docker network connect back web",
      "docker run --rm --network back alpine:3.22 wget -qO- http://web 2> /dev/null || echo unknown",
      "docker run --rm --network front alpine:3.22 wget -qO- http://web 2> /dev/null || echo unknown",
    ],
    "unknown\nhello\nhello",
    {
      explanation:
        "At first web is on front alone, and its name means nothing on back. docker network connect puts it on back as well, and it stays on front.",
      hints: ["On which networks is web at each of the three calls?", "Does connect take it off the first network?"],
    },
  ),
  typedNumber(
    { ...NAMES, id: "nt-which-port", seconds: 90 },
    "A database listens on its port 5432 and is started with `--name db --network lab -p 127.0.0.1:5433:5432`. A worker in another container on `lab` connects to the host `db`. Which port does it give?",
    5432,
    {
      explanation:
        "Between containers the call goes straight to the container, at the port the program listens on. 5433 is a port of the machine, for programs that run on it.",
      hints: ["Does the call pass through the machine's published port?", "On which port does the database listen?"],
    },
  ),
  typedWord(
    { ...NAMES, id: "nt-keep-out", seconds: 80 },
    "`-p 5433:5432` lets every machine that can reach yours connect to the database. You want only programs on your own machine to reach it. What do you write before `:5433:5432`?",
    "127.0.0.1",
    {
      accept: ["localhost", "-p 127.0.0.1", "[::1]"],
      explanation:
        "-p 127.0.0.1:5433:5432 opens the port on the machine's own loopback address only, where no other machine can call. Without an address it is opened on all of them.",
      hints: ["Which address does a machine have that only it can reach?"],
    },
  ),
  writes(
    { ...NAMES, id: "nt-write-reaches", difficulty: 1 },
    'Write `reaches(caller, host, port, containers)`, which gives the name of the container that answers a call, or `None`. `containers` is a dict from each name to a dict with `"networks"`, a list of names; `"listens"`, a dict from each port the program listens on to the address, `"0.0.0.0"` or `"127.0.0.1"`; and `"publishes"`, a dict from the machine\'s port to the container\'s. `caller` is a container\'s name or `"machine"`. In a container `localhost` is itself, at any address it listens on. Any other host is the name of a container on a network they share. The machine calls only `localhost`, through published ports.',
    {
      fileName: "reach.py",
      starterCode: `def reaches(caller, host, port, containers):
    """The container that answers a call to host:port, or None."""
    if host in containers and port in containers[host]["listens"]:
        return host
    return None
`,
      tests: `containers = {
    "api": {"networks": ["front", "back"], "listens": {8000: "0.0.0.0"}, "publishes": {8080: 8000}},
    "db": {"networks": ["back"], "listens": {5432: "0.0.0.0"}, "publishes": {}},
    "web": {"networks": ["front"], "listens": {80: "0.0.0.0", 9000: "127.0.0.1"}, "publishes": {80: 80, 9000: 9000}},
    "job": {"networks": [], "listens": {8000: "0.0.0.0"}, "publishes": {8081: 8000, 8082: 7000}},
}


def test_by_name():
    expect_equal(reaches("api", "db", 5432, containers), "db")
    expect_equal(reaches("web", "api", 8000, containers), "api")


def test_not_by_the_published_port():
    expect_equal(reaches("web", "api", 8080, containers), None)


def test_no_shared_network():
    expect_equal(reaches("web", "db", 5432, containers), None)
    expect_equal(reaches("api", "job", 8000, containers), None)


def test_localhost_is_the_caller():
    expect_equal(reaches("api", "localhost", 8000, containers), "api")
    expect_equal(reaches("api", "localhost", 5432, containers), None)
    expect_equal(reaches("web", "localhost", 9000, containers), "web")


def test_only_its_own_callers():
    expect_equal(reaches("api", "web", 80, containers), "web")
    expect_equal(reaches("api", "web", 9000, containers), None)


def test_from_the_machine():
    expect_equal(reaches("machine", "localhost", 8080, containers), "api")
    expect_equal(reaches("machine", "localhost", 8081, containers), "job")
    expect_equal(reaches("machine", "localhost", 80, containers), "web")


def test_the_machine_needs_a_published_port():
    expect_equal(reaches("machine", "localhost", 8000, containers), None)
    expect_equal(reaches("machine", "localhost", 5432, containers), None)


def test_published_and_not_listening():
    expect_equal(reaches("machine", "localhost", 9000, containers), None)
    expect_equal(reaches("machine", "localhost", 8082, containers), None)


def test_the_machine_knows_no_names():
    expect_equal(reaches("machine", "api", 8000, containers), None)


def test_a_name_nobody_has():
    expect_equal(reaches("api", "cache", 6379, containers), None)
`,
      solution: `EVERY = "0.0.0.0"


def reaches(caller, host, port, containers):
    """The container that answers a call to host:port, or None."""
    if caller == "machine":
        if host != "localhost":
            return None
        for name, it in containers.items():
            inside = it["publishes"].get(port)
            if it["listens"].get(inside) == EVERY:
                return name
        return None
    if host == "localhost":
        return caller if port in containers[caller]["listens"] else None
    if host not in containers:
        return None
    shared = set(containers[caller]["networks"]) & set(containers[host]["networks"])
    return host if shared and containers[host]["listens"].get(port) == EVERY else None
`,
      hints: [
        "There are three cases: the machine, localhost in a container, and a name.",
        "Two containers share a network if their two lists have a name in common.",
        "A program that listens on 127.0.0.1 answers its own container and nobody else.",
      ],
    },
  ),

  // Compose.
  term(
    { ...COMPOSE, id: "cm-condition", seconds: 45 },
    "With `depends_on: [db]` the service starts a second after its database, and its first connection is refused. The database has a healthcheck. Which condition makes the service wait for it?",
    "service_healthy",
    ["service_started", "service_ready", "db_healthy"],
    {
      accept: ["condition: service_healthy", "service healthy"],
      explanation:
        "service_healthy waits until the healthcheck has succeeded. service_started is what the short form means, and a database that has started may still be opening its files.",
      hints: ["What does the healthcheck say about the database?", "The word begins with service_."],
    },
  ),
  term(
    { ...COMPOSE, id: "cm-deletes-rows", seconds: 45 },
    "The database keeps its files in the named volume `rows` of the Compose file. After which of these is the volume gone?",
    "docker compose down -v",
    ["docker compose down", "docker compose stop", "docker compose restart"],
    {
      accept: ["docker compose down --volumes", "down -v"],
      explanation:
        "-v also deletes the volumes that the file names. down alone removes the containers and the network, and the next up finds the rows where they were.",
      hints: ["Volumes outlive containers, unless you ask for more."],
    },
  ),
  term(
    { ...COMPOSE, id: "cm-host", seconds: 50 },
    "The service `api` connects to its database with psycopg. What does it give as the host?",
    "store",
    ["postgres", "localhost", "rows"],
    {
      code: `services:
  api:
    image: lab/app:1.4
    depends_on: [store]
  store:
    image: postgres:18
    volumes: ["rows:/var/lib/postgresql"]
volumes:
  rows:`,
      lang: "yaml",
      run: {
        docker: lines([
          heredoc(
            "compose.override.yaml",
            `services:
  api:
    image: alpine:3.22
    command: sleep 1000
  store:
    image: alpine:3.22
    command: httpd -f -p 5432`,
          ),
          "docker compose up -d 2> /dev/null",
          "sleep 0.5",
          "for host in postgres localhost rows store; do",
          "  docker compose exec -T api nc $host 5432 < /dev/null > /dev/null 2>&1 && echo $host",
          "done",
        ]),
      },
      explanation:
        "On the network that Compose makes, each service's name is its address. The image could be any other, and rows is a volume, which has no address.",
      hints: [
        "Compose makes one network. What are the names on it?",
        "Which line begins the database's part of the file?",
      ],
    },
  ),
  term(
    { ...COMPOSE, id: "cm-password", seconds: 45 },
    "The Compose file is in Git and says `POSTGRES_PASSWORD: ${DB_PASSWORD}`. In which file, left out of Git, does Compose look for the value?",
    ".env",
    ["compose.yaml", "Dockerfile", ".gitignore"],
    {
      accept: ["the .env file", "env", ".env file"],
      explanation:
        "Compose fills in such a name from your shell's variables and from a file .env beside compose.yaml. Name .env in .gitignore, so that the password is never committed.",
      hints: ["It is named after what it holds, environment variables.", "Its name begins with a dot."],
    },
  ),
  amount(
    { ...COMPOSE, id: "cm-one-changed", seconds: 45 },
    "Four services are running. You change the variables of one of them in `compose.yaml` and type `docker compose up -d`. No other service depends on it. How many containers are replaced?",
    1,
    [4, 0, 3],
    {
      explanation:
        "docker compose up compares what runs with what the file says, and replaces only what differs. The other three run on.",
      hints: ["up can be typed while everything is running.", "What would be the use of replacing the others?"],
    },
  ),
  typedNumber(
    { ...COMPOSE, id: "cm-only-api", seconds: 110 },
    "Nothing is running. You type `docker compose up -d api`. How many containers are running then?",
    4,
    {
      code: `services:
  web:
    image: alpine:3.22
    command: sleep 1000
    depends_on: [api]
  api:
    image: alpine:3.22
    command: sleep 1000
    depends_on: [queue, db]
  worker:
    image: alpine:3.22
    command: sleep 1000
    depends_on: [queue]
  queue:
    image: alpine:3.22
    command: sleep 1000
    depends_on: [disk]
  db:
    image: alpine:3.22
    command: sleep 1000
  disk:
    image: alpine:3.22
    command: sleep 1000`,
      lang: "yaml",
      run: { docker: lines(["docker compose up -d api 2> /dev/null", "docker compose ps -q | wc -l"]) },
      explanation:
        "api needs queue and db, and queue needs disk: with api itself that is four. web depends on api, not the other way round, and nobody asked for worker.",
      hints: ["What does api depend on, and what do those depend on?", "Does api need the services that depend on it?"],
    },
  ),
  typedNumber(
    { ...COMPOSE, id: "cm-healthy-at", seconds: 120, difficulty: 0.75 },
    "`db` is healthy 8 seconds after it starts, and `cache` 3 seconds after. `migrate` starts when `db` is healthy and takes 5 seconds. `api` starts when `migrate` has finished and `cache` is healthy, and is healthy 2 seconds later. How many seconds after `docker compose up` is `api` healthy?",
    15,
    {
      explanation:
        "db and cache start at once. migrate runs from 8 to 13. cache has been healthy since 3, so api starts at 13 and is healthy at 15.",
      hints: ["What starts at second 0?", "api waits for the later of two things."],
      check: "max(8 + 5, 3) + 2",
    },
  ),
  typedWord(
    { ...COMPOSE, id: "cm-hours-later", seconds: 100 },
    "Every service waits for the database to be healthy. Hours later the database restarts, which takes 20 seconds, and the service ends with `connection refused`. What should the service do when a connection fails, instead of giving up?",
    "retry",
    {
      accept: [
        "try again",
        "retry with backoff",
        "wait and retry",
        "wait and try again",
        "reconnect",
        "retry later",
        "it should retry",
      ],
      explanation:
        "depends_on matters only while things start. After that the service must bear a database that is away for a while: wait a little, try again, wait longer, up to a limit.",
      hints: [
        "Does Compose look at depends_on again hours later?",
        "What do you do with a call that failed for a passing reason?",
      ],
    },
  ),
  writes(
    { ...COMPOSE, id: "cm-write-order", difficulty: 1 },
    "Write `to_start(services, wanted)`, the services that `docker compose up` starts when it is given one name, in order. `services` is a dict from each name to the list of those it depends on. Each service comes after all that it depends on, directly or not, and is there once. Start the dependencies of a service in the order of its list, each with its own first. If services depend on each other in a circle, raise a `ValueError`.",
    {
      fileName: "start.py",
      starterCode: `def to_start(services, wanted):
    """What starts, in order, when one service is asked for."""
    return services[wanted] + [wanted]
`,
      tests: `services = {
    "web": ["api"],
    "api": ["queue", "db"],
    "worker": ["queue"],
    "queue": ["disk"],
    "db": ["disk"],
    "disk": [],
}


def test_alone():
    expect_equal(to_start(services, "disk"), ["disk"])


def test_dependencies_of_dependencies():
    expect_equal(to_start(services, "worker"), ["disk", "queue", "worker"])


def test_each_once():
    expect_equal(to_start(services, "api"), ["disk", "queue", "db", "api"])
    expect_equal(to_start(services, "web"), ["disk", "queue", "db", "api", "web"])


def test_the_order_of_the_list():
    expect_equal(to_start({"a": ["c", "b"], "b": [], "c": []}, "a"), ["c", "b", "a"])


def test_one_that_is_needed_early():
    expect_equal(to_start({"a": ["b", "c"], "b": ["c"], "c": []}, "a"), ["c", "b", "a"])


def test_a_circle():
    with expect_raises(ValueError):
        to_start({"a": ["b"], "b": ["c"], "c": ["a"]}, "a")
    with expect_raises(ValueError):
        to_start({"a": ["a"]}, "a")


def test_a_circle_further_on():
    with expect_raises(ValueError):
        to_start({"a": ["b"], "b": ["c"], "c": ["b"]}, "a")


def test_a_circle_that_is_not_needed():
    expect_equal(to_start({"a": [], "b": ["c"], "c": ["b"]}, "a"), ["a"])


def test_services_are_left_alone():
    given = {"a": ["b"], "b": []}
    to_start(given, "a")
    expect_equal(given, {"a": ["b"], "b": []})
`,
      solution: `def to_start(services, wanted):
    """What starts, in order, when one service is asked for."""
    order = []
    waiting = set()

    def start(name):
        if name in order:
            return
        if name in waiting:
            raise ValueError(f"{name} depends on itself")
        waiting.add(name)
        for needed in services[name]:
            start(needed)
        order.append(name)

    start(wanted)
    return order
`,
      hints: [
        "A function that starts one service first starts all that it needs, by calling itself.",
        "If a service has been started, there is nothing to do.",
        "Remember which services you are in the middle of. Meeting one of those again is a circle.",
      ],
    },
  ),
];
