import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { NameSharing } from "@/components/viz/lazy";

/** Lists, dictionaries and strings, lesson 2: changing a list in place, and names that share a list. */
export default function Body() {
  return (
    <>
      <p>
        A string never changes: <Code>word.upper()</Code> hands back a new string and leaves <Code>word</Code> as it
        was. A list is different. You can change an item, add one in the middle or take one away, and the list itself
        changes, wherever it is used. That is what makes lists useful, and it is also the source of a famous surprise.
      </p>

      <h2 className="text-h4">Changing a list</h2>
      <Definition term="Item assignment">
        <p>
          <Code>xs[i] = v</Code> replaces the item at index <Code>i</Code> with <Code>v</Code>. The list keeps its
          length and every other item. The same line on a string stops with a TypeError, because a string cannot be
          changed.
        </p>
      </Definition>
      <Example name="A score put right">
        <CodeBlock>{`scores = [12, 7, 19]
scores[1] = 17
print(scores)`}</CodeBlock>
        <p>
          This prints <Code>[12, 17, 19]</Code>. The list is the same list as before, with one item replaced.
        </p>
      </Example>
      <Slot id="mu-assign" />
      <Principle name="Methods that change a list">
        <p>
          <Code>xs.insert(i, v)</Code> puts <Code>v</Code> in at index <Code>i</Code>, moving the later items along.{" "}
          <Code>xs.pop()</Code> takes the last item off and hands it back, and <Code>xs.pop(i)</Code> does the same for
          the item at index <Code>i</Code>. <Code>xs.remove(v)</Code> takes out the first item equal to <Code>v</Code>,
          and stops with a ValueError if there is none. <Code>xs.sort()</Code> puts the items in order and{" "}
          <Code>xs.reverse()</Code> turns them round, both in the list itself.
        </p>
      </Principle>
      <Example name="A to-do list">
        <CodeBlock>{`todo = ["shop", "cook", "eat"]
todo.insert(1, "wash")
done = todo.pop(0)
todo.remove("eat")
print(done, todo)`}</CodeBlock>
        <p>
          After the insert, the list is{" "}
          <Code>[&apos;shop&apos;, &apos;wash&apos;, &apos;cook&apos;, &apos;eat&apos;]</Code>. The pop takes{" "}
          <Code>&apos;shop&apos;</Code> off the front and hands it to <Code>done</Code>, and the remove takes out{" "}
          <Code>&apos;eat&apos;</Code>, so this prints <Code>shop [&apos;wash&apos;, &apos;cook&apos;]</Code>.
        </p>
      </Example>
      <Slot id="mu-methods" />
      <Gap>
        <p>
          Apart from <Code>pop</Code>, these methods change the list and hand back None. So <Code>xs = xs.sort()</Code>{" "}
          sorts the list and then throws it away, leaving <Code>xs</Code> as None. Write <Code>xs.sort()</Code> on its
          own line to sort in place, or <Code>ys = sorted(xs)</Code> for a sorted copy.
        </p>
      </Gap>
      <Slot id="mu-none" />
      <Check>
        <p>
          After <Code>xs = [1, 2, 3, 4]</Code>, what are <Code>xs.pop(1)</Code> and then <Code>xs.pop(1)</Code> again,
          and what is left in <Code>xs</Code>?
        </p>
        <Answer>
          <p>
            2, then 3. The first pop takes the item at index 1, which is 2, and the items after it move along, so 3 is
            now at index 1 and the second pop takes it. <Code>xs</Code> is left as <Code>[1, 4]</Code>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Two names, one list</h2>
      <Principle name="A name points at a list">
        <p>
          An assignment gives a name to a value; it never copies the value. So after <Code>b = a</Code>, the names{" "}
          <Code>a</Code> and <Code>b</Code> stand for one and the same list. Change that list through either name and
          the other name shows the change, since there is only one list to change.
        </p>
      </Principle>
      <Interactive name="Follow the names">
        <p className="text-body text-ink-secondary">
          Choose a program and run it a line at a time. The names are on one side and the lists on the other, so you can
          see when two names stand for one list, and what a change through one of them does.
        </p>
        <NameSharing />
      </Interactive>
      <Slot id="al-alias" />
      <Definition term="Copy">
        <p>
          <Code>a.copy()</Code>, <Code>a[:]</Code> and <Code>list(a)</Code> each make a new list holding the same items
          as <Code>a</Code>. After <Code>b = a.copy()</Code>, a change to <Code>b</Code> leaves <Code>a</Code> alone.
          And <Code>b = b + [4]</Code> is not a change to a list at all: <Code>+</Code> makes a new list, and the
          assignment points <Code>b</Code> at it.
        </p>
      </Definition>
      <Slot id="al-copy" />
      <Principle name="A list passed to a function">
        <p>
          A call gives each parameter the value of its argument, and for a list that is the list itself. So a function
          that changes its parameter&rsquo;s list changes the caller&rsquo;s list. A function meant to leave its
          argument alone should build a new list and return it.
        </p>
      </Principle>
      <Example name="Change it, or return a new one">
        <CodeBlock>{`def add_bonus(scores):
    scores.append(5)

def with_bonus(scores):
    return scores + [5]

mine = [10, 12]
add_bonus(mine)
theirs = with_bonus([10, 12])
print(mine, theirs)`}</CodeBlock>
        <p>
          This prints <Code>[10, 12, 5] [10, 12, 5]</Code>: the two lists end alike, but they got there in different
          ways. <Code>add_bonus</Code> changed the list <Code>mine</Code> stands for. <Code>with_bonus</Code> left its
          argument alone and returned a new list.
        </p>
      </Example>
      <Slot id="al-call" />
      <TryIt id="mu-try-queue">
        <p>
          Run it. Then add a line <Code>waiting = queue</Code> before the pop, and print <Code>waiting</Code> at the
          end. Is Asha in it?
        </p>
      </TryIt>
      <Check>
        <p>
          After <Code>a = [1, 2]</Code>, <Code>b = a</Code> and <Code>a = [7]</Code>, what is <Code>b</Code>?
        </p>
        <Answer>
          <p>
            <Code>[1, 2]</Code>. The last line makes a new list and points <Code>a</Code> at it. It changes no list, so{" "}
            <Code>b</Code> still stands for the first one.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Write it</h2>
      <Slot id="mu-write" />

      <Next>
        <p>
          <strong className="font-medium">Words and comprehensions.</strong> Next in Python, text cut into a list of
          words and joined back, and new lists built from old ones in a single line.
        </p>
        <p>
          <strong className="font-medium">Roots and fractional powers.</strong> Next in maths, square roots, surds and
          what an index such as <Code>1/2</Code> must mean.
        </p>
        <p>
          <strong className="font-medium">Views of a tensor.</strong> In PyTorch, slicing a tensor gives a view that
          shares its numbers, so changing the view changes the tensor, exactly as two names share one list here. Many
          training bugs come from a change made through a name no one expected to share.
        </p>
      </Next>
    </>
  );
}
