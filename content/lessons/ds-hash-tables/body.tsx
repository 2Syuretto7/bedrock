import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { HashBuckets } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 7: hash tables, and the patterns they make possible. */
export default function Body() {
  return (
    <>
      <p>
        Finding a value in a list or a linked list means looking at its items one by one. A Python set or dictionary
        answers <Code>x in s</Code> in about one step however many items it holds, because the value itself says where
        to look. Here is how, and what that one step makes possible.
      </p>

      <h2 className="text-h4">Hash tables</h2>
      <Definition term="Hash table">
        <p>
          A hash table is a list of <Tex>{"m"}</Tex> <em>buckets</em>. A hash function turns a key into a whole number,
          and the key goes in bucket <Code>hash(key) % m</Code>. To look a key up, hash it and search that one bucket.
          In Python, <Code>hash(k)</Code> is <Code>k</Code> itself for small whole numbers, and a string&rsquo;s hash
          mixes all its characters.
        </p>
      </Definition>
      <Definition term="Collision">
        <p>
          Two keys collide when they land in the same bucket. With <em>chaining</em>, each bucket holds a list of its
          keys, and a look-up checks each key in its bucket&rsquo;s chain. With <em>open addressing</em>, which
          Python&rsquo;s own dictionary uses, every bucket holds at most one key, and a key that finds its bucket taken
          tries others in a fixed order until it finds a free one.
        </p>
      </Definition>
      <CodeBlock>{`class HashSet:
    def __init__(self):
        self.buckets = [[] for _ in range(8)]

    def add(self, key):
        chain = self.buckets[hash(key) % len(self.buckets)]
        if key not in chain:
            chain.append(key)

    def __contains__(self, key):
        return key in self.buckets[hash(key) % len(self.buckets)]`}</CodeBlock>
      <Slot id="ht-buckets" />

      <Principle name="The load factor">
        <p>
          A table of <Tex>{"m"}</Tex> buckets holding <Tex>{"n"}</Tex> keys has load factor <Tex>{"\\alpha = n/m"}</Tex>
          , the length of the average chain. If the hash spreads keys evenly, a look-up checks about{" "}
          <Tex>{"1 + \\alpha"}</Tex> keys. So the table keeps <Tex>{"\\alpha"}</Tex> small: when the keys come to
          outnumber the buckets, it makes twice as many buckets and puts every key in again. A doubling costs as many
          steps as there are keys, but doublings come further and further apart, so insertion costs O(1) amortised, as
          appending to a list that doubles does. Look-ups take O(1) on average; only when the keys pile into one bucket
          do they take O(n).
        </p>
      </Principle>
      <Interactive name="Keys falling into buckets">
        <p className="text-body text-ink-secondary">
          Put twelve keys into the buckets one at a time. Then try the multiples of 8 in 8 buckets, and see what 7
          buckets, or doubling, does to the longest chain.
        </p>
        <HashBuckets />
      </Interactive>
      <Principle name="Collisions come early">
        <p>
          Collisions cannot be avoided by having plenty of buckets. If keys land in <Tex>{"m"}</Tex> buckets at random,
          the chance that the first <Tex>{"k"}</Tex> all land in different buckets is{" "}
          <Tex>{"1 \\cdot (1 - \\frac{1}{m})(1 - \\frac{2}{m}) \\cdots (1 - \\frac{k-1}{m})"}</Tex>, which falls below a
          half at about <Tex>{"1.18\\sqrt{m}"}</Tex> keys: 23 people for 365 birthdays, and about 1,200 keys for a
          million buckets. A hash table must handle collisions, not hope to escape them.
        </p>
      </Principle>
      <TryIt id="ht-try-birthday">
        <p>
          Run it. Each line throws keys into buckets at random until two share one, two thousand times over. A hundred
          times as many buckets puts off the first collision only about ten times as long.
        </p>
      </TryIt>
      <Gap>
        <p>
          <Code>hash(key) % m</Code> spreads keys well only when the keys have no pattern in common with{" "}
          <Tex>{"m"}</Tex>: multiples of 8 in 8 buckets all land in bucket 0. A prime number of buckets helps, and
          Python&rsquo;s dictionary mixes in the hash&rsquo;s higher bits as it probes. And equal keys must have equal
          hashes, or a key would be looked for in the wrong bucket: a class that defines <Code>__eq__</Code> must define{" "}
          <Code>__hash__</Code> to agree with it, which is why Python makes such a class unhashable until it does.
        </p>
      </Gap>
      <Check>
        <p>When a hash table grows, why does it double its buckets rather than add a hundred more each time?</p>
        <Answer>
          <p>
            Each growth puts every key in again. Adding a fixed number of buckets means growing every hundred or so
            insertions, each time copying all the keys so far, which adds up to about <Tex>{"n^2/200"}</Tex> steps for{" "}
            <Tex>{"n"}</Tex> keys. Doubling grows less and less often, and the copies add up to under <Tex>{"2n"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="ht-load" />

      <h2 className="text-h4">Hashing patterns</h2>
      <Principle name="Remember what you have seen">
        <p>
          Many slow programs ask, for each item, whether some earlier item had a property, and answer by looking back
          through every earlier item: <Tex>{"n^2/2"}</Tex> comparisons. Keeping the earlier items, or what matters about
          them, in a set or a dictionary answers each question in one step, and the whole pass takes O(n). The art is in
          choosing what to keep as the key.
        </p>
      </Principle>
      <Example name="Two values that sum to a target">
        <p>
          To find two items that add up to <Code>target</Code>, the item each one needs is <Code>target - x</Code>. Look
          for it among the items already passed:
        </p>
        <CodeBlock>{`def pair_sum(xs, target):
    seen = set()
    for x in xs:
        if target - x in seen:
            return (target - x, x)
        seen.add(x)
    return None`}</CodeBlock>
        <p>
          One pass, where checking every pair takes <Tex>{"n(n-1)/2"}</Tex> sums and sorting first takes{" "}
          <Tex>{"n \\log_2 n"}</Tex>.
        </p>
      </Example>
      <Slot id="hpat-pairs" />

      <Example name="Counting and grouping">
        <p>
          <Code>collections.Counter(xs)</Code> counts how often each value occurs, in one pass. Grouping is counting
          with lists: words that are anagrams of each other have the same letters in sorted order, so that makes the
          key.
        </p>
        <CodeBlock>{`groups = {}
for word in ["listen", "silent", "enlist", "google"]:
    key = "".join(sorted(word))
    groups.setdefault(key, []).append(word)
# {'eilnst': ['listen', 'silent', 'enlist'], 'eggloo': ['google']}`}</CodeBlock>
      </Example>
      <Example name="Running sums seen before">
        <p>
          How many slices <Code>xs[i:j]</Code> add up to <Code>k</Code>? A slice&rsquo;s sum is the running sum up to{" "}
          <Code>j</Code> take away the running sum up to <Code>i</Code>. So keep a count of every running sum met so
          far, starting with one 0 for the empty start, and at each new running sum <Code>s</Code>, add the number of
          times <Code>s - k</Code> has been met: one pass, where trying every slice takes <Tex>{"n^2/2"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          In <Code>pair_sum</Code>, the check comes before <Code>seen.add(x)</Code>, so an item never pairs with itself:
          a lone 5 does not make 10. A set has no order to rely on, though a dictionary keeps its keys in the order they
          were first put in. And a hash table trades memory for time: a set of a million numbers takes several times the
          memory of a list of them.
        </p>
      </Gap>
      <Check>
        <p>
          A list holds the numbers 1 to 1,000,000 with one of them missing and one repeated. Which hashing pattern finds
          the repeated one in one pass?
        </p>
        <Answer>
          <p>
            Remember what you have seen: add each number to a set, and the first number already in the set is the
            repeat. Counting with a dictionary works too, at more memory.
          </p>
        </Answer>
      </Check>
      <Slot id="hpat-count" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="ht-prove" />

      <Next>
        <NextLesson id="ds-heaps">
          A hash table finds any key at once but keeps no order: its smallest key is as hard to find as in an unsorted
          list. A heap keeps just enough order to hand back the smallest at once, while new items keep arriving.
        </NextLesson>
        <p>
          <strong className="font-medium">Dynamic programming.</strong> Remembering the answers to calls already made,
          in a dictionary keyed by their arguments, turns many exponential recursions into fast ones.
        </p>
        <p>
          <strong className="font-medium">Graphs.</strong> A graph is most often kept as a dictionary from each vertex
          to the list of its neighbours, and searches remember the vertices they have visited in a set.
        </p>
      </Next>
    </>
  );
}
