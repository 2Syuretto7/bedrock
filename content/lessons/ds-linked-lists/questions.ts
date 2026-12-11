import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const NODE = `class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next
`;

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

/** The questions written for Linked lists, stacks and queues, each served as written. */
export const questions = [
  // Linked lists.
  written({
    id: "ll-walk-out",
    concept: "ds.linked-lists",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "ll-nodes",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${NODE}

head = Node(3, Node(1, Node(4, Node(1, Node(5)))))
total = 0
node = head
while node.next is not None:
    total += node.value
    node = node.next
print(total, node.value)
`,
    },
    key: { kind: "output", expected: "9 5" },
    wrong: ["14 5", "9 1", "14 None"],
    explanation:
      "The loop runs while there is a next node, so it stops at the last node without adding its value: 3 + 1 + 4 + 1 = 9, and node is left at the last node, which holds 5.",
    hints: ["When does the loop stop: at None, or at the last node?", "Is the last node's value added?"],
  }),
  written({
    id: "ll-push-front",
    concept: "ds.linked-lists",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ll-nodes",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${NODE}

head = None
for v in [1, 2, 3]:
    head = Node(v, head)
print(head.value, head.next.next.value)
`,
    },
    key: { kind: "output", expected: "3 1" },
    wrong: ["1 3", "3 2", "1 2"],
    explanation:
      "Each new node goes in front of the old head, so the list is built backwards: 3, then 2, then 1. The head holds 3, and two steps on is the node holding 1.",
    hints: ["Each new node points at the old head.", "Which value was added last?"],
  }),
  written({
    id: "ll-delete-after",
    concept: "ds.linked-lists",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "ll-cost",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${NODE}

head = Node(1, Node(2, Node(3, Node(4))))
node = head.next
node.next = node.next.next
values = []
node = head
while node:
    values.append(node.value)
    node = node.next
print(values)
`,
    },
    key: { kind: "output", expected: "[1, 2, 4]" },
    wrong: ["[1, 3, 4]", "[1, 2, 3]", "[2, 4]"],
    explanation:
      "node is the second node, holding 2. Its next becomes the node two along, holding 4, so the node holding 3 is skipped: walking from the head gives 1, 2, 4.",
    hints: ["Which node is head.next?", "Which node does node.next.next refer to?"],
  }),
  written({
    id: "ll-steps-index",
    concept: "ds.linked-lists",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ll-cost",
    prompt:
      "In a linked list, the head is at position 0. How many times must `node = node.next` run, starting from the head, to reach the node at position 600?",
    question: { kind: "number" },
    key: { kind: "number", value: 600 },
    wrong: ["1", "599", "601"],
    explanation:
      "Each step moves one position on, from position 0, so position 600 takes 600 steps. A Python list reaches position 600 in one step, by arithmetic.",
    hints: ["Which position are you at after one step?", "There is no way to jump ahead in a linked list."],
    check: "600",
  }),
  written({
    id: "ll-splice-refs",
    concept: "ds.linked-lists",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ll-cost",
    prompt:
      "A linked list has a million nodes, and you hold the node at position 400,000. How many references change when a new node is added just after it?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["600000", "1", "1000000"],
    explanation:
      "The new node's next is set to the node after the one you hold, and the held node's next is set to the new node: two references, however long the list. Nothing moves.",
    hints: ["Which nodes must point somewhere new?", "Does any node after the new one change?"],
    check: "2",
  }),
  written({
    id: "ll-middle",
    concept: "ds.linked-lists",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "ll-pointers",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${NODE}

head = None
for v in [60, 50, 40, 30, 20, 10]:
    head = Node(v, head)
slow = fast = head
while fast is not None and fast.next is not None:
    slow = slow.next
    fast = fast.next.next
print(slow.value)
`,
    },
    key: { kind: "output", expected: "40" },
    wrong: ["30", "60", "50"],
    explanation:
      "The list runs 10, 20, 30, 40, 50, 60. fast moves to positions 2, 4 and then None, three moves, while slow moves to 1, 2 and 3, the node holding 40: the second of the two middle nodes.",
    hints: [
      "The list is built backwards from the for loop's list.",
      "How many times does the loop run before fast is None?",
    ],
  }),
  written({
    id: "ll-reverse-broken",
    concept: "ds.linked-lists",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ll-cost",
    prompt: "This loop is meant to reverse the list. What does the program print?",
    question: {
      kind: "output",
      code: `${NODE}

head = Node(1, Node(2, Node(3)))
prev, node = None, head
while node is not None:
    node.next = prev
    prev = node
    node = node.next
values = []
while prev is not None:
    values.append(prev.value)
    prev = prev.next
print(values)
`,
    },
    key: { kind: "output", expected: "[1]" },
    explanation:
      "The first pass sets the head's next to None before anything saves it. Then node = node.next reads that None, so the loop stops after one pass, and the nodes holding 2 and 3 are lost: the list from prev is just [1].",
    hints: ["What is node.next by the time the last line of the loop reads it?", "Save node.next before changing it."],
  }),
  written({
    id: "ll-tail-append",
    concept: "ds.linked-lists",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ll-cost",
    prompt:
      "A linked list keeps only its head. Appending a value walks from the head to the last node, one `node = node.next` at a time, and links a new node after it; appending to an empty list just makes the head. How many of those steps do 100 appends to an empty list take in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 4851 },
    explanation:
      "The kth append finds k − 1 nodes, and walking from the first to the last of them takes k − 2 steps; the first two appends take none. In all 0 + 0 + 1 + 2 + ⋯ + 98 = 98 × 99 / 2 = 4851. Keeping a reference to the last node makes every append one step.",
    hints: ["How many steps does the 10th append take?", "Add 0 + 1 + ⋯ up to the last append's steps."],
    check: "sum(k - 2 for k in range(2, 101))",
  }),
  written({
    id: "ll-cycle-meet",
    concept: "ds.linked-lists",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ll-pointers",
    prompt:
      "A linked list holds 1, 2, 3, 4, 5, 6, but the node holding 6 points back to the node holding 3. `slow` and `fast` both start at the head; each round, `slow` takes one step and `fast` two. After how many rounds do they first refer to the same node?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Round by round, slow is at 2, 3, 4, 5 and fast at 3, 5, 3, 5, since after 6 the list goes back to 3. In round 4 both are at the node holding 5.",
    hints: ["Write where each is after every round.", "After 6 comes 3 again."],
    check: "(lambda w: next(t for t in range(1, 15) if w[t] == w[2 * t]))([1, 2] + [3, 4, 5, 6] * 10)",
  }),
  written({
    id: "ll-write-remove",
    concept: "ds.linked-lists",
    mode: "reasoning",
    difficulty: 1,
    slot: "ll-cost",
    prompt:
      "Define `remove_all(head, target)` that removes every node holding `target` from the linked list starting at `head`, and returns the head of what is left, which may be `None`. Change the `next` references of the nodes already there; make no new nodes. Then build the list 7, 3, 7, 7, 5, 7, remove every 7, and print the values that are left as a Python list.",
    question: {
      kind: "code",
      fileName: "remove.py",
      starterCode: `class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next


def remove_all(head, target):
    return head
`,
      tests: `def build(values):
    head = None
    for v in reversed(values):
        head = Node(v, head)
    return head


def values_of(head):
    out = []
    while head is not None:
        out.append(head.value)
        head = head.next
    return out


def test_middle_and_ends():
    expect_equal(values_of(remove_all(build([1, 2, 3, 2, 4]), 2)), [1, 3, 4])
    expect_equal(values_of(remove_all(build([2, 2, 1]), 2)), [1])
    expect_equal(values_of(remove_all(build([1, 2, 2]), 2)), [1])


def test_everything_or_nothing():
    expect_equal(remove_all(build([5, 5, 5]), 5), None)
    expect_equal(remove_all(None, 5), None)
    expect_equal(values_of(remove_all(build([1, 2, 3]), 9)), [1, 2, 3])


def test_keeps_the_nodes():
    head = build([4, 1, 4, 2])
    kept = [head.next, head.next.next.next]
    after = remove_all(head, 4)
    expect_equal(after is kept[0], True, "the node holding 1 must be the same object")
    expect_equal(after.next is kept[1], True, "the node holding 2 must be the same object")


def test_program():
    expect_equal(output(), "[3, 5]\\n")
`,
    },
    solution: `class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next


def remove_all(first, target):
    while first is not None and first.value == target:
        first = first.next
    current = first
    while current is not None and current.next is not None:
        if current.next.value == target:
            current.next = current.next.next
        else:
            current = current.next
    return first


first = None
for v in reversed([7, 3, 7, 7, 5, 7]):
    first = Node(v, first)
first = remove_all(first, 7)
left = []
while first is not None:
    left.append(first.value)
    first = first.next
print(left)
`,
    hints: [
      "First move the head past any nodes holding target.",
      "Then walk, looking one node ahead: skip the next node if it holds target, otherwise move on.",
      "After skipping a node, do not move on yet: the new next might hold target too.",
    ],
  }),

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
    wrong: ["stack", "set", "dictionary"],
    explanation:
      "The job sent first is printed first: first in, first out, which is a queue. A stack would print the newest job first, and a set keeps no order at all.",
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

  written({
    id: "ll-prove",
    concept: "ds.stacks-queues",
    mode: "reasoning",
    difficulty: 1,
    slot: "ll-prove",
    ...proof(
      "A queue is made of two stacks, as in the lesson: joining pushes onto the inbox; leaving pops from the outbox, first pouring the whole inbox into the outbox, one pop and one push per item, when the outbox is empty. Prove that, starting from two empty stacks, any sequence of $m$ joins and leaves, where no leave finds the queue empty, makes at most $4m$ pushes and pops in all.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Counts the pushes and pops by item rather than by operation: follows a single item through its life and bounds what it can cost, instead of bounding each leave, which can cost as much as the queue's length.",
            concepts: ["ds.amortised"],
          },
          {
            criterion: "justified",
            guide:
              "Says why each item is pushed onto the inbox once, popped from it at most once, pushed onto the outbox at most once and popped from it at most once: items only ever move from the inbox to the outbox, never back, and the inbox is poured only when the outbox is empty.",
            concepts: ["ds.stacks-queues"],
          },
          {
            criterion: "conclusion",
            guide:
              "Notes that there are at most m items, since each joined in one of the m operations, so the total is at most 4 per item, 4m in all.",
            concepts: ["ds.amortised"],
          },
        ],
        solution: [
          "Count the pushes and pops by the item they move.",
          "An item is pushed onto the inbox once, when it joins.",
          "Items move only from the inbox to the outbox, never back, so an item is popped from the inbox and pushed onto the outbox at most once each, when it is poured.",
          "It is popped from the outbox at most once, when it leaves.",
          "So each item causes at most 4 pushes and pops, and every push and pop moves some item.",
          "Each item joined in one of the $m$ operations, so there are at most $m$ items, and at most $4m$ pushes and pops in all. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Every push or pop moves one item, so count them per item.",
              "An item is pushed on the inbox when it joins: 1.",
              "Pouring only goes inbox to outbox, so it is popped off the inbox and pushed on the outbox at most once: 2 more.",
              "It is popped off the outbox at most once, when it leaves: 1 more.",
              "So at most 4 per item, and there are at most m items since each came from a join, so at most 4m.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, with why an item moves once left unsaid",
            answer: [
              "Each item is pushed and popped at most twice: once on each stack.",
              "That is at most 4 operations per item.",
              "At most m items join, so at most 4m pushes and pops.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "bounds each operation",
            answer: [
              "A join costs 1 push.",
              "A leave costs at most 1 pop, plus a pour, and the pour is small on average.",
              "So each operation costs about 4, and m operations cost at most 4m.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "the worst leave times m",
            answer: [
              "A single leave can pour the whole inbox, up to m items, costing 2m + 1.",
              "There are m operations, so the total is at most m(2m + 1).",
              "So the total is at most 4m.",
            ].join("\n"),
            scores: { strategy: 0, justified: 1, conclusion: 0 },
            failsAt: 3,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "One leave can be expensive, so do not bound the operations one by one.",
          "Follow one item: how many times can it be pushed or popped in its life?",
        ],
      },
    ),
  }),
];
