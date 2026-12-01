/**
 * The Lab's sample question: write mean(xs). It exercises the whole
 * workbench: printing, tests with expected and actual values, and an
 * error the learner must raise on purpose.
 */
export const MEAN_QUESTION = {
  id: "lab-mean",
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
} as const;
