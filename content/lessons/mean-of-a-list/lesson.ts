import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mean-of-a-list",
  title: "The mean of a list",
  dek: "One number that stands for many, why it works, where it fails, and your first functions with tests.",
  minutes: 15,
  teaches: [
    { id: "stats.mean", title: "The mean as a fair share" },
    { id: "stats.running-mean", title: "The running mean" },
  ],
  requires: [],
  questions: [
    { id: "mean-share", kind: "number" },
    { id: "mean-formula", kind: "expression" },
    { id: "mean-missing", kind: "number" },
    {
      id: "mean-print",
      kind: "choice",
      options: ["`5`", "`5.0`", "`15`", "`3`"],
      code: "xs = [3, 4, 8]\nprint(sum(xs) / len(xs))",
    },
    { id: "mean-outlier", kind: "number" },
    {
      id: "mean-empty",
      kind: "choice",
      options: [
        "It prints `0`",
        "It prints `0.0`",
        "It stops with `ZeroDivisionError`",
        "It prints `nan`",
      ],
      code: "xs = []\nprint(sum(xs) / len(xs))",
    },
    {
      id: "lab-mean",
      kind: "code",
      fileName: "mean.py",
      starterCode: `def mean(xs):
    """Return the arithmetic mean of the numbers in xs."""
    # Replace this line with your code.
    return 0


print(mean([2, 4, 9]))
`,
      tests: `def test_three_numbers():
    expect_equal(mean([1, 2, 3]), 2)


def test_one_number():
    expect_equal(mean([7]), 7)


def test_decimals():
    expect_close(mean([0.1, 0.2, 0.3]), 0.2)


def test_negative_numbers():
    expect_equal(mean([-4, 4, -2, 2]), 0)


def test_empty_list_raises_value_error():
    with expect_raises(ValueError):
        mean([])
`,
    },
    {
      id: "lab-running-mean",
      kind: "code",
      fileName: "running_mean.py",
      starterCode: `def running_mean(xs):
    """Return a list whose item i is the mean of xs[0] up to xs[i]."""
    # Replace this line with your code.
    return []


print(running_mean([2, 4, 9]))
`,
      tests: `def test_three_numbers():
    expect_equal(running_mean([2, 4, 9]), [2, 3, 5])


def test_halves():
    expect_equal(running_mean([1, 2, 3, 4]), [1, 1.5, 2, 2.5])


def test_one_number():
    expect_equal(running_mean([7]), [7])


def test_empty_list_gives_an_empty_list():
    expect_equal(running_mean([]), [])


def test_leaves_the_list_alone():
    xs = [3, 1]
    running_mean(xs)
    expect_equal(xs, [3, 1])
`,
    },
  ],
});
