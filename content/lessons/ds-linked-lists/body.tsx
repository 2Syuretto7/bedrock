import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Table,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { LinkedListSteps } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 6: linked lists, and stacks and queues. */
export default function Body() {
  return (
    <>
      <p>
        A Python list keeps references to its items side by side in one block of memory. Position <Code>i</Code> is
        found by arithmetic, in one step, but putting an item at the front means moving every item behind it along one
        place. A linked list makes the opposite trade, and from it, or from a list, come the two simplest ways to keep
        items waiting their turn.
      </p>

      <h2 className="text-h4">Linked lists</h2>
      <Definition term="Linked list">
        <p>
          A linked list keeps each item in a <em>node</em>, an object holding the item and a reference to the next node.
          The list itself is a reference to the first node, its <em>head</em>, and the last node&rsquo;s next is{" "}
          <Code>None</Code>. An empty list is a head of <Code>None</Code>.
        </p>
      </Definition>
      <CodeBlock>{`class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next


head = Node(3, Node(1, Node(4)))`}</CodeBlock>
      <p>
        That line reads from the inside out: the node holding 4 is made first, then the node holding 1 pointing at it,
        then the head. To visit every item, follow the references from the head until there are none:
      </p>
      <CodeBlock>{`node = head
while node is not None:
    print(node.value)
    node = node.next`}</CodeBlock>
      <Slot id="ll-nodes" />

      <Principle name="What each operation costs">
        <p>
          Holding a node, adding a node after it or removing the one after it changes one or two references, whatever
          the length of the list: <Code>node.next = Node(v, node.next)</Code> adds and{" "}
          <Code>node.next = node.next.next</Code> removes. Adding at the front is the same, with the head in place of{" "}
          <Code>node.next</Code>. But there is no arithmetic to find position <Code>i</Code>: the only way there is to
          walk <Code>i</Code> steps from the head.
        </p>
      </Principle>
      <Table
        label="Python's list against a linked list"
        columns={["Operation", "Python list", "Linked list"]}
        rows={[
          ["Read position i", "O(1)", "O(i)"],
          ["Add or remove at the front", "O(n)", "O(1)"],
          ["Add at the end", "O(1) amortised", "O(n), or O(1) keeping a tail"],
          ["Add or remove after a node held", "O(n)", "O(1)"],
          ["Find a value", "O(n)", "O(n)"],
        ]}
      />
      <TryIt id="ll-try-front">
        <p>
          Run it. Each line adds the same numbers at the front of a list and of a <Code>collections.deque</Code>. As{" "}
          <Tex>{"n"}</Tex> doubles, the list&rsquo;s time roughly quadruples, since every insertion moves all the items
          before it; the deque&rsquo;s merely doubles.
        </p>
      </TryIt>
      <Interactive name="Turning a linked list round">
        <p className="text-body text-ink-secondary">
          Step through reversing a linked list in place, with three names and one loop, or inserting a value where it
          belongs in order. Watch which arrows change: one or two at each step, and no node ever moves.
        </p>
        <LinkedListSteps />
      </Interactive>
      <Gap>
        <p>
          Save the rest of the list before changing a <Code>next</Code>. Once it is overwritten, nothing else may refer
          to the nodes that followed, and they are lost: that is why reversing keeps <Code>after</Code>. And in Python a
          linked list rarely beats the built-in list. Each node is an object of its own, scattered through memory, where
          a list&rsquo;s references sit side by side and the processor reads them fastest. Linked lists earn their place
          where items are spliced in and out of the middle in place, and their nodes and references are the start of the
          trees and graphs to come.
        </p>
      </Gap>
      <Check>
        <p>Why does binary search not speed up a search through a sorted linked list?</p>
        <Answer>
          <p>
            Binary search saves time only because it can jump to the middle in one step. In a linked list, reaching the
            middle means walking half the list, so the probes together walk about <Tex>{"n"}</Tex> steps, no better than
            checking every node in turn.
          </p>
        </Answer>
      </Check>
      <Slot id="ll-cost" />

      <Example name="Two pointers">
        <p>
          Many linked-list problems fall to two references walking at different speeds. To find the middle node, move{" "}
          <Code>slow</Code> one step and <Code>fast</Code> two until <Code>fast</Code> runs out: <Code>slow</Code> has
          gone half as far. To tell whether a list loops back on itself, walk them the same way from the head. If it
          ends, <Code>fast</Code> reaches <Code>None</Code>. If it loops, both end up going round the loop, and each
          step <Code>fast</Code> gains one place on <Code>slow</Code>, so it must land on it: Floyd&rsquo;s method,
          which needs no memory beyond the two names.
        </p>
      </Example>
      <Slot id="ll-pointers" />

      <h2 className="text-h4">Stacks and queues</h2>
      <p>
        Much of computing is items waiting their turn: keystrokes to undo, requests to answer, jobs to run, paths to
        explore. What matters is which item comes out next.
      </p>
      <Definition term="Stack">
        <p>
          A stack hands items back last in, first out: <em>push</em> puts an item on top and <em>pop</em> takes the top
          one off, like a pile of plates. A Python list is a stack: <Code>append</Code> pushes and <Code>pop()</Code>{" "}
          pops, each in about one step, since both work at the end of the list. Undo, the browser&rsquo;s back button
          and the call stack all work this way.
        </p>
      </Definition>
      <Example name="Matching brackets">
        <p>
          In <Code>{"([]{})"}</Code> every bracket closes the most recent one still open, which is exactly what a stack
          remembers. Push each opening bracket; at a closing bracket, pop, and check that the two match.
        </p>
        <CodeBlock>{`def balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for c in text:
        if c in "([{":
            stack.append(c)
        elif c in pairs:
            if not stack or stack.pop() != pairs[c]:
                return False
    return not stack`}</CodeBlock>
        <p>
          The last line matters: <Code>{'"(("'}</Code> never meets a wrong bracket, but leaves two open.
        </p>
      </Example>
      <Principle name="A stack on a linked list">
        <p>
          The head of a linked list is a stack&rsquo;s top. Pushing is <Code>head = Node(v, head)</Code> and popping is{" "}
          <Code>head = head.next</Code>, after reading <Code>head.value</Code>. Each takes one step every time, where a
          list&rsquo;s <Code>append</Code> takes one step only on average, now and then copying everything to grow.
        </p>
      </Principle>
      <Slot id="sq-stack" />

      <Definition term="Queue">
        <p>
          A queue hands items back first in, first out: items join at the back and leave from the front, like people
          waiting in line. A list is a poor queue, since <Code>pop(0)</Code> moves every item behind the front one
          place. <Code>collections.deque</Code>, a double-ended queue, adds and removes at either end in about one step:{" "}
          <Code>append</Code> to join, <Code>popleft</Code> to leave. Inside, it is a linked list whose nodes each hold
          a block of 64 items.
        </p>
      </Definition>
      <CodeBlock>{`from collections import deque

line = deque(["Asha", "Ben"])
line.append("Cara")      # Cara joins at the back
first = line.popleft()   # Asha leaves from the front
print(first, list(line)) # Asha ['Ben', 'Cara']`}</CodeBlock>
      <Principle name="A queue from two stacks">
        <p>
          Two stacks make a queue. Items join by being pushed onto an <em>inbox</em>. To leave, pop from an{" "}
          <em>outbox</em>; only when the outbox is empty, pour the whole inbox into it first, which reverses the inbox,
          so the oldest item comes out on top. One leave may move every waiting item, but no item is ever moved twice,
          so the cost averaged over any sequence of operations is a few steps each: O(1) amortised, as for a list that
          doubles.
        </p>
      </Principle>
      <Check>
        <p>Why must the calls of a running program be kept on a stack, not in a queue?</p>
        <Answer>
          <p>
            A function cannot finish until every call it made has returned, so the call made most recently must be the
            first to finish. That is last in, first out. In a queue the first call, the one that started everything,
            would have to finish first.
          </p>
        </Answer>
      </Check>
      <Slot id="sq-queue" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ll-prove" />

      <Next>
        <NextLesson id="ds-hash-tables">
          Finding a value in a list or a linked list means looking at every item. A Python dictionary finds a key in
          about one step however many it holds, by working out where the key must be from the key itself.
        </NextLesson>
        <p>
          <strong className="font-medium">Trees.</strong> Give each node two references instead of one and the list
          becomes a binary tree, whose depth, not its length, sets the cost of finding things in it.
        </p>
        <p>
          <strong className="font-medium">Searching a graph.</strong> Breadth-first search explores a graph with a queue
          and depth-first search with a stack, and each visits every vertex once.
        </p>
      </Next>
    </>
  );
}
