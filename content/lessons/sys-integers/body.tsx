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
import { WrapCircle } from "@/components/viz/lazy";

/** Computer systems, lesson 2: fixed-width integers, unsigned and two's complement, and overflow. */
export default function Body() {
  return (
    <>
      <p>
        Bitwise operations treated an integer as a row of bits and let you work on any of them. This lesson fixes the
        length of the row. A register or a slot in memory holds exactly 8, 16, 32 or 64 bits, never one more, and that
        fixed width decides which numbers can be held at all, how negative numbers are written, and what happens when an
        answer is too big for the row: it wraps round, and the program usually carries on with the wrong number.
      </p>

      <h2 className="text-h4">Unsigned integers</h2>
      <Definition term="Unsigned integers">
        <p>
          With <Tex>{"n"}</Tex> bits there are <Tex>{"2^n"}</Tex> patterns, and an <Tex>{"n"}</Tex>-bit{" "}
          <em>unsigned</em> integer reads them as the numbers 0 to <Tex>{"2^n - 1"}</Tex>, each bit worth its usual
          power of two.
        </p>
        <Table
          label="What each common width holds unsigned"
          columns={["Bits", "Bytes", "Largest unsigned value"]}
          rows={[
            ["8", "1", "255"],
            ["16", "2", "65,535"],
            ["32", "4", "4,294,967,295, about 4.3 billion"],
            ["64", "8", "about 1.8 × 10¹⁹"],
          ]}
        />
      </Definition>
      <Principle name="Fixed widths in Python">
        <p>
          Python&rsquo;s own integers never run out of bits, so to see what <Tex>{"n"}</Tex> bits would hold, mask:{" "}
          <Code>{"x & (2 ** n - 1)"}</Code> keeps the lowest <Tex>{"n"}</Tex> bits of <Tex>{"x"}</Tex>, which is{" "}
          <Tex>{"x"}</Tex> modulo <Tex>{"2^n"}</Tex>. In a byte, 300 becomes <Code>300 & 0xFF</Code>, which is 44.
        </p>
      </Principle>
      <Slot id="fw-range" />

      <h2 className="text-h4">Two&rsquo;s complement</h2>
      <Definition term="Two's complement">
        <p>
          To hold negative numbers, almost every computer gives the top bit a negative place value: in <Tex>{"n"}</Tex>{" "}
          bits it is worth <Tex>{"-2^{n-1}"}</Tex> instead of <Tex>{"+2^{n-1}"}</Tex>, and the rest are worth what they
          always were. In a byte, <Code>1000 0000</Code> is <Tex>{"-128"}</Tex>, and <Code>1111 1111</Code> is{" "}
          <Tex>{"-128 + 127 = -1"}</Tex>. A <em>signed</em> <Tex>{"n"}</Tex>-bit integer holds <Tex>{"-2^{n-1}"}</Tex>{" "}
          to <Tex>{"2^{n-1} - 1"}</Tex>: one more negative number than positive, since 0 takes one of the patterns with
          the top bit 0. The top bit is 1 exactly for the negative numbers, so it is called the sign bit.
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
      <TryIt id="fw-try-patterns">
        <p>
          Run it. Each positive number starts with a 0 bit and each negative one with a 1, and <Tex>{"-1"}</Tex> and{" "}
          <Tex>{"-128"}</Tex> are the patterns the definition promised.
        </p>
      </TryIt>
      <Principle name="Widening and narrowing">
        <p>
          Copying a value into more bits must keep its value. An unsigned one gains zeros on the left. A signed one
          gains copies of its sign bit, called <em>sign extension</em>: <Tex>{"-3"}</Tex> is <Code>1101</Code> in 4 bits
          and <Code>1111 1101</Code> in 8, since the new top bit is worth <Tex>{"-128"}</Tex> and the old one, now worth{" "}
          <Tex>{"+8"}</Tex>, makes up the difference with the ones between. Copying into fewer bits keeps only the
          lowest ones, so the value survives only if it fits.
        </p>
      </Principle>
      <Gap>
        <p>
          In Python, <Code>~5</Code> is <Tex>{"-6"}</Tex>, not 250. Python behaves as if an integer were sign-extended
          forever to the left, so <Code>~x</Code> is always <Code>-x - 1</Code>, and <Code>{">>"}</Code> on a negative
          number keeps it negative. Mask to <Tex>{"n"}</Tex> bits whenever you want what <Tex>{"n"}</Tex>-bit hardware
          would give: <Code>-5 & 0xFF</Code> is 251, the byte that holds <Tex>{"-5"}</Tex>.
        </p>
      </Gap>
      <Slot id="fw-signed" />

      <h2 className="text-h4">Wrapping round</h2>
      <Principle name="Arithmetic modulo 2ⁿ">
        <p>
          When a sum or a product needs more bits than there are, the bits beyond the <Tex>{"n"}</Tex>th are lost, which
          leaves the true answer modulo <Tex>{"2^n"}</Tex>. In a byte, <Tex>{"250 + 10 = 260"}</Tex> keeps only its
          bottom eight bits, <Tex>{"260 - 256 = 4"}</Tex>, and <Tex>{"3 - 5"}</Tex> unsigned gives 254. The number{" "}
          <em>wraps round</em>, as an odometer rolls from 999999 to 000000.
        </p>
      </Principle>
      <Principle name="One adder for both readings">
        <p>
          A pattern&rsquo;s signed and unsigned readings are congruent modulo <Tex>{"2^n"}</Tex>, and the hardware works
          modulo <Tex>{"2^n"}</Tex>, so adding, subtracting and multiplying the bits gives the right bits whichever way
          they are read. One adder serves signed and unsigned numbers alike; only the reading of the answer differs, and
          the answer is right whenever the true answer is in range.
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
      <Picture>
        <p>
          Bend the number line of a byte into a circle of 256 places. Going up from 255 steps on to 0. Read as signed,
          the same circle runs from <Tex>{"-128"}</Tex> up to 127, and the step from 127 round to <Tex>{"-128"}</Tex> is
          on the opposite side of the circle from the step from 255 to 0.
        </p>
      </Picture>
      <Interactive name="The circle of four bits">
        <p className="text-body text-ink-secondary">
          Four bits make a circle of 16 patterns, each with its unsigned and its signed reading. Choose a and b and add
          or subtract: the answer is where you land after stepping round the circle. Watch which steps cross from 15 to
          0, an unsigned overflow, and which cross from 7 to <Tex>{"-8"}</Tex>, a signed one.
        </p>
        <WrapCircle />
      </Interactive>
      <Slot id="ov-wrap" />

      <h2 className="text-h4">Overflow</h2>
      <Definition term="Overflow">
        <p>
          An <em>overflow</em> is a true answer outside the range the bits can hold, so the wrapped answer is wrong.
          Read as unsigned, an addition overflows exactly when a carry leaves the top bit, and then the sum is smaller
          than either number added. Read as signed, it overflows exactly when two numbers of the same sign give an
          answer of the other sign: <Tex>{"127 + 1"}</Tex> in a signed byte gives <Code>1000 0000</Code>, which reads as{" "}
          <Tex>{"-128"}</Tex>. Numbers of opposite signs never overflow when added.
        </p>
      </Definition>
      <Example name="An overflow in the air">
        <p>
          In 2015 it was found that the Boeing 787&rsquo;s generator control units counted time in hundredths of a
          second in a signed 32-bit integer. After <Tex>{"2^{31}"}</Tex> hundredths, about 248 days of power without a
          break, the count would overflow and the units could shut down. Until the software was fixed, the rule was to
          switch the aircraft off and on again before then.
        </p>
      </Example>
      <Principle name="Checking before it happens">
        <p>
          Once a sum has wrapped, the information about the true sum is gone, so careful code checks first, using only
          numbers that cannot themselves overflow. For unsigned numbers up to <Code>MAX</Code>, <Code>a + b</Code>{" "}
          overflows exactly when <Code>a &gt; MAX - b</Code>. For signed ones, a positive <Code>b</Code> overflows when{" "}
          <Code>a &gt; MAX - b</Code> and a negative one when <Code>a &lt; MIN - b</Code>. C makes this matter: unsigned
          arithmetic wraps by the rules, but a signed overflow is <em>undefined behaviour</em>, which lets the compiler
          assume it never happens.
        </p>
      </Principle>
      <Check>
        <p>
          The check <Code>a &gt; MAX - b</Code> is itself arithmetic. Why can <Code>MAX - b</Code> never overflow, for
          unsigned <Code>b</Code>?
        </p>
        <Answer>
          <p>
            <Code>b</Code> is between 0 and <Code>MAX</Code>, so <Code>MAX - b</Code> is between 0 and <Code>MAX</Code>{" "}
            too: always in range. Writing the check as <Code>a + b &gt; MAX</Code> instead would be useless, since the
            sum it tests has already wrapped.
          </p>
        </Answer>
      </Check>
      <TryIt id="ov-try-wrap">
        <p>
          Run it. A signed byte counting up from 120 reaches 127 and then wraps round to <Tex>{"-128"}</Tex>, and keeps
          counting up from there, as a signed 8-bit counter in hardware would.
        </p>
      </TryIt>
      <Gap>
        <p>
          Python never overflows, but NumPy does. Its arrays hold fixed-width numbers, so{" "}
          <Code>np.array([200], dtype=np.uint8) + 100</Code> is <Code>[44]</Code>, with no error at all. Summing a large
          array of 8-bit pixels or 16-bit counts in its own type is a classic silent bug; ask for a wider type, such as{" "}
          <Code>{"a.sum(dtype=np.int64)"}</Code>.
        </p>
      </Gap>
      <Slot id="ov-detect" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="fw-prove" />

      <Next>
        <NextLesson id="sys-bytes">
          Bytes and text: memory as a row of bytes at numbered addresses, and how UTF-8 turns any text into one to four
          bytes a character.
        </NextLesson>
        <p>
          <strong className="font-medium">Floating point.</strong> The module on numerical methods opens up a float the
          same way: a sign bit, an exponent and a fraction, packed into 64 bits, with its own kinds of overflow. Those
          are at most <Tex>{"2^{64}"}</Tex> patterns, and by Cantor&rsquo;s diagonal argument the real numbers cannot
          even be listed, so almost every real number has no float of its own: a float stands for the real numbers near
          it.
        </p>
        <p>
          <strong className="font-medium">Low precision in training.</strong> Models are trained and served with 16-bit
          and 8-bit numbers to save memory and time, and much of the craft is keeping values inside the range those few
          bits can hold.
        </p>
      </Next>
    </>
  );
}
