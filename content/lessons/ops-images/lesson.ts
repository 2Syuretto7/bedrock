import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ops-images",
  title: "Images and Dockerfiles",
  dek: "A program needs its libraries, its interpreter and a system that has them. An image holds all of it under one name. Learn what an image is made of, how to write down the way to build it so that a rebuild takes seconds, and how to leave out what nobody will run.",
  minutes: 50,
  teaches: [
    {
      id: "ops.images",
      title:
        "Images: the files a program runs with, and the command that starts it, kept as a stack of read-only layers, each the files one step added, changed or took away; images built on the same layers share them, on disk and when they are pulled; a tag such as lab/app:1.4 is a name that can be moved to another image, and a digest, sha256: and a hash of the contents, always means the same one",
    },
    {
      id: "ops.dockerfiles",
      title:
        "Dockerfiles: FROM names the image to start from, COPY brings in files, RUN runs a command and keeps what it changed, and CMD says what a container runs; a step is taken from the build cache if the step before it was and its own input is the same, the text of the command for RUN and the contents of the files for COPY; after the first step that is not, all the rest run again; so copy what seldom changes first, and the code last",
    },
    {
      id: "ops.multi-stage",
      title:
        "Small images: deleting a file in a later step hides it and makes the image no smaller, so clean up in the same RUN; a secret that was copied in stays in its layer, whatever is deleted later; a multi-stage build makes the program in one image, with compilers and all, and copies only the result into another with COPY --from; a small image is pulled faster and has less in it to attack",
    },
  ],
  requires: ["ops.ci-caching", "py.git-objects", "sys.permissions"],
  revisits: [
    "ops.ci-speed",
    "ops.ci-matrices",
    "ops.ci-artefacts",
    "sys.linking",
    "sys.compilation",
    "sys.environment",
    "net.caching",
  ],
  links: [
    {
      type: "applies",
      from: "py.git-objects",
      to: "ops.images",
      note: "A tag is to a digest what a branch is to a commit: a name that can be moved, and a hash that cannot mean anything else.",
    },
    {
      type: "applies",
      from: "ops.ci-caching",
      to: "ops.dockerfiles",
      note: "Each step of a build has a key made of what goes into it and of the step before it. Order the steps so that the keys that change most often come last.",
    },
    {
      type: "applies",
      from: "sys.compilation",
      to: "ops.multi-stage",
      note: "A compiled program does not need its compiler, its headers or its source. A second stage takes the program and leaves the rest behind.",
    },
    {
      type: "contrasts",
      from: "ops.ci-artefacts",
      to: "ops.images",
      note: "Both are built once and handed on. An artefact is a file that still needs a machine made ready for it; an image brings the files of that machine along.",
    },
  ],
});
