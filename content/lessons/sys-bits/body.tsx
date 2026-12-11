import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Principle,
  Proof,
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { BitLab } from "@/components/viz/lazy";

/** Computer systems, lesson 1: bitwise operations and the shifts, then masks, flags and fields. */
export default function Body() {
  return (
    <>
      <p>
        In Python an integer can be as large as you like: <Code>2 ** 100</Code> prints in full. The machine underneath
        does not work that way. Its registers and its memory hold integers as rows of 8, 16, 32 or 64 bits, and much of
        a computer&rsquo;s speed comes from doing one thing to every bit of a row at once. This module goes down to that
        level: bits, bytes, memory, the C language that works with them directly, and the processes Linux runs. It
        starts with the operations that treat an integer as what the hardware sees, a row of bits.
      </p>

      <h2 className="text-h4">Working on the bits</h2>
      <Definition term="Bitwise operators">
        <p>
          <Code>a & b</Code>, <Code>a | b</Code> and <Code>a ^ b</Code> combine two integers place by place, each pair
          of bits on its own, with no carries. <Code>&</Code> (and) gives 1 where both bits are 1, <Code>|</Code> (or)
          where either is, and <Code>^</Code> (exclusive or) where exactly one is. They are the connectives of the logic
          lessons, applied to every place of a binary number at once, with 1 for true and 0 for false.
        </p>
      </Definition>
      <Example name="Place by place">
        <p>
          With 12, which is <Code>1100</Code>, and 10, which is <Code>1010</Code>, line the bits up and take each column
          on its own:
        </p>
        <Table
          label="12 and 10 combined bit by bit"
          columns={["Expression", "Bits", "Value"]}
          rows={[
            [<Code key="a">a</Code>, <Code key="ab">1100</Code>, "12"],
            [<Code key="b">b</Code>, <Code key="bb">1010</Code>, "10"],
            [<Code key="and">a & b</Code>, <Code key="andb">1000</Code>, "8"],
            [<Code key="or">a | b</Code>, <Code key="orb">1110</Code>, "14"],
            [<Code key="xor">a ^ b</Code>, <Code key="xorb">0110</Code>, "6"],
          ]}
        />
        <p>
          No column affects another, which is why the hardware can do all 64 of them in the time one takes. Adding is
          different: a carry from one column changes the next.
        </p>
      </Example>
      <Principle name="Not">
        <p>
          <Code>~a</Code> flips every bit of <Code>a</Code>. In a fixed width that is plain: in 8 bits,{" "}
          <Code>~0000 0101</Code> is <Code>1111 1010</Code>. Python&rsquo;s integers have no fixed width, and Python
          behaves as if a number&rsquo;s sign bit were copied endlessly to the left, so flipping gives a negative
          number: <Code>~x</Code> is always <Code>-x - 1</Code>, and <Code>~5</Code> is <Tex>{"-6"}</Tex>. The next
          lesson shows why; for now, use <Code>~</Code> inside an <Code>&</Code>, where it does exactly what you expect.
        </p>
      </Principle>
      <Check>
        <p>
          Exclusive or has a neat property: <Code>a ^ b ^ b</Code> is <Code>a</Code> again, whatever <Code>b</Code> is.
          Why, looking at a single place?
        </p>
        <Answer>
          <p>
            At one place, <Code>^ b</Code> flips the bit of <Code>a</Code> when that bit of <Code>b</Code> is 1, and
            leaves it alone when it is 0. Doing it twice flips twice or not at all, which leaves the bit as it was.
          </p>
        </Answer>
      </Check>
      <Gap>
        <p>
          <Code>and</Code> and <Code>or</Code> are not <Code>&</Code> and <Code>|</Code>. The words work on whole values
          and hand back one of them: <Code>6 and 3</Code> is 3, the last value looked at. The symbols work on bits:{" "}
          <Code>6 & 3</Code> is 2. So <Code>if x & 4:</Code> asks whether bit 2 of <Code>x</Code> is 1, while{" "}
          <Code>if x and 4:</Code> is true whenever <Code>x</Code> is not 0, whatever its bits.
        </p>
      </Gap>
      <Slot id="bt-ops" />

      <h2 className="text-h4">Shifts</h2>
      <Definition term="Shifts">
        <p>
          <Code>{"a << k"}</Code> moves every bit <Tex>{"k"}</Tex> places to the left, with zeros coming in on the
          right. Each place is worth twice the one to its right, so this multiplies by <Tex>{"2^k"}</Tex>, as moving
          digits one place left multiplies by ten in decimal. <Code>{"a >> k"}</Code> moves them right, and the bits
          that fall off the end are lost, so it is <Code>{"a // 2 ** k"}</Code>: division by <Tex>{"2^k"}</Tex>, rounded
          down. That holds for negative numbers too: <Code>{"-7 >> 1"}</Code> is <Tex>{"-4"}</Tex>.
        </p>
      </Definition>
      <Example name="Counting the bits a number needs">
        <CodeBlock>{`x = 1000
steps = 0
while x:
    x >>= 1
    steps += 1
print(steps, (1000).bit_length())   # 10 10`}</CodeBlock>
        <p>
          Each shift drops one bit, so the loop runs once for each bit of 1000, which is <Code>11 1110 1000</Code>: ten
          bits. <Code>int.bit_length</Code> gives the same count. It is also{" "}
          <Tex>{"\\lfloor \\log_2 x \\rfloor + 1"}</Tex>, which is why halving a number until it reaches 0 takes
          logarithmic time.
        </p>
      </Example>
      <Gap>
        <p>
          Shifts bind more loosely than arithmetic, so <Code>{"1 << n - 1"}</Code> means <Code>{"1 << (n - 1)"}</Code>,
          and <Code>{"1 << 2 + 1"}</Code> is 8, not 5. The bitwise operators bind more loosely still, in the order{" "}
          <Code>&</Code>, then <Code>^</Code>, then <Code>|</Code>. Put in brackets whenever you mix them with anything
          else.
        </p>
      </Gap>
      <Slot id="bt-shifts" />

      <h2 className="text-h4">Masks</h2>
      <Principle name="Masks">
        <p>
          A <em>mask</em> is an integer whose bits are 1 at the places you care about and 0 elsewhere. One operation
          with it touches exactly those places:
        </p>
        <Table
          label="What each operation does with a mask"
          columns={["Expression", "Does", "Example, x = 1011 0110 and mask = 0000 1111"]}
          rows={[
            [<Code key="k">x & mask</Code>, "keeps the marked bits, clears the rest", <Code key="kv">0000 0110</Code>],
            [<Code key="s">x | mask</Code>, "sets the marked bits to 1", <Code key="sv">1011 1111</Code>],
            [<Code key="c">x & ~mask</Code>, "clears the marked bits", <Code key="cv">1011 0000</Code>],
            [<Code key="f">x ^ mask</Code>, "flips the marked bits", <Code key="fv">1011 1001</Code>],
          ]}
        />
        <p>
          A single bit <Tex>{"k"}</Tex>, counting from 0 at the right, is the mask <Code>{"1 << k"}</Code>, so{" "}
          <Code>{"(x >> k) & 1"}</Code> is bit <Tex>{"k"}</Tex> of <Code>x</Code>, and <Code>x & 0xFF</Code> is its
          lowest byte.
        </p>
      </Principle>
      <Example name="Fields packed into one number">
        <p>
          Many screens store a colour in 16 bits: 5 bits of red at the top, then 6 of green, then 5 of blue. To pull out
          a field, shift it down to the bottom and mask off everything above it.
        </p>
        <CodeBlock>{`c = 0xFC10                # 11111 100000 10000
red = (c >> 11) & 0x1F    # 31, the top 5 bits
green = (c >> 5) & 0x3F   # 32, the middle 6
blue = c & 0x1F           # 16, the bottom 5
print(red, green, blue)`}</CodeBlock>
        <p>
          Going the other way, <Code>{"(red << 11) | (green << 5) | blue"}</Code> packs the three back into one number.
          A mask of <Tex>{"w"}</Tex> ones is <Code>{"(1 << w) - 1"}</Code>: <Code>0x1F</Code> is five ones and{" "}
          <Code>0x3F</Code> six. Network packet headers and the processor&rsquo;s own instructions are fields packed
          into integers like this.
        </p>
      </Example>
      <Interactive name="Bits at work">
        <p className="text-body text-ink-secondary">
          Flip the bits of a and b, choose an operation, and see the result&rsquo;s eight bits. Make b a mask, say{" "}
          <Code>0000 1111</Code>, and compare <Code>a & b</Code>, <Code>a | b</Code>, <Code>a & ~b</Code> and{" "}
          <Code>a ^ b</Code>: each changes only the bits b marks.
        </p>
        <BitLab ops="bitwise" />
      </Interactive>
      <Gap>
        <p>
          A field must be shifted down before it is masked, or masked with a mask shifted up: <Code>c & 0x3F</Code> is
          the bottom six bits, not green. And a mask must be as wide as the field: <Code>{"(c >> 5) & 0x1F"}</Code>{" "}
          loses green&rsquo;s top bit.
        </p>
      </Gap>
      <Slot id="bt-masks" />

      <h2 className="text-h4">Flags and the lowest bit</h2>
      <Definition term="Bit flags">
        <p>
          A set of yes-or-no settings can live in one integer, one bit each. Each setting gets a name whose value is a
          single bit, <Code>{"BOLD = 1 << 0"}</Code>, <Code>{"ITALIC = 1 << 1"}</Code> and so on. <Code>|</Code>{" "}
          combines them, <Code>style & ITALIC</Code> tests one, <Code>style |= ITALIC</Code> turns it on,{" "}
          <Code>style &= ~ITALIC</Code> turns it off and <Code>style ^= ITALIC</Code> toggles it. Python&rsquo;s own{" "}
          <Code>re.IGNORECASE | re.MULTILINE</Code> works this way, and so does the operating system: you will open
          files with flags such as <Code>O_WRONLY | O_CREAT</Code> later in this module.
        </p>
      </Definition>
      <Theorem name="Clearing the lowest 1 bit">
        <p>
          For every whole number <Tex>{"x \\ge 1"}</Tex>, <Code>x & (x - 1)</Code> is <Tex>{"x"}</Tex> with its lowest 1
          bit cleared and every other bit unchanged.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let the lowest 1 bit of <Tex>{"x"}</Tex> be bit <Tex>{"k"}</Tex>, so in binary <Tex>{"x"}</Tex> is some higher
          bits <Tex>{"P"}</Tex>, then a 1, then <Tex>{"k"}</Tex> zeros. Subtracting 1 borrows from bit <Tex>{"k"}</Tex>:{" "}
          <Tex>{"x - 1"}</Tex> is the same <Tex>{"P"}</Tex>, then a 0, then <Tex>{"k"}</Tex> ones. Above bit{" "}
          <Tex>{"k"}</Tex> the two agree, so <Code>&</Code> keeps <Tex>{"P"}</Tex>. At bit <Tex>{"k"}</Tex> and below,
          every column holds one 0, so <Code>&</Code> gives 0 there. The result is <Tex>{"P"}</Tex> followed by{" "}
          <Tex>{"k + 1"}</Tex> zeros: <Tex>{"x"}</Tex> with bit <Tex>{"k"}</Tex> cleared.
        </p>
      </Proof>
      <p>
        Two tricks follow. A whole number <Tex>{"x \\ge 1"}</Tex> is a power of two exactly when it has a single 1 bit,
        that is, when <Code>x & (x - 1) == 0</Code>. And clearing the lowest bit over and over until nothing is left
        runs once for each 1 bit, which counts them in as many steps as there are ones. Its cousin <Code>x & -x</Code>{" "}
        keeps only the lowest 1 bit: <Code>200 & -200</Code> is 8.
      </p>
      <Check>
        <p>
          A loop runs <Code>x &= x - 1</Code> until <Code>x</Code> is 0, starting from <Code>0b1011_0100</Code>. How
          many times does it run, and what is <Code>x</Code> after the second?
        </p>
        <Answer>
          <p>
            Four times, once for each 1 bit. The first run clears bit 2, giving <Code>1011 0000</Code>; the second
            clears bit 4, giving <Code>1010 0000</Code>, which is 160.
          </p>
        </Answer>
      </Check>
      <TryIt id="bt-try-flags">
        <p>
          Run it. The style starts bold and underlined, then italic is toggled on and bold turned off; the loop at the
          end prints the number after each lowest bit is cleared.
        </p>
      </TryIt>
      <Picture>
        <p>
          Think of a row of light switches. A mask is a stencil laid over the row: <Code>|</Code> pushes every switch
          showing through the stencil up, <Code>& ~</Code> pushes them down, <Code>^</Code> toggles them, and{" "}
          <Code>&</Code> covers everything else so only the switches under the holes can be read.
        </p>
      </Picture>
      <Slot id="bt-flags" />

      <Next>
        <NextLesson id="sys-integers">
          Fixed-width integers: what a fixed number of bits does to arithmetic, with two&rsquo;s complement for negative
          numbers, sums that wrap round, and overflow.
        </NextLesson>
        <p>
          <strong className="font-medium">Packed numbers in machine learning.</strong> Models are shrunk for serving by
          storing their weights as 8-bit or even 4-bit integers, two to a byte, and the kernels that use them unpack
          those bits with exactly these shifts and masks.
        </p>
        <p>
          <strong className="font-medium">Bitsets.</strong> A set of small numbers kept as the bits of one integer makes
          union and intersection a single instruction. Search programs and databases use bitsets to answer questions
          about millions of rows at once.
        </p>
      </Next>
    </>
  );
}
