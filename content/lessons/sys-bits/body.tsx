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

/** Computer systems, lesson 1: bitwise operations, and fixed-width integers. */
export default function Body() {
  return (
    <>
      <p>
        In Python an integer can be as large as you like: <Code>2 ** 100</Code> prints in full. The machine underneath
        does not work that way. Its registers and its memory hold integers in a fixed number of bits, usually 8, 16, 32
        or 64, and much of a computer&rsquo;s speed comes from doing one thing to all of those bits at once. This module
        goes down to that level: bits, bytes, memory, the C language that works with them directly, and the processes
        Linux runs. It starts with integers as the hardware sees them, rows of bits you can work on one place at a time,
        with a width the arithmetic cannot escape.
      </p>

      <h2 className="text-h4">Working on the bits</h2>
      <Definition term="Bitwise operators">
        <p>
          <Code>a & b</Code>, <Code>a | b</Code> and <Code>a ^ b</Code> combine two integers place by place, each pair
          of bits on its own, with no carries. <Code>&</Code> (and) gives 1 where both bits are 1, <Code>|</Code> (or)
          where either is, and <Code>^</Code> (exclusive or) where exactly one is. <Code>~a</Code> (not) flips every
          bit. They are the connectives of the logic lessons, applied to every place of a binary number at once, with 1
          for true and 0 for false.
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
      </Example>
      <Definition term="Shifts">
        <p>
          <Code>{"a << k"}</Code> moves every bit <Tex>{"k"}</Tex> places to the left, with zeros coming in on the
          right. Each place is worth twice the one to its right, so this multiplies by <Tex>{"2^k"}</Tex>, as moving
          digits one place left multiplies by ten in decimal. <Code>{"a >> k"}</Code> moves them right, and the bits
          that fall off the end are lost, so for <Tex>{"a \\ge 0"}</Tex> it is <Code>a // 2 ** k</Code>.
        </p>
      </Definition>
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
      <Slot id="bt-ops" />

      <Principle name="Masks">
        <p>
          A <em>mask</em> is an integer whose bits are 1 at the places you care about and 0 elsewhere.{" "}
          <Code>x & mask</Code> keeps x&rsquo;s bits under the mask and clears the rest, so <Code>x & 0xFF</Code> is
          x&rsquo;s lowest byte. <Code>x | mask</Code> sets the marked bits to 1, <Code>x & ~mask</Code> clears them,
          and <Code>x ^ mask</Code> flips them. A single bit <Tex>{"k"}</Tex> is the mask <Code>{"1 << k"}</Code>, so{" "}
          <Code>{"(x >> k) & 1"}</Code> is bit <Tex>{"k"}</Tex> of x, counting from 0 at the right.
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
          File permissions, network packet headers and the machine instructions themselves are all fields packed into
          integers like this.
        </p>
      </Example>
      <Interactive name="Bits at work">
        <p className="text-body text-ink-secondary">
          Flip the bits of a and b, choose an operation, and see the result&rsquo;s eight bits, each row read as an
          unsigned number, as a signed one and in hex. Try <Code>a & b</Code> with b as a mask, then <Code>a + b</Code>{" "}
          with two large numbers, and watch the answer wrap round.
        </p>
        <BitLab />
      </Interactive>
      <Gap>
        <p>
          <Code>and</Code> and <Code>or</Code> are not <Code>&</Code> and <Code>|</Code>. The words work on whole values
          and hand back one of them: <Code>6 and 3</Code> is 3. The symbols work on bits: <Code>6 & 3</Code> is 2. And
          shifts bind more loosely than arithmetic, so <Code>{"1 << n - 1"}</Code> means <Code>{"1 << (n - 1)"}</Code>;
          put in brackets whenever you mix them.
        </p>
      </Gap>
      <Slot id="bt-masks" />

      <h2 className="text-h4">A fixed number of bits</h2>
      <Definition term="Unsigned integers">
        <p>
          With <Tex>{"n"}</Tex> bits there are <Tex>{"2^n"}</Tex> patterns, so an <Tex>{"n"}</Tex>-bit <em>unsigned</em>{" "}
          integer holds 0 to <Tex>{"2^n - 1"}</Tex>: a byte holds 0 to 255, and 32 bits hold 0 to 4,294,967,295. When a
          result needs more bits than there are, the bits beyond the <Tex>{"n"}</Tex>th are lost, which leaves the
          result modulo <Tex>{"2^n"}</Tex>. In a byte, <Tex>{"250 + 10 = 260"}</Tex> keeps only its bottom eight bits,{" "}
          <Tex>{"260 - 256 = 4"}</Tex>. The number <em>wraps round</em>, as an odometer rolls from 999999 to 000000.
        </p>
      </Definition>
      <Definition term="Two's complement">
        <p>
          To hold negative numbers, almost every computer gives the top bit a negative place value: in <Tex>{"n"}</Tex>{" "}
          bits it is worth <Tex>{"-2^{n-1}"}</Tex> instead of <Tex>{"+2^{n-1}"}</Tex>, and the rest are worth what they
          always were. In a byte, <Code>1000 0000</Code> is <Tex>{"-128"}</Tex>, and <Code>1111 1111</Code> is{" "}
          <Tex>{"-128 + 127 = -1"}</Tex>. A <em>signed</em> <Tex>{"n"}</Tex>-bit integer holds <Tex>{"-2^{n-1}"}</Tex>{" "}
          to <Tex>{"2^{n-1} - 1"}</Tex>: one more negative number than positive, since 0 takes one of the patterns with
          the top bit 0.
        </p>
      </Definition>
      <Principle name="Negating: flip, then add 1">
        <p>
          To negate in two&rsquo;s complement, flip every bit and add 1. In a byte, 5 is <Code>0000 0101</Code>;
          flipped, <Code>1111 1010</Code>; plus 1, <Code>1111 1011</Code>, which is{" "}
          <Tex>{"-128 + 64 + 32 + 16 + 8 + 2 + 1 = -5"}</Tex>.
        </p>
      </Principle>
      <Theorem name="Why flipping and adding 1 negates">
        <p>
          For any <Tex>{"n"}</Tex>-bit pattern <Tex>{"x"}</Tex>, read as unsigned,{" "}
          <Tex>{"\\sim x + 1 \\equiv -x \\pmod{2^n}"}</Tex>, where <Tex>{"\\sim x"}</Tex> is <Tex>{"x"}</Tex> with every
          bit flipped.
        </p>
      </Theorem>
      <Proof>
        <p>
          At each place exactly one of <Tex>{"x"}</Tex> and <Tex>{"\\sim x"}</Tex> has a 1, so adding them makes no
          carries and sets every bit: <Tex>{"x + \\sim x = 2^n - 1"}</Tex>. Hence <Tex>{"\\sim x + 1 = 2^n - x"}</Tex>,
          which is congruent to <Tex>{"-x"}</Tex> modulo <Tex>{"2^n"}</Tex>. The pattern of <Tex>{"2^n - x"}</Tex> is
          the one whose two&rsquo;s complement reading is <Tex>{"-x"}</Tex>, since a pattern&rsquo;s signed and unsigned
          readings differ by 0 or by <Tex>{"2^n"}</Tex>.
        </p>
      </Proof>
      <Check>
        <p>
          Why must <Tex>{"-1"}</Tex> have every bit set, whatever the width?
        </p>
        <Answer>
          <p>
            Adding 1 to <Tex>{"-1"}</Tex> must give 0. Adding 1 to a row of ones carries all the way up and out of the
            top, leaving every bit 0, so the all-ones pattern is the one that behaves as <Tex>{"-1"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="fw-range" />

      <Principle name="One adder for both readings">
        <p>
          A pattern&rsquo;s signed and unsigned readings are congruent modulo <Tex>{"2^n"}</Tex>, and the hardware works
          modulo <Tex>{"2^n"}</Tex>, so adding, subtracting and multiplying the bits gives the right bits whichever way
          they are read. One adder serves signed and unsigned numbers alike; only the reading of the answer differs. An{" "}
          <em>overflow</em> is a true answer outside the range: <Tex>{"127 + 1"}</Tex> in a signed byte gives{" "}
          <Code>1000 0000</Code>, which reads as <Tex>{"-128"}</Tex>.
        </p>
      </Principle>
      <Example name="Dividing by multiplying">
        <p>
          Modulo <Tex>{"2^n"}</Tex>, the numbers coprime to <Tex>{"2^n"}</Tex> are exactly the odd ones, so every odd
          number has an inverse and every even one has none. In a byte,{" "}
          <Tex>{"3 \\times 171 = 513 = 2 \\times 256 + 1"}</Tex>, so 171 is the inverse of 3: multiplying by 171 undoes
          multiplying by 3, and divides an exact multiple of 3 by 3. Indeed{" "}
          <Tex>{"21 \\times 171 = 3591 = 14 \\times 256 + 7"}</Tex>, which wraps round to 7. Compilers divide by a
          constant this way, as multiplying is much faster than dividing.
        </p>
      </Example>
      <Example name="An overflow in the air">
        <p>
          In 2015 it was found that the Boeing 787&rsquo;s generator control units counted time in hundredths of a
          second in a signed 32-bit integer. After <Tex>{"2^{31}"}</Tex> hundredths, about 248 days of power without a
          break, the count would overflow and the units could shut down. Until the software was fixed, the rule was to
          switch the aircraft off and on again before then.
        </p>
      </Example>
      <Principle name="Fixed widths in Python">
        <p>
          Python&rsquo;s own integers never overflow, so to see what <Tex>{"n"}</Tex> bits would hold, mask:{" "}
          <Code>{"x & (2 ** n - 1)"}</Code> is the <Tex>{"n"}</Tex>-bit pattern of <Tex>{"x"}</Tex>, read as unsigned,
          and subtracting <Tex>{"2^n"}</Tex> when its top bit is set reads it as signed. The language of the lesson
          after next, C, has fixed widths built in.
        </p>
      </Principle>
      <TryIt id="bt-try-patterns">
        <p>
          Run it. Each positive number starts with a 0 bit and each negative one with a 1, and <Tex>{"-1"}</Tex> and{" "}
          <Tex>{"-128"}</Tex> are the patterns the definition promised.
        </p>
      </TryIt>
      <Gap>
        <p>
          In Python, <Code>~5</Code> is <Tex>{"-6"}</Tex>, not 250. Python behaves as if an integer had endlessly many
          bits, the sign bit repeated forever to the left, so <Code>~x</Code> is always <Code>-x - 1</Code>, and{" "}
          <Code>{">>"}</Code> on a negative number keeps it negative, rounding down: <Code>{"-7 >> 1"}</Code> is{" "}
          <Tex>{"-4"}</Tex>. Mask to <Tex>{"n"}</Tex> bits whenever you want what <Tex>{"n"}</Tex>-bit hardware would
          give.
        </p>
      </Gap>
      <Picture>
        <p>
          Bend the number line of a byte into a circle of 256 places. Going up from 255 steps on to 0. Read as signed,
          the same circle runs from <Tex>{"-128"}</Tex> up to 127, and the overflow is the step from 127 round to{" "}
          <Tex>{"-128"}</Tex>, on the opposite side of the circle from the step from 255 to 0.
        </p>
      </Picture>
      <Slot id="fw-wrap" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="fw-prove" />

      <Next>
        <NextLesson id="sys-bytes">
          Bytes: text and numbers wider than a byte, laid out in memory a byte at a time, and the two orders in which
          the bytes of a number can go.
        </NextLesson>
        <p>
          <strong className="font-medium">Floating point.</strong> The module on numerical methods opens up a float the
          same way: a sign bit, an exponent and a fraction, packed into 64 bits. Those are at most <Tex>{"2^{64}"}</Tex>{" "}
          patterns, and by Cantor&rsquo;s diagonal argument the real numbers cannot even be listed, so almost every real
          number has no float of its own: a float stands for the real numbers near it.
        </p>
        <p>
          <strong className="font-medium">Packed numbers in machine learning.</strong> Models are shrunk for serving by
          storing their weights as 8-bit or even 4-bit integers, and the kernels that use them unpack those bits with
          exactly these shifts and masks.
        </p>
      </Next>
    </>
  );
}
