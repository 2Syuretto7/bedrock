import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { ListSlicer } from "@/components/viz/lazy";

/** Lists, dictionaries and strings, lesson 1: lists, indexed, sliced, built and summed. */
export default function Body() {
  return (
    <>
      <p>
        A class of thirty has thirty marks. Thirty names, <Code>mark1</Code> to <Code>mark30</Code>, would work until
        the class grows, and no loop could walk through them. A list keeps all thirty in one value, in order, and a loop
        can visit every one.
      </p>

      <h2 className="text-h4">A list of values</h2>
      <Definition term="List">
        <p>
          A list is values in order, written between square brackets and separated by commas: <Code>[72, 85, 64]</Code>.
          It can hold any values, text and numbers alike, and the same value more than once. <Code>[]</Code> is the
          empty list, and <Code>len</Code> gives the number of items in a list.
        </p>
      </Definition>
      <Example name="Marks">
        <CodeBlock>{`marks = [72, 85, 64, 90, 58]
print(marks[0], marks[-1])
print(marks[1:3])
print(len(marks))`}</CodeBlock>
        <p>
          This prints <Code>72 58</Code>, then <Code>[85, 64]</Code>, then 5. The first item is at index 0 and the last
          at index −1, and a slice of a list is a new list.
        </p>
      </Example>
      <Principle name="Indexed and sliced as a string is">
        <p>
          A list is indexed and sliced by the rules you learnt for strings. Indexes count from 0 at the front and from
          −1 at the back. A slice <Code>xs[start:stop:step]</Code> starts at <Code>start</Code>, stops just before{" "}
          <Code>stop</Code>, and leaves out either end to run to that end of the list.
        </p>
      </Principle>
      <Slot id="ls-index" />
      <Interactive name="Slice a list">
        <p className="text-body text-ink-secondary">
          Choose a list, then a start, a stop and a step. The items the slice takes are filled and numbered in the order
          it takes them, and the readout shows the new list it makes. Try a step of −1 with both ends left out.
        </p>
        <ListSlicer />
      </Interactive>
      <Gap>
        <p>
          An index must be one the list has. <Code>marks[5]</Code>, in a list of five, stops the program with{" "}
          <Code>IndexError: list index out of range</Code>, because the last index is 4. A slice never fails:{" "}
          <Code>marks[3:100]</Code> simply takes what there is, <Code>[90, 58]</Code>.
        </p>
      </Gap>
      <Slot id="ls-slice" />
      <Principle name="Joining, repeating and testing">
        <p>
          <Code>+</Code> joins two lists into a new one and <Code>*</Code> repeats a list, as they do for strings.{" "}
          <Code>x in xs</Code> is True when <Code>x</Code> is one of the items of <Code>xs</Code>, and two lists are
          equal when they hold equal items in the same order.
        </p>
      </Principle>
      <Slot id="ls-ops" />
      <Check>
        <p>
          With <Code>marks</Code> as in the example, which index of <Code>marks</Code> holds 90, counting from the back?
          And what is <Code>marks[::-1]</Code>?
        </p>
        <Answer>
          <p>
            −2, since 58 is at −1 and 90 just before it. A step of −1 with both ends left out walks the whole list from
            the back, so <Code>marks[::-1]</Code> is <Code>[58, 90, 64, 85, 72]</Code>, a reversed copy.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Building and summing</h2>
      <Principle name="A loop over a list">
        <p>
          <Code>for mark in marks:</Code> runs the body once for each item of the list, in order, with <Code>mark</Code>{" "}
          taking each item in turn, as <Code>for ch in text:</Code> takes each character of a string.
        </p>
      </Principle>
      <Definition term="append">
        <p>
          <Code>xs.append(v)</Code> adds <Code>v</Code> to the end of the list <Code>xs</Code>, so the list grows by one
          item. Starting from an empty list and appending in a loop builds a list a value at a time.
        </p>
      </Definition>
      <Example name="Squares, built one at a time">
        <CodeBlock>{`squares = []
for n in range(1, 6):
    squares.append(n * n)
print(squares)`}</CodeBlock>
        <p>
          The list starts empty, and each pass of the loop adds one square to its end, so this prints{" "}
          <Code>[1, 4, 9, 16, 25]</Code>. With an if inside the loop, only the values that pass its test are appended.
        </p>
      </Example>
      <Slot id="lb-build" />
      <Gap>
        <p>
          <Code>append</Code> changes the list itself and hands back None. So write <Code>squares.append(v)</Code> on a
          line of its own: <Code>squares = squares.append(v)</Code> would replace the list with None.
        </p>
      </Gap>
      <Principle name="Built-ins for lists">
        <p>
          <Code>sum</Code>, <Code>min</Code> and <Code>max</Code> give the total, the smallest and the largest of a list
          of numbers, and <Code>len</Code> its length, so the mean is <Code>sum(xs) / len(xs)</Code>.{" "}
          <Code>sorted(xs)</Code> gives a new list of the same items from smallest to largest, and leaves{" "}
          <Code>xs</Code> as it was.
        </p>
      </Principle>
      <Slot id="lb-builtins" />
      <TryIt id="ls-try-marks">
        <p>Run it. Then add a mark of 77 to the list, and print the marks from lowest to highest as well.</p>
      </TryIt>
      <Check>
        <p>
          After <Code>total = 0</Code> and <Code>for x in [4, 1, 6]: total = total * 2 + x</Code>, what is{" "}
          <Code>total</Code>?
        </p>
        <Answer>
          <p>
            24. The passes give <Code>0 * 2 + 4 = 4</Code>, then <Code>4 * 2 + 1 = 9</Code>, then{" "}
            <Code>9 * 2 + 6 = 24</Code>. The loop takes the items in order, and the order matters here.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="ls-write" />

      <Next>
        <p>
          <strong className="font-medium">Changing a list.</strong> Next in Python: unlike a string, a list can be
          changed where it stands, item by item, and two names can share one list.
        </p>
        <p>
          <strong className="font-medium">Powers and their laws.</strong> Next in maths, repeated multiplication written
          as a power, and the laws that make powers easy to combine.
        </p>
        <p>
          <strong className="font-medium">Arrays and tensors.</strong> A list of numbers is a first vector. NumPy arrays
          and PyTorch tensors are lists of numbers made fast, indexed and sliced by the same rules, and every model you
          train reads its data from them.
        </p>
      </Next>
    </>
  );
}
