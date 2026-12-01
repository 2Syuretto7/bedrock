/**
 * The Lab's sample lesson, "The mean of a list": the code questions, which
 * run and are tested in the browser. The other questions' answers live on
 * the server only, in ./mean-key.ts.
 */

export type CodeQuestionSpec = {
  /** The learner's code is kept on this device under this id. */
  id: string;
  fileName: string;
  starterCode: string;
  /** Python test functions; they are shown to the learner too. */
  tests: string;
};

export const MEAN_QUESTION: CodeQuestionSpec = {
  id: "lab-mean",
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
};

export const RUNNING_MEAN_QUESTION: CodeQuestionSpec = {
  id: "lab-running-mean",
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
};

/** The code questions in the order the lesson asks them. */
export const CODE_QUESTIONS = [MEAN_QUESTION, RUNNING_MEAN_QUESTION];
