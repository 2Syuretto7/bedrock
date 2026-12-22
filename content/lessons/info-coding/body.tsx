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
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { HuffmanTree } from "@/components/viz/lazy";

/** Information theory, lesson 6: prefix codes and Kraft's inequality, the source coding theorem, and Huffman's algorithm. */
export default function Body() {
  return (
    <>
      <p>
        Now let the line be perfect, and let every bit cost something. Plain text spends eight bits on an <em>e</em> and
        eight on a <em>z</em>, though one is a hundred times as common. Morse gave <em>e</em> a single dot. How much can
        such a trick save, at the very best?
      </p>

      <h2 className="text-h4">Codes you can read</h2>
      <p>
        A <em>code</em> gives each symbol a <em>codeword</em>, a string of bits, and a message is its codewords written
        one after another. With codewords of different lengths, how does the reader know where one ends?
      </p>
      <Definition term="Prefix code">
        <p>
          A code is a <em>prefix code</em> when no codeword is the beginning of another. A reader then knows a codeword
          the moment it is complete.
        </p>
      </Definition>
      <Example name="Read it left to right">
        <p>
          With <Tex>{"a = 0,\\ b = 10,\\ c = 110,\\ d = 111"}</Tex>, the bits 0101110 can only be 0, 10, 111, 0:{" "}
          <em>abda</em>. With <Tex>{"a = 0,\\ b = 01,\\ c = 10"}</Tex>, the bits 010 could be <em>ac</em> or <em>ba</em>
          .
        </p>
      </Example>
      <Picture>
        <p>
          Draw a binary tree, 0 to the left and 1 to the right. Each codeword is a path down from the root. A prefix
          code puts its symbols only at the leaves, so no path runs through one symbol to reach another.
        </p>
      </Picture>
      <p>UTF-8 is a prefix code too, on bytes: the first byte of a character says how many follow.</p>
      <p>
        Short codewords are not free. If one symbol has the codeword 0, half the tree is gone. The next result keeps the
        account.
      </p>
      <Theorem name="The Kraft inequality">
        <p>
          The codewords of a prefix code, with lengths <Tex>{"l_1, \\dots, l_n"}</Tex>, satisfy{" "}
          <Tex>{"\\sum_i 2^{-l_i} \\le 1"}</Tex>. And any lengths that satisfy it are the lengths of some prefix code.
        </p>
      </Theorem>
      <Proof>
        <p>
          Toss a fair coin for each bit, and stop as soon as the tosses spell a codeword. Codeword <Tex>{"i"}</Tex>{" "}
          comes up with chance <Tex>{"2^{-l_i}"}</Tex>. No two can both come up, as neither begins the other. Chances of
          events that exclude each other add to at most 1.
        </p>
        <p>
          For the converse put the lengths in increasing order. Let <Tex>{"S_i = \\sum_{j < i} 2^{-l_j}"}</Tex>, and
          give symbol <Tex>{"i"}</Tex> the interval from <Tex>{"S_i"}</Tex> up to, but not including,{" "}
          <Tex>{"S_i + 2^{-l_i}"}</Tex>. The intervals do not overlap, and they fit in <Tex>{"[0, 1)"}</Tex>. As the
          earlier lengths are no longer than <Tex>{"l_i"}</Tex>, <Tex>{"S_i"}</Tex> is a whole multiple of{" "}
          <Tex>{"2^{-l_i}"}</Tex>, so it has a binary expansion of <Tex>{"l_i"}</Tex> bits. Take those as the codeword.
          The interval holds exactly the numbers whose bits begin with it, so no codeword begins another.
        </p>
      </Proof>
      <Gap>
        <p>
          Being a prefix code is more than you need to be able to read a message: <Tex>{"a = 0,\\ b = 01"}</Tex> can
          always be read, by looking one bit ahead. But every code whose messages can be read in only one way satisfies
          the same inequality. So nothing is lost by using prefix codes.
        </p>
      </Gap>
      <Check>
        <p>Is there a prefix code with codewords of lengths 2, 2, 2, 3, 3? If so, can another codeword be added?</p>
        <Answer>
          <p>
            Yes: <Tex>{"3 \\cdot \\frac14 + 2 \\cdot \\frac18 = 1"}</Tex>, such as 00, 01, 10, 110, 111. The sum is
            already 1, so the tree is full and nothing can be added.
          </p>
        </Answer>
      </Check>
      <Slot id="co-prefix" />

      <h2 className="text-h4">The limit</h2>
      <p>
        If symbol <Tex>{"x"}</Tex> has chance <Tex>{"p(x)"}</Tex> and a codeword of length <Tex>{"l(x)"}</Tex>, a
        message costs <Tex>{"L = \\sum_x p(x)\\,l(x)"}</Tex> bits a symbol on average.
      </p>
      <Theorem name="Source coding (Shannon, 1948)">
        <p>
          Every prefix code for <Tex>{"X"}</Tex> has <Tex>{"L \\ge H(X)"}</Tex>, and some prefix code has{" "}
          <Tex>{"L < H(X) + 1"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let <Tex>{"K = \\sum_x 2^{-l(x)}"}</Tex>, which is at most 1 by Kraft, and let{" "}
          <Tex>{"r(x) = \\frac{2^{-l(x)}}{K}"}</Tex>. That is a distribution, and{" "}
          <Tex>{"l(x) = \\log\\frac{1}{r(x)} + \\log\\frac1K"}</Tex>. Average over <Tex>{"p"}</Tex>:
        </p>
        <TexBlock>
          {"\\begin{aligned} L &= H(p, r) + \\log\\tfrac1K \\\\ &= H(p) + D(p \\| r) + \\log\\tfrac1K. \\end{aligned}"}
        </TexBlock>
        <p>Neither of the last two terms is negative.</p>
        <p>
          For the second claim round the surprise up:{" "}
          <Tex>{"l(x) = \\left\\lceil\\log\\frac{1}{p(x)}\\right\\rceil"}</Tex>. Then <Tex>{"2^{-l(x)} \\le p(x)"}</Tex>
          , so Kraft&apos;s sum is at most 1 and there is a prefix code with these lengths. Each is less than{" "}
          <Tex>{"\\log\\frac{1}{p(x)} + 1"}</Tex>, so <Tex>{"L < H(X) + 1"}</Tex>.
        </p>
      </Proof>
      <Principle name="A code is a model">
        <p>
          The proof says more than the theorem. A symbol deserves <Tex>{"\\log\\frac{1}{p(x)}"}</Tex> bits, its
          surprise. Any code acts as if the chances were <Tex>{"2^{-l(x)}"}</Tex>. Build the ideal code for{" "}
          <Tex>{"q"}</Tex> when the truth is <Tex>{"p"}</Tex>, and you pay the cross-entropy <Tex>{"H(p, q)"}</Tex>: the
          divergence <Tex>{"D(p \\| q)"}</Tex> is the number of bits wasted on each symbol.
        </p>
      </Principle>
      <p>
        One bit of overhead is a lot when the entropy is small. The cure is to code <Tex>{"n"}</Tex> symbols at a time.
        If they are independent, a block has entropy <Tex>{"nH"}</Tex>, so its codeword has a length below{" "}
        <Tex>{"nH + 1"}</Tex> on average, and each symbol costs less than <Tex>{"H + \\frac1n"}</Tex>.
      </p>
      <Example name="A lopsided coin">
        <p>
          Heads has chance 0.9, so <Tex>{"H \\approx 0.469"}</Tex>. One toss at a time costs 1 bit, whatever you do. Two
          at a time, the chances are 0.81, 0.09, 0.09 and 0.01, and codewords of lengths 1, 2, 3, 3 cost 1.29 bits a
          pair: 0.645 a toss. Three at a time gets down to 0.533.
        </p>
      </Example>
      <p>
        Put this beside the noisy line. Squeeze a source to its <Tex>{"H"}</Tex> bits a symbol, then protect those bits
        at a rate just below the capacity <Tex>{"C"}</Tex>. That takes about <Tex>{"\\frac HC"}</Tex> uses of the
        channel for each symbol, and no scheme does better. So compressing and protecting can be designed apart.
      </p>
      <Check>
        <p>
          A file of independent symbols has been squeezed until each bit of it costs a full bit. What can you say about
          its bits, and what happens if you squeeze it again?
        </p>
        <Answer>
          <p>
            They look like tosses of a fair coin. If they had less entropy, they could be squeezed further. A second
            pass finds nothing to save, and its own headers make the file a little longer.
          </p>
        </Answer>
      </Check>
      <Slot id="co-limit" />

      <h2 className="text-h4">The best code</h2>
      <p>
        Rounding surprises up is simple, but wasteful. David Huffman, a student given the choice of a term paper or an
        exam, found the best code of all in 1951. It builds the tree from the leaves up.
      </p>
      <Principle name="Huffman's algorithm">
        <p>
          Start with every symbol as a tree of its own, with its chance as its weight. Join the two lightest trees under
          a new root whose weight is their sum. Repeat until one tree is left.
        </p>
      </Principle>
      <Interactive name="Join the two lightest">
        <p className="text-body text-ink-secondary">
          Step through the joins, and guess each time which two are next. The path from the root down to a letter is its
          codeword. For which sources does the average length equal the entropy?
        </p>
        <HuffmanTree />
      </Interactive>
      <Theorem name="Huffman codes are the best">
        <p>No prefix code has a smaller average length than Huffman&apos;s.</p>
      </Theorem>
      <Proof>
        <p>
          Use induction on the number of symbols. With two, the codewords 0 and 1 are the best there is. Now take{" "}
          <Tex>{"n > 2"}</Tex> symbols, and let <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> be the two that Huffman joins
          first.
        </p>
        <p>
          Some best code has <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> as two leaves under one parent, at the greatest
          depth. In a best tree the deepest leaf has a neighbour under the same parent, or its last bit could be
          dropped. If those two leaves hold other symbols, swap them with <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex>. The
          lighter ones move down and the heavier ones up, so the average does not grow.
        </p>
        <p>
          In such a code replace <Tex>{"x"}</Tex> and <Tex>{"y"}</Tex> by one symbol of chance{" "}
          <Tex>{"p(x) + p(y)"}</Tex> at their parent. The average length falls by exactly <Tex>{"p(x) + p(y)"}</Tex>,
          whatever the rest of the tree. So the code is best for <Tex>{"n"}</Tex> symbols exactly when the smaller one
          is best for <Tex>{"n - 1"}</Tex>. Huffman carries on with that smaller problem, and by induction solves it.
        </p>
      </Proof>
      <p>
        The proof gives a quick way to find the average length: add up the weights of all the joined trees. With a heap
        to hand over the two lightest, <Tex>{"n"}</Tex> symbols take <Tex>{"O(n\\log n)"}</Tex> time.
      </p>
      <Gap>
        <p>
          Best means the best that gives each symbol a whole number of bits. A symbol with chance 0.99 deserves 0.014
          bits and still costs one. Blocks help, but with 256 symbols the table for blocks of <Tex>{"n"}</Tex> has{" "}
          <Tex>{"256^n"}</Tex> rows.
        </p>
      </Gap>
      <Check>
        <p>
          Four symbols have chances 0.3, 0.3, 0.2 and 0.2. Is any codeword shorter than the others in Huffman&apos;s
          code?
        </p>
        <Answer>
          <p>
            No. The first join makes 0.4, so the next two lightest are 0.3 and 0.3, and the last join has both pairs.
            Every codeword has 2 bits, against an entropy of 1.97.
          </p>
        </Answer>
      </Check>
      <Slot id="co-huffman" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="co-prove" />

      <Next>
        <NextLesson id="info-compression">
          Give up on whole codewords. One number can stand for an entire message, at almost exactly its surprise in
          bits, and any model that predicts the next symbol becomes a compressor.
        </NextLesson>
        <p>
          <strong className="font-medium">Files you use every day.</strong> ZIP archives, PNG pictures and pages sent
          over HTTP first replace repeated stretches by short references, and then give what is left a Huffman code.
        </p>
        <p>
          <strong className="font-medium">Shorter descriptions, better models.</strong> A model that lets you describe
          the data, model included, in the fewest bits has found a real pattern in them. This is the minimum description
          length view of learning.
        </p>
      </Next>
    </>
  );
}
