import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ops-containers",
  title: "Running containers",
  dek: "A container is a process like any other, told that it is alone. Learn what it sees and what it does not, where to put the files that must outlive it, how one container finds another, and how to start a service with its database in one command.",
  minutes: 60,
  teaches: [
    {
      id: "ops.containers",
      title:
        "Containers: a container is a process on the machine's own kernel, started from an image, that sees its own files, processes and network and may be limited in memory and processors; it ends when its first process, PID 1, ends, with that process's status; docker stop sends SIGTERM to PID 1 and, ten seconds later, SIGKILL, so the program should be PID 1 itself and handle SIGTERM; 137 is 128 + 9, killed, often for its memory; and what it writes is in a thin layer of its own, which stays when it stops and goes when it is removed",
    },
    {
      id: "ops.volumes",
      title:
        "Volumes and bind mounts: what must outlive a container is kept outside it, in a volume, -v rows:/data, which Docker keeps until docker volume rm, or in a folder of the machine, a bind mount, -v ./code:/app; a mount covers whatever the image has at that path, though a volume that is new and empty first gets a copy of it; :ro makes it read-only; and a container that runs as root leaves root's files in your folder",
    },
    {
      id: "ops.container-networks",
      title:
        "Container networks: each container has a network of its own, so localhost inside it is that container alone; containers on the same network that you made find each other by name, at the port the program listens on; -p 8080:8000 passes port 8080 of the machine on to 8000 in the container, and only callers from outside need it; and a program must listen on 0.0.0.0 in its container, not on 127.0.0.1, to be reached at all",
    },
    {
      id: "ops.compose",
      title:
        "Compose: one file lists the services, each with its image, variables, ports, volumes and the services it depends on; docker compose up starts them on a network where each service's name is its address; depends_on by itself waits until a container has started, not until it is ready, which takes a healthcheck and condition: service_healthy; and docker compose down removes the containers and keeps the named volumes, which only down -v deletes",
    },
  ],
  requires: ["ops.images", "ops.dockerfiles", "sys.processes", "sys.signals", "net.dns", "net.sockets"],
  revisits: [
    "ops.multi-stage",
    "sys.permissions",
    "sys.environment",
    "sys.virtual-memory",
    "conc.multiprocessing",
    "net.transport",
    "net.retries",
    "sql.drivers",
    "sql.round-trips",
    "ops.ci-pipelines",
  ],
  links: [
    {
      type: "applies",
      from: "sys.processes",
      to: "ops.containers",
      note: "Starting a container is a fork and an exec with walls put up in between: the program that starts is an ordinary process of the machine's kernel.",
    },
    {
      type: "applies",
      from: "sys.signals",
      to: "ops.containers",
      note: "Stopping a container is SIGTERM, a wait and SIGKILL, and a container's exit status follows the rule you know, 128 and the number of the signal.",
    },
    {
      type: "applies",
      from: "net.dns",
      to: "ops.container-networks",
      note: "Docker runs a small DNS server for each network that you make, and the names it knows are those of the containers.",
    },
    {
      type: "applies",
      from: "net.retries",
      to: "ops.compose",
      note: "A healthcheck decides when a service starts. After that its database may still restart, and only a retry with backoff carries it through.",
    },
  ],
});
