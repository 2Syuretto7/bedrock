import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const BALANCED = `def balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for c in text:
        if c in "([{":
            stack.append(c)
        elif c in pairs:
            if not stack or stack.pop() != pairs[c]:
                return False
    return not stack
`;

/** The questions written for Stacks, queues and heaps, each served as written. */
export const questions = [
  // Stacks and queues.
  written({
    id: "sq-pops",
    concept: "ds.stacks-queues",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "sq-stack",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `stack = []
for c in "BEDROCK":
    if c in "DO":
        stack.pop()
    else:
        stack.append(c)
print("".join(stack))
`,
    },
    key: { kind: "output", expected: "BCK" },
    wrong: ["BERCK", "ECK", "KCB"],
    explanation:
      "B and E are pushed, then D pops the E. R is pushed and O pops it. C and K are pushed, leaving B, C and K, bottom to top.",
    hints: ["Which letters push, and which pop?", "A pop removes the letter pushed most recently."],
  }),
  written({
    id: "sq-top",
    concept: "ds.stacks-queues",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "sq-stack",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `stack = [1, 2, 3]
stack.pop()
stack.append(4)
stack.append(5)
stack.pop()
stack.pop()
print(stack[-1])
`,
    },
    key: { kind: "output", expected: "2" },
    wrong: ["5", "3", "1"],
    explanation:
      "The first pop takes the 3. The 4 and the 5 are pushed and then popped again, newest first, which leaves [1, 2] with the 2 on top.",
    hints: ["Write the list down after each line.", "The top of a list used as a stack is its last item."],
  }),
  written({
    id: "sq-deque",
    concept: "ds.stacks-queues",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "sq-queue",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import deque

q = deque([4, 7])
q.append(1)
q.append(9)
q.popleft()
first = q.popleft()
print(first, list(q))
`,
    },
    key: { kind: "output", expected: "7 [1, 9]" },
    wrong: ["4 [1, 9]", "1 [4, 7]", "9 [4, 7, 1]"],
    explanation:
      "The 1 and the 9 join at the back, making 4, 7, 1, 9. Two items leave from the front: the 4, which is not kept, and then the 7. The 1 and the 9 are left.",
    hints: ["append joins at the back; popleft leaves from the front.", "Which item does the second popleft take?"],
  }),
  written({
    id: "sq-brackets",
    concept: "ds.stacks-queues",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "sq-stack",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${BALANCED}

print(balanced("{[()]}"), balanced("([)]"), balanced("(()"))
`,
    },
    key: { kind: "output", expected: "True False False" },
    wrong: ["True True False", "True False True", "False False False"],
    explanation:
      "In {[()]} each closing bracket meets the opening one just before it. In ([)] the ) pops the [ and fails, although each kind of bracket appears twice. In (() nothing fails, but one ( is still on the stack at the end.",
    hints: ["At each closing bracket, what is on top of the stack?", "What does the last line return?"],
  }),
  written({
    id: "sq-which",
    concept: "ds.stacks-queues",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "sq-queue",
    prompt:
      "A printer prints its jobs in the order they were sent, each as soon as the one before it is done. Which structure should hold the jobs waiting to be printed?",
    question: { kind: "word" },
    key: { kind: "word", expected: "queue", accept: ["a queue", "deque", "fifo queue"] },
    wrong: ["stack", "heap", "set"],
    explanation:
      "The job sent first is printed first: first in, first out, which is a queue. A stack would print the newest job first, and a heap the smallest.",
    hints: ["Which job leaves first: the oldest or the newest?"],
  }),
  written({
    id: "sq-pop-front",
    concept: "ds.stacks-queues",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sq-queue",
    prompt:
      "A list of 1000 items is used as a queue, and every item is taken out with `pop(0)`, one at a time, until the list is empty. How many times is an item moved one place along, in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 499500 },
    explanation:
      "Each pop(0) moves every item behind the front one place: 999 the first time, then 998, and so on down to 0. That is 999 × 1000 / 2 = 499500 moves, growing as n squared, where a deque would make none.",
    hints: [
      "How many items move when the front one of 1000 is taken?",
      "Add up the moves for every pop: an arithmetic series.",
    ],
    check: "sum(range(1000))",
  }),
  written({
    id: "sq-two-stacks",
    concept: "ds.stacks-queues",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "sq-queue",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `inbox, outbox = [], []


def join(x):
    inbox.append(x)


def leave():
    if not outbox:
        while inbox:
            outbox.append(inbox.pop())
    return outbox.pop()


for x in [1, 2, 3]:
    join(x)
a = leave()
join(4)
b = leave()
c = leave()
print(a, b, c, inbox, outbox)
`,
    },
    key: { kind: "output", expected: "1 2 3 [4] []" },
    explanation:
      "The first leave finds the outbox empty and pours the inbox into it, which reverses it: [3, 2, 1], so it pops the 1. The 4 joins the inbox. The next two leaves pop the 2 and the 3 from the outbox, leaving the 4 waiting in the inbox. The two stacks together behave as a queue.",
    hints: ["Pouring one stack into another reverses its order.", "The outbox is refilled only when it is empty."],
  }),
  written({
    id: "sq-rotate",
    concept: "ds.stacks-queues",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "sq-queue",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import deque

players = deque(["Asha", "Ben", "Cara", "Dev", "Eli"])
while len(players) > 1:
    players.append(players.popleft())
    players.popleft()
print(players[0])
`,
    },
    key: { kind: "output", expected: "Cara" },
    explanation:
      "Each round the front player goes to the back and the next one leaves. Ben leaves, then Dev, then Asha, then Eli, and Cara is left.",
    hints: ["Write the line of players after each round.", "Each round, one player moves to the back and one leaves."],
  }),
  written({
    id: "sq-undo",
    concept: "ds.stacks-queues",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "sq-stack",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `text = ""
undo = []
for action in ["type a", "type b", "undo", "type c", "type d", "undo", "undo", "type e"]:
    if action == "undo":
        text = undo.pop()
    else:
        undo.append(text)
        text += action[-1]
print(text)
`,
    },
    key: { kind: "output", expected: "ae" },
    explanation:
      "Before each letter is typed, the text so far is pushed. Typing a and b gives ab, and undo pops back to a. Typing c and d gives acd; two undos pop back to ac and then a. Typing e gives ae.",
    hints: ["What is pushed before each letter is typed?", "Each undo goes back to the text before the latest typing."],
  }),
  written({
    id: "sq-write-partners",
    concept: "ds.stacks-queues",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sq-stack",
    prompt:
      'Define `partners(text)` that, for a text whose round brackets are balanced, returns a dictionary from the position of each `(` to the position of the `)` that closes it. Other characters are ignored. It must cope with brackets nested 5,000 deep. Then print the pairs for `"f(a(b)c(d))"` in order of the opening bracket, with `print(sorted(partners("f(a(b)c(d))").items()))`.',
    question: {
      kind: "code",
      fileName: "partners.py",
      starterCode: `def partners(text):
    return {}
`,
      tests: `def test_examples():
    expect_equal(partners(""), {})
    expect_equal(partners("()"), {0: 1})
    expect_equal(partners("(())"), {0: 3, 1: 2})
    expect_equal(partners("()()"), {0: 1, 2: 3})
    expect_equal(partners("x = (a + (b * c)) - (d)"), {4: 16, 9: 15, 20: 22})


def test_deep():
    text = "(" * 5000 + ")" * 5000
    expect_equal(partners(text), {i: 9999 - i for i in range(5000)})


def test_program():
    expect_equal(output(), "[(1, 10), (3, 5), (7, 9)]\\n")
`,
    },
    solution: `def partners(text):
    waiting = []
    found = {}
    for i, ch in enumerate(text):
        if ch == "(":
            waiting.append(i)
        elif ch == ")":
            found[waiting.pop()] = i
    return found


print(sorted(partners("f(a(b)c(d))").items()))
`,
    hints: [
      "Push the position of each opening bracket.",
      "A closing bracket closes the opening bracket pushed most recently.",
    ],
  }),

  // Heaps.
  written({
    id: "hp-parent",
    concept: "ds.heaps",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "hp-shape",
    prompt: "In a heap kept in a list, which position is the parent of position 9?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "3", "19"],
    explanation:
      "The parent of position i is (i − 1) // 2, and (9 − 1) // 2 = 4. Check: the children of 4 are 9 and 10.",
    hints: ["Use (i − 1) // 2.", "Check by working out the children of your answer."],
    check: "(9 - 1) // 2",
  }),
  written({
    id: "hp-push",
    concept: "ds.heaps",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "hp-ops",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

h = []
for v in [6, 4, 9, 2]:
    heapq.heappush(h, v)
print(h)
`,
    },
    key: { kind: "output", expected: "[2, 4, 9, 6]" },
    wrong: ["[2, 4, 6, 9]", "[6, 4, 9, 2]", "[2, 6, 9, 4]"],
    explanation:
      "The 4 swaps up past the 6, giving [4, 6]. The 9 stays below the 4. The 2 goes in at position 3, swaps with its parent the 6 at position 1, then with the 4 at the root: [2, 4, 9, 6].",
    hints: ["Each push adds at the end and swaps up past larger parents.", "The parent of position 3 is position 1."],
  }),
  written({
    id: "hp-pop",
    concept: "ds.heaps",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "hp-ops",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

h = [1, 3, 2, 7, 4]
smallest = heapq.heappop(h)
print(smallest, h)
`,
    },
    key: { kind: "output", expected: "1 [2, 3, 4, 7]" },
    wrong: ["1 [3, 2, 7, 4]", "1 [4, 3, 2, 7]", "1 [2, 3, 7, 4]"],
    explanation:
      "The root, 1, is taken and the last item, 4, moves to the root: [4, 3, 2, 7]. Its smaller child is the 2, so they swap, giving [2, 3, 4, 7]. The 4 now has no children.",
    hints: ["Which item moves into the root's place?", "Swap it with its smaller child while it is larger."],
  }),
  written({
    id: "hp-height",
    concept: "ds.heaps",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "hp-shape",
    prompt: "A heap holds 100 items. At most how many swaps can pushing one more item make?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["7", "50", "100"],
    explanation:
      "The new item goes in at position 100, on the level where positions run from 63 to 126, six levels below the root. Each swap moves it up one level, so at most 6 swaps: the whole of ⌊log₂ 101⌋.",
    hints: ["How many levels does a heap of 101 items have?", "Each swap moves the item up one level."],
    check: "(101).bit_length() - 1",
  }),
  written({
    id: "hp-is-heap",
    concept: "ds.heaps",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "hp-shape",
    prompt:
      "How many of these lists are heaps? $[1, 3, 2, 7, 4]$, $[1, 2, 3, 4, 5]$, $[2, 1, 3]$, $[1, 4, 2, 3]$ and $[5]$.",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "4", "1"],
    explanation:
      "[1, 3, 2, 7, 4] is a heap. A sorted list is always one, since every parent comes before its children. [5] has no children to break the rule. [2, 1, 3] has the 2 above the 1, and in [1, 4, 2, 3] the 4 is above the 3 at position 3. So 3.",
    hints: ["Check each item against its parent at (i − 1) // 2.", "Is a sorted list a heap?"],
    check:
      "sum(all(h[(i - 1) // 2] <= h[i] for i in range(1, len(h))) for h in [[1, 3, 2, 7, 4], [1, 2, 3, 4, 5], [2, 1, 3], [1, 4, 2, 3], [5]])",
  }),
  written({
    id: "hp-priority",
    concept: "ds.heaps",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "hp-heapq",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

jobs = [(2, "write"), (1, "plan"), (3, "test"), (1, "eat")]
heapq.heapify(jobs)
order = []
while jobs:
    order.append(heapq.heappop(jobs)[1])
print(order)
`,
    },
    key: { kind: "output", expected: "['eat', 'plan', 'write', 'test']" },
    explanation:
      "The tuples pop smallest first, compared by priority and then, for the two with priority 1, by name: eat comes before plan. Then write with 2 and test with 3.",
    hints: ["Tuples compare by their first items, then by their second.", "Which two jobs share a priority?"],
  }),
  written({
    id: "hp-max",
    concept: "ds.heaps",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "hp-heapq",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

h = []
for v in [4, 9, 1, 7]:
    heapq.heappush(h, -v)
print(-heapq.heappop(h), -h[0])
`,
    },
    key: { kind: "output", expected: "9 7" },
    explanation:
      "The heap holds −4, −9, −1 and −7, and its smallest is −9, so the pop gives 9 back once negated. The smallest left is −7, at the root, which prints as 7: negating makes a min-heap pop the largest first.",
    hints: ["What is the smallest of the negatives?", "After the pop, h[0] is the smallest left."],
  }),
  written({
    id: "hp-build",
    concept: "ds.heaps",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "hp-ops",
    prompt:
      "Fifteen items are pushed one at a time into an empty heap. At most how many swaps can the fifteen pushes make in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 34 },
    explanation:
      "The kth push puts its item at position k − 1, which is ⌊log₂ k⌋ levels below the root, and it can swap up at most that far. The first push makes none, the next two at most 1 each, the next four 2 and the last eight 3: 0 + 2 + 8 + 24 = 34.",
    hints: [
      "How far below the root is the item each push adds?",
      "Group the pushes by the level their item goes in at.",
    ],
    check: "sum(k.bit_length() - 1 for k in range(1, 16))",
  }),
  written({
    id: "hp-third",
    concept: "ds.heaps",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "hp-heapq",
    prompt: "In a heap of 15 different numbers, in how many positions could the third smallest be?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "Every item above the third smallest, on its path to the root, is smaller than it, and only two numbers are. So it is at most two levels down: positions 1 to 6, not the root, which holds the smallest. Each of the six can happen, so 6.",
    hints: [
      "Every item above a number in a heap is smaller than it.",
      "How many levels down can a number with only two smaller numbers be?",
    ],
    check: "len(range(1, 7))",
  }),
  written({
    id: "hp-write-ternary",
    concept: "ds.heaps",
    mode: "reasoning",
    difficulty: 1,
    slot: "hp-ops",
    prompt:
      "In a heap where each item has up to three children, the children of position `i` are `3 * i + 1`, `3 * i + 2` and `3 * i + 3`, and its parent is `(i - 1) // 3`. Define `push(h, v)` and `pop(h)` for such a heap kept in the list `h`, working as in the lesson: a push swaps the new item up while its parent is larger, and a pop takes the root, moves the last item into its place and swaps it down with its smallest child while that child is smaller. Then push 7, 3, 9, 1 and 5 into an empty list `h`, print `h`, and print `pop(h)` and `h` on one line.",
    question: {
      kind: "code",
      fileName: "ternary.py",
      starterCode: `def push(h, v):
    h.append(v)


def pop(h):
    return h.pop(0)
`,
      tests: `import random


def test_pushes():
    h = []
    for v in [5, 3, 8, 1, 9, 2, 7]:
        push(h, v)
    expect_equal(h, [1, 2, 8, 3, 9, 5, 7])


def test_pops():
    h = [1, 2, 8, 3, 9, 5, 7]
    expect_equal(pop(h), 1)
    expect_equal(h, [2, 5, 8, 3, 9, 7])
    expect_equal(pop(h), 2)
    expect_equal(h, [3, 5, 8, 7, 9])


def test_last_item():
    h = [4]
    expect_equal(pop(h), 4)
    expect_equal(h, [])


def test_sorts():
    xs = random.Random(7).sample(range(100_000), 3000)
    h = []
    for x in xs:
        push(h, x)
    expect_equal(all(h[(i - 1) // 3] <= h[i] for i in range(1, len(h))), True, "not a heap after the pushes")
    expect_equal([pop(h) for _ in xs], sorted(xs))


def test_program():
    expect_equal(output(), "[1, 5, 9, 3, 7]\\n1 [3, 5, 9, 7]\\n")
`,
    },
    solution: `def push(h, v):
    h.append(v)
    i = len(h) - 1
    while i > 0 and h[(i - 1) // 3] > h[i]:
        up = (i - 1) // 3
        h[up], h[i] = h[i], h[up]
        i = up


def pop(h):
    top = h[0]
    last = h.pop()
    if h:
        h[0] = last
        i = 0
        while True:
            kids = range(3 * i + 1, min(3 * i + 4, len(h)))
            if not kids:
                break
            k = min(kids, key=lambda j: h[j])
            if h[k] >= h[i]:
                break
            h[i], h[k] = h[k], h[i]
            i = k
    return top


h = []
for v in [7, 3, 9, 1, 5]:
    push(h, v)
print(h)
print(pop(h), h)
`,
    hints: [
      "Write push first: append, then swap with the parent at (i - 1) // 3 while it is larger.",
      "In pop, take care when the heap has one item: popping the last item empties it.",
    ],
  }),
  written({
    id: "hp-prove",
    concept: "ds.heaps",
    mode: "reasoning",
    difficulty: 1,
    slot: "hp-prove",
    ...proof(
      "A heap is a list $h$ of $n \\ge 1$ items with $h[\\lfloor (i - 1)/2 \\rfloor] \\le h[i]$ for every position $1 \\le i < n$. Prove that $h[0] \\le h[i]$ for every position $0 \\le i < n$, so that the root holds a smallest item.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses strong induction on the position i, or follows the chain of parents from i up to the root, with i = 0 as its starting point.",
            concepts: ["dm.strong-induction"],
          },
          {
            criterion: "justified",
            guide:
              "Shows that the parent p = ⌊(i − 1)/2⌋ of a position i ≥ 1 satisfies 0 ≤ p < i, so the hypothesis applies to p (or the chain reaches 0), and chains h[0] ≤ h[p] ≤ h[i] using the heap condition.",
            concepts: ["ds.heaps"],
          },
          {
            criterion: "cases",
            guide: "Treats i = 0 apart: it has no parent, and h[0] ≤ h[0] holds at once.",
            concepts: ["dm.strong-induction"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that h[0] ≤ h[i] for every position, so h[0] is a smallest item.",
          },
        ],
        solution: [
          "We prove $h[0] \\le h[i]$ by strong induction on the position $i$.",
          "Base case: for $i = 0$, $h[0] \\le h[0]$.",
          "Step: let $1 \\le i < n$ and suppose $h[0] \\le h[j]$ for every $j < i$. Let $p = \\lfloor (i - 1)/2 \\rfloor$, the parent of $i$.",
          "Since $i \\ge 1$, $0 \\le p \\le (i - 1)/2 < i$, so the hypothesis gives $h[0] \\le h[p]$.",
          "The heap condition at $i$ gives $h[p] \\le h[i]$, so $h[0] \\le h[p] \\le h[i]$.",
          "By strong induction $h[0] \\le h[i]$ for every position $i$, so the root holds a smallest item. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Strong induction on i. For i = 0 it says h[0] ≤ h[0], which is true.",
              "Let i ≥ 1 and assume h[0] ≤ h[j] for all j < i. The parent p = (i − 1) // 2 is at least 0 and at most (i − 1)/2, which is less than i.",
              "So h[0] ≤ h[p] by the hypothesis, and h[p] ≤ h[i] by the heap condition. Hence h[0] ≤ h[i].",
              "So h[0] ≤ h[i] for every position i.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "path to the root, loosely",
            answer: [
              "Start at position i and step to its parent, again and again. The positions get smaller, so the walk ends at 0.",
              "Each step reaches an item no larger, by the heap condition.",
              "So h[0] ≤ ⋯ ≤ h[i], and the root holds the smallest item.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a heap is sorted",
            answer: [
              "A heap keeps its items in order, smallest first.",
              "So h[0] is the smallest, and h[0] ≤ h[i] for every i.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "steps to the wrong position",
            answer: [
              "By induction on i.",
              "For i = 0, h[0] ≤ h[0].",
              "Suppose h[0] ≤ h[i]. The children of i are 2i + 1 and 2i + 2, and the heap condition gives h[i] ≤ h[2i + 1], so h[0] ≤ h[2i + 1].",
              "So the claim holds for i + 1, and by induction for every i.",
            ].join("\n"),
            scores: { strategy: 0, justified: 1, cases: 2, conclusion: 1 },
            failsAt: 4,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Compare h[i] with its parent, and the parent with the root.",
          "The parent of a position i ≥ 1 is a smaller position, so strong induction applies.",
        ],
      },
    ),
  }),
];
