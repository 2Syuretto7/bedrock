import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Picture,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { Tex, TexBlock } from "@/components/maths/tex";
import { BitToggles } from "@/components/viz/lazy";
import { Slot } from "@/components/lesson/slot";

/** Arithmetic and number sense, lesson 1: place value in base ten, two and sixteen. */
export default function Body() {
  return (
    <>
      <p>
        In your first program you asked Python for the seconds in a day, and it printed <Code>86400</Code>. Five digits,
        and you read them at once as eighty-six thousand four hundred. That ease hides one of the best ideas people ever
        had, and the same idea, used with twos instead of tens, is how every number inside a computer is stored. A
        model&apos;s weights, its training data and the program that trains it are all, in the end, long rows of 0s and
        1s.
      </p>
      <p>
        Here is the puzzle to hold on to. A byte is eight binary digits, and it can hold every whole number from 0 to
        255, but not 256. Why 255, of all numbers? By the end of the lesson the answer will look obvious.
      </p>

      <h2 className="text-h4">Bundles of ten</h2>
      <p>
        Imagine counting a big pile of matchsticks. Counting one by one is slow and easy to lose track of, so you bundle
        them: every ten sticks get a rubber band. When you have ten bundles, you band those together into a bundle of a
        hundred, and ten of those make a thousand. When you are done, you only need to say how many of each size you
        have, and each count is at most nine, because ten of anything becomes one of the next size up.
      </p>
      <Picture>
        <p>
          86400 is that report, written in a fixed order: 8 bundles of ten thousand, 6 of a thousand, 4 of a hundred, 0
          of ten and 0 single sticks. A digit says how many; its <em>place</em> says of what. The zeros matter: they
          hold the other digits in their places, so that the 8 is not mistaken for 8 hundreds.
        </p>
      </Picture>
      <p>Written out in full, with the size of each bundle as a power of ten:</p>
      <TexBlock>
        {"86400 = 8 \\times 10^4 + 6 \\times 10^3 + 4 \\times 10^2 + 0 \\times 10^1 + 0 \\times 10^0"}
      </TexBlock>
      <p>
        The power <Tex>{"10^n"}</Tex> means ten multiplied by itself <Tex>{"n"}</Tex> times, so{" "}
        <Tex>{"10^3 = 1000"}</Tex>. The last place is <Tex>{"10^0"}</Tex>, and it is 1, not 0. Here is why. Each step to
        the left multiplies the place by ten, so each step to the right divides by ten. Start at the hundreds,{" "}
        <Tex>{"10^2 = 100"}</Tex>, and step right twice: 100, then 10, then 1. The exponent fell by one each time, from
        2 to 1 to 0, and the value landed on 1. Nothing else would keep the pattern.
      </p>
      <Slot id="pv-digit" />

      <h2 className="text-h4">Any base</h2>
      <p>
        Nothing in the matchstick story needed the number ten. Bundle in fives, and each digit runs from 0 to 4, and the
        places are 1, 5, 25, 125. Ten is only the number of fingers we happen to have. The idea works for any whole
        number of at least two, which is then called the <em>base</em>.
      </p>
      <Definition term="Place value in base b">
        <p>
          In base <Tex>{"b"}</Tex>, each digit is a whole number from 0 to <Tex>{"b - 1"}</Tex>, and the digits{" "}
          <Tex>{"d_{n-1} \\ldots d_2\\, d_1\\, d_0"}</Tex> stand for the number
        </p>
        <TexBlock>{"d_{n-1} b^{n-1} + \\cdots + d_2 b^2 + d_1 b + d_0 = \\sum_{i=0}^{n-1} d_i\\, b^i."}</TexBlock>
        <p>
          The digit on the right, <Tex>{"d_0"}</Tex>, counts ones. When the base is not clear, it is written small after
          the number: <Tex>{"101_2"}</Tex> is 101 in base two, which is five.
        </p>
      </Definition>
      <Check>
        <p>
          What is <Tex>{"243_5"}</Tex>, the number 243 in base five, in ordinary decimal?
        </p>
        <Answer>
          <p>
            73. The places in base five are 25, 5 and 1, so{" "}
            <Tex>{"243_5 = 2 \\times 25 + 4 \\times 5 + 3 = 50 + 20 + 3 = 73"}</Tex>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Binary</h2>
      <p>
        Base two is called <em>binary</em>, and its digits, 0 and 1, are called <em>bits</em>. A computer stores
        everything in binary for an engineering reason, not a mathematical one: it is easy to build a switch that is
        reliably either on or off, and much harder to build one that reliably holds one of ten levels. The places in
        binary are the powers of two: 1, 2, 4, 8, 16, 32, 64, 128, each double the last.
      </p>
      <Interactive name="Bits">
        <p className="text-body text-ink-secondary">
          Switch bits on and off and watch the number change. Make 13, then 100, then the largest number you can.
        </p>
        <BitToggles initial={13} />
      </Interactive>
      <Example name="Reading binary">
        <p>
          <Tex>{"10110_2"}</Tex>: from the right, the places are 1, 2, 4, 8, 16, and the bits that are 1 sit on 16, 4
          and 2. So <Tex>{"10110_2 = 16 + 4 + 2 = 22"}</Tex>.
        </p>
      </Example>
      <Slot id="pv-binary-read" />
      <p>
        To go the other way, take away the largest power of two that fits, then the largest that fits what is left, and
        so on. Each power you use is a 1; each you skip is a 0.
      </p>
      <Example name="Writing binary">
        <p>
          For 22: the largest power of two that fits is 16, leaving 6. Then 8 does not fit, 4 does, leaving 2, which
          uses the 2, leaving 0, and the 1 is not needed. Places 16, 8, 4, 2, 1 get 1, 0, 1, 1, 0, so{" "}
          <Tex>{"22 = 10110_2"}</Tex>, which matches the example above.
        </p>
      </Example>
      <p>
        There is a second way, which computers use. The last bit of a number is 1 exactly when the number is odd, since
        every other place is even. Halve the number, dropping any half, and the bits that are left shift one place to
        the right, so the next bit is now last. Repeat: write down whether each number is odd, halve, and read the bits
        from the last one you wrote to the first. You will meet this again when you learn division with remainders.
      </p>
      <Slot id="pv-binary-write" />

      <h2 className="text-h4">How many values fit</h2>
      <p>
        Now the puzzle. How many different patterns can a row of bits make? One bit makes two: 0 and 1. Add a second
        bit, and each of those two patterns can be followed by a 0 or by a 1, so there are four. Every extra bit doubles
        the count again. The same is true in any base, with &ldquo;doubles&rdquo; replaced by &ldquo;multiplies by the
        base&rdquo;.
      </p>
      <Theorem name="How many values fit">
        <p>
          A row of <Tex>{"n"}</Tex> digits in base <Tex>{"b"}</Tex> can make <Tex>{"b^n"}</Tex> different patterns, and
          the largest number it can write is <Tex>{"b^n - 1"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          One digit can be any of the <Tex>{"b"}</Tex> digits from 0 to <Tex>{"b - 1"}</Tex>: that is <Tex>{"b"}</Tex>{" "}
          patterns. Every pattern of one more digit is a shorter pattern with a digit added on the left, and that digit
          can be any of the <Tex>{"b"}</Tex> choices whatever the rest is. So each extra digit multiplies the count by{" "}
          <Tex>{"b"}</Tex>, and <Tex>{"n"}</Tex> digits make <Tex>{"b \\times b \\times \\cdots \\times b = b^n"}</Tex>{" "}
          patterns.
        </p>
        <p>
          The largest number puts the largest digit, <Tex>{"b - 1"}</Tex>, in every place. Add 1 to it. The ones place
          reaches <Tex>{"b"}</Tex>, which is one bundle of the next size, so it becomes 0 and carries 1 to the left.
          That place reaches <Tex>{"b"}</Tex> too, and carries again, and so on through all <Tex>{"n"}</Tex> places.
          What is left is a 1 followed by <Tex>{"n"}</Tex> zeros, which is <Tex>{"b^n"}</Tex>. So the largest number is
          one less: <Tex>{"b^n - 1"}</Tex>.
        </p>
      </Proof>
      <p>
        Eight bits make <Tex>{"2^8 = 256"}</Tex> patterns. Counting starts at 0, which uses up one pattern, so the
        largest is <Tex>{"2^8 - 1 = 255"}</Tex>: that is the byte&apos;s limit, and it is the same reason three decimal
        digits go up to <Tex>{"10^3 - 1 = 999"}</Tex> and not 1000. Try it in the bits above.
      </p>
      <Slot id="pv-byte-max" />

      <h2 className="text-h4">Hexadecimal</h2>
      <p>
        Binary is long: 255 is <Tex>{"11111111_2"}</Tex>. People who work close to the machine use base sixteen,{" "}
        <em>hexadecimal</em> or hex, which needs sixteen digits, so after 9 it borrows letters: A is ten, B eleven, up
        to F, fifteen. The reason to choose sixteen is that <Tex>{"16 = 2^4"}</Tex>, so one hex digit is exactly four
        bits, and a byte is exactly two hex digits. You can translate between them four bits at a time without any
        arithmetic on the whole number.
      </p>
      <Example name="A colour from this page">
        <p>
          Bedrock&apos;s dark background is the colour written <Code>#0D0D0D</Code>: three bytes, for red, green and
          blue, each <Tex>{"0D_{16} = 13"}</Tex> out of a possible <Tex>{"FF_{16} = 255"}</Tex>. Equal and low, so a
          grey that is nearly black.
        </p>
      </Example>
      <Check>
        <p>
          <Tex>{"FF_{16}"}</Tex> is the largest number two hex digits can write. What is <Tex>{"FF_{16} + 1"}</Tex>,
          written in hex, and what is it in decimal?
        </p>
        <Answer>
          <p>
            <Tex>{"100_{16}"}</Tex>, which is <Tex>{"16^2 = 256"}</Tex>. Adding 1 to F in the ones place makes sixteen,
            which carries; the sixteens place is F too, so it carries again. It is the same as{" "}
            <Tex>{"999 + 1 = 1000"}</Tex> in decimal.
          </p>
        </Answer>
      </Check>
      <Slot id="pv-hex" />

      <h2 className="text-h4">Bases in Python</h2>
      <p>
        Python lets you write a number in any of these bases. Start it with <Code>0b</Code> for binary, <Code>0x</Code>{" "}
        for hex or <Code>0o</Code> for base eight, and you may put underscores between digits to make long numbers
        readable. However it was written, it is the same number, and <Code>print</Code> shows it in decimal.
      </p>
      <CodeBlock>{`print(0b11111111)   # 255
print(0xff)         # 255
print(65_536)       # 65536`}</CodeBlock>
      <Slot id="pv-literals" />

      <h2 className="text-h4">Where it breaks</h2>
      <Gap>
        <p>
          The digits 10 mean ten in decimal, two in binary and sixteen in hex. A numeral without its base is ambiguous,
          and real bugs come from reading one base as another. Old programming languages read a number with a leading
          zero, such as 012, as base eight, so <Code>012</Code> meant ten. Python 3 refuses to guess.
        </p>
      </Gap>
      <Slot id="pv-leading-zero" />

      <Next>
        <p>
          <strong className="font-medium">Arithmetic in Python.</strong> Next, what Python does with numbers, and what
          it does when a division is not exact. Place value is also the reason long multiplication and division work,
          which the lessons after it use.
        </p>
        <p>
          <strong className="font-medium">Floating point.</strong> Binary returns when you study how computers store
          numbers that are not whole, where a fixed number of bits must stand for values as small as an atom and as
          large as a galaxy: the formats called fp32, fp16 and bf16 that decide how fast a model trains.
        </p>
        <p>
          <strong className="font-medium">Counting.</strong> Counting patterns, <Tex>{"b^n"}</Tex>, is the first result
          of the counting and chance module.
        </p>
      </Next>
    </>
  );
}
