import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ops-environments",
  title: "Reproducible environments",
  dek: "The same code, installed on two days, can be two different programs, because its libraries moved on. Learn how one set of versions is found that suits every package, how to write that set down so that it is the same next year, and what a GPU adds that no image can carry.",
  minutes: 50,
  teaches: [
    {
      id: "ops.resolution",
      title:
        "Resolution: each package asks for ranges of others, and a Python environment has room for one version of each, so installing means finding a version of every package that is in every range that applies; the resolver takes the newest that is allowed, follows what that one asks for in turn, and goes back to an older one when some package has no version left; if no set suits, the message names the ranges that exclude each other, and the way out is to widen a range or to change the package that holds the others back; a library asks for wide ranges, since it must fit in beside others",
    },
    {
      id: "ops.lockfiles",
      title:
        "Lockfiles: ranges give a different set as new versions come out, so an application keeps the set it was tested with in a lockfile, every package that was brought in and not only those it names, each with an exact version and the hash of its file; uv lock writes it, uv sync --locked installs exactly that and fails if pyproject.toml has changed since; a hash that does not match stops the install; upgrades are made on purpose, uv lock --upgrade-package, in a pull request that CI tests; and a lockfile says nothing about the system below, which the image's digest does",
    },
    {
      id: "ops.gpu-images",
      title:
        "GPU images: PyTorch is built for a version of CUDA and brings those libraries along, in the image; the driver is part of the machine's kernel and never in an image, and --gpus all lets a container use it; a driver runs programs built for its own CUDA or an older one, and every CUDA has a least driver, 525 for 12.x and 580 for 13.x, so build for the oldest driver among your machines; the CUDA version nvidia-smi shows is the newest the driver supports, not one that is installed; and a new kind of GPU may need a newer build",
    },
  ],
  requires: ["ops.images", "ops.dockerfiles", "ops.containers", "py.environments", "ds.backtracking"],
  revisits: [
    "ops.multi-stage",
    "ops.volumes",
    "ops.container-networks",
    "ops.compose",
    "ops.ci-caching",
    "ops.ci-matrices",
    "ops.ci-pipelines",
    "sys.linking",
    "py.git-objects",
  ],
  links: [
    {
      type: "applies",
      from: "ds.backtracking",
      to: "ops.resolution",
      note: "A resolver makes one choice after another and undoes the last when it leads nowhere. That is backtracking, with versions as the choices.",
    },
    {
      type: "applies",
      from: "py.git-objects",
      to: "ops.lockfiles",
      note: "Git names a file by a hash of its contents, and a lockfile keeps such a hash beside each version. If a single byte differs, so does the hash.",
    },
    {
      type: "applies",
      from: "ops.containers",
      to: "ops.gpu-images",
      note: "A container has no kernel of its own. The driver is part of the kernel, so it is the machine's, whatever the image was built with.",
    },
    {
      type: "contrasts",
      from: "ops.images",
      to: "ops.lockfiles",
      note: "An image keeps the files that were installed; a lockfile keeps the names and hashes to install them again. Only the second can be read in a pull request.",
    },
  ],
});
