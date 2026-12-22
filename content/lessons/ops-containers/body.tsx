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
import { ContainerFiles } from "@/components/viz/lazy";

/** Git, CI and containers, lesson 7: Running containers. */
export default function Body() {
  return (
    <>
      <p>
        You have an image with a Python service in it. You run it, it works, and you go home. In the morning the machine
        has restarted, the service is up again, and every row that it saved is gone. Nothing broke. The container did
        just what containers do, and this lesson is about what that is.
      </p>

      <h2 className="text-h4">A process that thinks it is alone</h2>
      <Definition term="Container">
        <p>
          A process started from an image and walled in. It sees the image&rsquo;s files and not the machine&rsquo;s,
          its own processes and no others, and a network of its own. It is not a computer inside a computer. It runs on
          the machine&rsquo;s own kernel, as every process there does, and so it starts in a fraction of a second.
        </p>
      </Definition>
      <Example name="Start it, look at it, stop it">
        <CodeBlock label="At the terminal">{`docker run -d --name api --memory 2g --cpus 2 lab/app:1.4
docker ps
docker logs api
docker exec api ls /app
docker stop api
docker rm api`}</CodeBlock>
        <p>
          <Code>-d</Code> leaves it running in the background. <Code>docker logs</Code> shows what it printed.{" "}
          <Code>docker exec</Code> runs one more command inside the same walls, which is how you look round.
        </p>
      </Example>
      <Principle name="A container lives as long as its first process">
        <p>
          The command that the container starts is process 1 inside it. When that process ends the container has ended,
          with the same exit status, whatever else was still running in there.
        </p>
      </Principle>
      <p>
        <Code>docker stop</Code> sends SIGTERM to process 1. If it is still there after ten seconds, SIGKILL follows.
        Ten seconds is enough to finish the requests in hand, close the connections to the database and end with status
        0, if the program has a handler for SIGTERM.
      </p>
      <Gap>
        <p>
          Two things spoil this. Process 1 is special: the kernel gives it no default for SIGTERM, so a program without
          a handler ignores the signal and is killed ten seconds later. And <Code>CMD python serve.py</Code>, written as
          a plain line, goes through a shell, which may stay on as process 1 and pass nothing on. Write{" "}
          <Code>CMD [&quot;python&quot;, &quot;serve.py&quot;]</Code>, and the program is process 1 itself.
        </p>
      </Gap>
      <Table
        label="How a container ended"
        columns={["Status", "What it says"]}
        rows={[
          ["0", "the program finished, or was asked to stop and did"],
          ["1 to 125", "the program gave this itself, such as 1 for an exception in Python"],
          ["137", "128 + 9: it was killed, for its memory or for not stopping in time"],
          ["143", "128 + 15: SIGTERM ended it"],
        ]}
      />
      <p>
        With <Code>--memory 2g</Code> the kernel kills the container&rsquo;s process once it needs more than that. No
        exception, no message in the log, only 137. When a training job ends so, look at the memory of its data loaders
        first.
      </p>
      <Gap>
        <p>
          <Code>--cpus 2</Code> limits the time and hides nothing. On a machine with 64 cores{" "}
          <Code>os.cpu_count()</Code> still says 64, and a pool that starts one worker for each has 64 processes sharing
          the time of two.
        </p>
      </Gap>
      <Slot id="ct-process" />

      <h2 className="text-h4">Files that must outlive it</h2>
      <p>
        An image cannot be changed, so whatever a container writes goes into a thin layer of its own on top. That layer
        is there as long as the container is. Stop it and start it again, and the files are where they were. Remove it,
        and they are gone. A new version of your service is a new container, so every release would begin with nothing.
      </p>
      <Definition term="Volume and bind mount">
        <p>
          A volume is a store that Docker keeps under a name of its own, apart from every container.{" "}
          <Code>-v rows:/data</Code> puts the volume <Code>rows</Code> at <Code>/data</Code>. A bind mount puts a folder
          of the machine there: <Code>-v ./code:/app</Code>. In both cases what the container writes at that path is
          written outside it.
        </p>
      </Definition>
      <p>
        Use a volume for what a service keeps, such as the files of a database. Use a bind mount for what you want to
        edit or read from outside: your code while you work on it, a folder of data, the results. Add <Code>:ro</Code>{" "}
        to let the container read and not write.
      </p>
      <Interactive name="Where each file is">
        <p className="text-body text-ink-secondary">
          The image has a file <Code>/data/seed</Code>. Go through the five steps with nothing mounted at{" "}
          <Code>/data</Code>, then with a volume, then with a folder. See which files the second container finds, and
          when the seed is there and when it is not.
        </p>
        <ContainerFiles />
      </Interactive>
      <Principle name="A mount covers what is under it">
        <p>
          Mount a folder at <Code>/app</Code> and the container sees that folder, not what the image has at{" "}
          <Code>/app</Code>. The image&rsquo;s files are still in it, out of sight. Only a volume that is new and empty
          is treated kindly: it first gets a copy of what the image has there.
        </p>
      </Principle>
      <Gap>
        <p>
          The kernel knows users by number. A container that runs as root writes files into your folder that belong to
          root, and you cannot delete them without <Code>sudo</Code>. Run it with your own number,{" "}
          <Code>--user &quot;$(id -u)&quot;</Code>.
        </p>
      </Gap>
      <Slot id="vol-files" />

      <h2 className="text-h4">How containers find each other</h2>
      <p>
        Each container has its own network, with its own address and all 65,535 ports to itself. So ten containers can
        each listen on port 8000 and none is in another&rsquo;s way. It also means that <Code>localhost</Code>, inside a
        container, is that container and nothing else. The database on your laptop is not there.
      </p>
      <Example name="Two containers on one network">
        <CodeBlock label="At the terminal">{`docker network create lab
docker run -d --name db --network lab -e POSTGRES_PASSWORD="$DB_PASSWORD" postgres:18
docker run -d --name api --network lab -p 8080:8000 lab/app:1.4`}</CodeBlock>
        <p>
          Inside <Code>api</Code> the database is at <Code>db:5432</Code>, because Docker answers the look-up of the
          name <Code>db</Code> on that network. From your browser the service is at <Code>localhost:8080</Code>.
        </p>
      </Example>
      <Table
        label="The same service, called from three places"
        columns={["Caller", "Address"]}
        rows={[
          [
            "another container on its network",
            <span key="1">
              <Code>api:8000</Code>, the name and the port that the program listens on
            </span>,
          ],
          [
            "a program on the machine",
            <span key="2">
              <Code>localhost:8080</Code>, the port published with <Code>-p</Code>
            </span>,
          ],
          [
            "a program in the same container",
            <span key="3">
              <Code>localhost:8000</Code>
            </span>,
          ],
        ]}
      />
      <p>
        In <Code>-p 8080:8000</Code> the machine&rsquo;s port comes first and the container&rsquo;s second. Containers
        that only talk to one another need no <Code>-p</Code> at all, and a database is safer without it.
      </p>
      <Gap>
        <p>
          A development server often listens on 127.0.0.1. In a container that means: calls from this container only.
          The port is published, the program is running, and every call from outside is refused. Tell it to listen on{" "}
          <Code>0.0.0.0</Code>, on every address that the container has.
        </p>
      </Gap>
      <Slot id="net-names" />

      <h2 className="text-h4">Several at once</h2>
      <p>
        Three containers, a network, a volume and a dozen options: nobody types that twice the same way. Write it down
        once.
      </p>
      <Example name="A service and its database">
        <CodeBlock label="compose.yaml">{`services:
  api:
    build: .
    ports: ["8080:8000"]
    environment:
      DATABASE_URL: postgresql://lab:\${DB_PASSWORD}@db:5432/lab
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:18
    environment:
      POSTGRES_USER: lab
      POSTGRES_PASSWORD: \${DB_PASSWORD}
    volumes: ["rows:/var/lib/postgresql"]
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "lab"]
      interval: 2s
volumes:
  rows:`}</CodeBlock>
        <CodeBlock label="At the terminal">{`docker compose up -d
docker compose logs api
docker compose down`}</CodeBlock>
        <p>
          Compose makes one network for the file, and each service&rsquo;s name is its address there: psycopg connects
          to the host <Code>db</Code>. The password comes from a variable or from a file <Code>.env</Code> that Git
          ignores.
        </p>
      </Example>
      <Picture>
        <p>
          A stage plan. It names each musician, where they sit, and who waits for whom. Anyone can set up the same stage
          from it, and clearing the stage leaves the plan and the instruments&rsquo; cases in the store.
        </p>
      </Picture>
      <Principle name="Started is not ready">
        <p>
          <Code>depends_on: [db]</Code> starts the database first and the service a moment later, while the database is
          still opening its files. The first connection is refused. A <Code>healthcheck</Code> is a command that Docker
          runs in the container again and again, and with <Code>condition: service_healthy</Code> the service waits
          until it succeeds.
        </p>
      </Principle>
      <p>
        The database can also restart at three in the afternoon, long after everything has started. So the service still
        needs what you know: a timeout, and a retry with backoff. And every query now goes over a network, even on one
        machine, so one join is still better than a hundred round trips.
      </p>
      <Gap>
        <p>
          <Code>docker compose down</Code> removes the containers and the network, and keeps the named volumes.{" "}
          <Code>docker compose down -v</Code> deletes those too, with every row in them, and asks no question.
        </p>
      </Gap>
      <Check>
        <p>
          On your machine the service reads <Code>DB_HOST=localhost</Code> and works. You put it into a container, keep
          that value, and it says that the connection is refused. The database runs in a container called{" "}
          <Code>db</Code>, on the same network. Say what is wrong and what to write.
        </p>
        <Answer>
          <p>
            In the service&rsquo;s container <Code>localhost</Code> is the container itself, and no database listens
            there. Write the name instead, <Code>DB_HOST=db</Code>, and Docker looks it up. That is why an address
            belongs in a variable and not in the code.
          </p>
        </Answer>
      </Check>
      <Slot id="cmp-up" />

      <Next>
        <NextLesson id="ops-environments">
          Your image installs <Code>fastapi</Code>, whichever version there is that day. Next you make a build give the
          same libraries every time, with a version for each that suits all the others, down to the GPU&rsquo;s driver.
        </NextLesson>
        <p>
          <strong className="font-medium">Many machines.</strong> Compose runs containers on one machine. Kubernetes and
          Slurm place them on thousands, and what they place is the same thing: an image, a command, limits, mounts, a
          check that says whether it is well.
        </p>
      </Next>
    </>
  );
}
