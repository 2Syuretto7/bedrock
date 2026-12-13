import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "design-docs",
  title: "Documentation",
  dek: "Code says what it does; documentation says how to use it and why it is the way it is. Learn to write docstrings that state a function's contract and carry examples that run as tests, READMEs that take a newcomer from nothing to a first working run, and the design documents and decision records that keep a team's reasons long after the pull request that carried them is forgotten.",
  minutes: 50,
  teaches: [
    {
      id: "design.docstrings",
      title:
        "Docstrings and READMEs: a docstring is the string literal that opens a module, class or function, kept as __doc__ and shown by help(), and written for callers, where a comment is written for readers of the code; it opens with a one-line summary in the imperative, Return, not Returns, ending in a full stop, then a blank line and what the caller must pass, what comes back, what is raised and any side effect, which is the function's contract, and it never restates the code; its examples, in the >>> form of the interactive prompt, run as tests with python -m doctest or pytest --doctest-modules, so a docstring that drifts from its code fails a run, though doctest compares printed text exactly, so dict order, long floats and object addresses make an example fragile; and a README takes a newcomer from nothing to a first working run: what the project is and why, how to install it, the shortest example that runs, how to run its tests, and where to go next",
    },
    {
      id: "design.decision-records",
      title:
        "Design documents and decision records: a design document is written before a large change is built, and reviewed as code is, because a design is cheapest to change on paper: its context, its goals and non-goals, the proposed design, the alternatives considered and why each was rejected, the risks, and how it will be tested and rolled out; an architecture decision record is a short, numbered file in the repository for one decision that is hard to reverse, with a title, a status (proposed, accepted, deprecated, or superseded by a later record), the context, the decision and its consequences, good and bad; an accepted record is never edited apart from its status, so a change of mind is a new record that supersedes the old one, and the history of why survives; and the decision in force on a question is the accepted record on it that nothing has superseded",
    },
  ],
  requires: ["design.contracts", "design.comments", "py.modules-packages"],
  revisits: [
    "design.reviewing",
    "design.pull-requests",
    "design.api-design",
    "design.error-design",
    "py.decorator-tools",
    "py.test-functions",
    "py.git-commits",
  ],
  links: [
    {
      type: "applies",
      from: "design.contracts",
      to: "design.docstrings",
      note: "A docstring is where a function's contract is written down: what a caller must pass, what comes back, and what is raised when the caller breaks the precondition.",
    },
    {
      type: "contrasts",
      from: "design.comments",
      to: "design.docstrings",
      note: "A comment tells a reader of the code why it is so, and Python drops it as it reads the file; a docstring tells a caller how to use the code, and is kept as __doc__.",
    },
    {
      type: "applies",
      from: "py.test-functions",
      to: "design.docstrings",
      note: "The doctest module runs a docstring's examples as tests, so documentation that drifts from its code fails a run as a broken test does.",
    },
    {
      type: "contrasts",
      from: "design.pull-requests",
      to: "design.decision-records",
      note: "A pull request's description explains one change and stays on the hosting site; a decision record explains a choice that outlives many changes, and lives in the repository beside the code.",
    },
  ],
  tries: [
    {
      id: "dc-try-doctest",
      fileName: "clip.py",
      code: 'import doctest\n\n\ndef clip(x, low, high):\n    """Return x moved into the range from low to high.\n\n    >>> clip(5, 0, 10)\n    5\n    >>> clip(-3, 0, 10)\n    0\n    >>> clip(12, 0, 10)\n    11\n    """\n    return max(low, min(x, high))\n\n\nprint(clip.__doc__.splitlines()[0])\ndoctest.run_docstring_examples(clip, globals(), name="clip")\n',
    },
  ],
});
