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
import { ArithmeticCoder } from "@/components/viz/lazy";

/** Information theory, lesson 7: entropy rate, arithmetic coding, and perplexity and bits per byte. */
export default function Body() {
  return (
    <>
      <p>
        So far every symbol was drawn afresh. Text is not like that. After <em>th</em> an <em>e</em> is likely, and
        after <em>q</em> a <em>u</em> is almost sure. A code that ignores the past pays for surprises that were no
        surprise.
      </p>

      <h2 className="text-h4">Sources with memory</h2>
      <p>
        By the chain rule a message of <Tex>{"n"}</Tex> symbols has entropy{" "}
        <Tex>{"H(X_1) + H(X_2 \\mid X_1) + \\cdots + H(X_n \\mid X_1, \\dots, X_{n-1})"}</Tex>. Each term is what is
        still new in a symbol once everything before it is known. A source is <em>stationary</em> when any run of
        symbols has the same chances wherever in the message it starts.
      </p>
      <Definition term="Entropy rate">
        <p>
          The <em>entropy rate</em> of a source is its entropy for each symbol in the long run,{" "}
          <Tex>{"\\mathcal H = \\lim_{n \\to \\infty} \\frac1n H(X_1, \\dots, X_n)"}</Tex>.
        </p>
      </Definition>
      <Theorem name="Memory only helps">
        <p>
          For a stationary source <Tex>{"H(X_n \\mid X_1, \\dots, X_{n-1})"}</Tex> never grows with <Tex>{"n"}</Tex>,
          and its limit is the entropy rate. So <Tex>{"\\mathcal H \\le H(X_1)"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Write <Tex>{"h_n"}</Tex> for that conditional entropy. In <Tex>{"h_{n+1}"}</Tex> forget the first symbol.
          Knowing less cannot lower an entropy, so <Tex>{"h_{n+1} \\le H(X_{n+1} \\mid X_2, \\dots, X_n)"}</Tex>, which
          is <Tex>{"h_n"}</Tex>, as the source is stationary.
        </p>
        <p>
          The <Tex>{"h_n"}</Tex> never rise and never go below 0, so they settle at a limit. By the chain rule{" "}
          <Tex>{"\\frac1n H(X_1, \\dots, X_n)"}</Tex> is the average of <Tex>{"h_1, \\dots, h_n"}</Tex>, and the
          averages of a sequence that settles at a limit settle there too.
        </p>
      </Proof>
      <p>
        In a Markov chain the present state is all of the past that matters. Once the chain has reached its stationary
        distribution <Tex>{"\\pi"}</Tex>, the rate is the entropy of a row of the transition matrix, averaged over how
        often the chain is in that state:
      </p>
      <TexBlock>{"\\mathcal H = \\sum_i \\pi_i \\, H(\\text{row } i)."}</TexBlock>
      <Example name="Dry days and wet days">
        <p>
          A dry day is followed by a dry one with chance 0.9, and a wet day by a wet one with chance 0.5. In the long
          run <Tex>{"\\frac56"}</Tex> of the days are dry. The rows have entropies 0.469 and 1, so the rate is{" "}
          <Tex>{"\\frac56(0.469) + \\frac16(1) \\approx 0.557"}</Tex> bits a day. Someone who only knew how often it
          rains would need 0.650. The difference, 0.093, is the mutual information between one day and the next.
        </p>
      </Example>
      <p>
        If all 26 letters were equally likely, each would hold 4.7 bits. Shannon had people guess the next letter of an
        English text and put its entropy rate near 1 bit a letter. Most of what we write, a good reader could have
        filled in.
      </p>
      <Check>
        <p>
          A source repeats the pattern <em>abab…</em> for ever, but starts at <em>a</em> or <em>b</em> with a fair coin.
          What is the entropy of one symbol, and what is the entropy rate?
        </p>
        <Answer>
          <p>
            One symbol has 1 bit. After the first, all the others are known, so <Tex>{"n"}</Tex> symbols together have 1
            bit as well, and the rate is 0.
          </p>
        </Answer>
      </Check>
      <Slot id="cp-rate" />

      <h2 className="text-h4">One number for a whole message</h2>
      <p>
        To reach the entropy rate, a code must give each symbol its surprise given the past, and a surprise is rarely a
        whole number of bits. Huffman&apos;s code rounds at every symbol. <em>Arithmetic coding</em> rounds once, at the
        end.
      </p>
      <Principle name="Arithmetic coding">
        <p>
          Start with the interval from 0 to 1. Cut it into one part for each symbol that may come next, as wide as its
          chance, and keep the part of the symbol that does come. Repeat inside that part. At the end send the shortest
          string of bits that picks out a place inside the interval that is left.
        </p>
      </Principle>
      <p>
        Every step multiplies the width by the chance of the symbol. So the last interval is exactly as wide as the
        chance of the whole message.
      </p>
      <Example name="The message aab">
        <p>
          With chances 0.7, 0.2 and 0.1 for <em>a</em>, <em>b</em> and <em>c</em>, the intervals are{" "}
          <Tex>{"[0, 0.7)"}</Tex>, <Tex>{"[0, 0.49)"}</Tex> and <Tex>{"[0.343, 0.441)"}</Tex>. The last is 0.098 wide.
          The numbers whose bits begin 0110 run from 0.375 to 0.4375, inside it, so 4 bits name the message. Its
          surprise is 3.35.
        </p>
      </Example>
      <Theorem name="Two bits for the whole message">
        <p>
          A message of chance <Tex>{"w"}</Tex> can be named with fewer than <Tex>{"\\log\\frac1w + 2"}</Tex> bits.
        </p>
      </Theorem>
      <Proof>
        <p>
          Let the interval start at <Tex>{"s"}</Tex>, and take{" "}
          <Tex>{"k = \\left\\lceil\\log\\frac1w\\right\\rceil + 1"}</Tex> bits, fewer than{" "}
          <Tex>{"\\log\\frac1w + 2"}</Tex>. Then <Tex>{"2^{-k} \\le \\frac w2"}</Tex>. The first multiple of{" "}
          <Tex>{"2^{-k}"}</Tex> at or after <Tex>{"s"}</Tex> is less than <Tex>{"s + 2^{-k}"}</Tex>. Write it with{" "}
          <Tex>{"k"}</Tex> bits. The numbers that begin with those bits end by{" "}
          <Tex>{"s + 2 \\cdot 2^{-k} \\le s + w"}</Tex>, so all of them are inside the interval.
        </p>
      </Proof>
      <p>
        The decoder finds the part that the number lies in, writes down its symbol, and goes on inside that part, with
        the same chances as the sender. So the chances may change at every step, as long as both sides can work them out
        from the symbols so far. Any model that predicts the next symbol will do, a language model among them:
      </p>
      <TexBlock>
        {
          "\\begin{aligned} \\text{bits} < {}& \\sum_t \\log\\frac{1}{q(x_t \\mid x_1, \\dots, x_{t-1})} \\\\ &+ 2. \\end{aligned}"
        }
      </TexBlock>
      <Interactive name="Shrink the interval">
        <p className="text-body text-ink-secondary">
          Spell a message with likely letters, then one with unlikely letters. Which letters shrink the interval most?
          Then change the model and keep the message. When is the wrong model expensive?
        </p>
        <ArithmeticCoder />
      </Interactive>
      <Gap>
        <p>
          Two details matter in practice. The decoder must know where to stop, so the sender adds an end symbol or sends
          the length first. And both sides must get exactly the same chances. One float that rounds differently on
          another machine, and everything after it decodes to nonsense.
        </p>
      </Gap>
      <Check>
        <p>
          A model gives chance 1 to a symbol, and it does come. How many bits does it add? What happens if the model
          gives chance 0 to a symbol that then comes?
        </p>
        <Answer>
          <p>
            None: the interval stays as it is. With chance 0 its part has no width, so the message cannot be coded at
            all. That is an infinite surprise.
          </p>
        </Answer>
      </Check>
      <Slot id="cp-coder" />

      <h2 className="text-h4">The loss is a file size</h2>
      <p>
        So a model with a loss of <Tex>{"\\ell"}</Tex> bits a token turns a text of <Tex>{"T"}</Tex> tokens into a file
        of about <Tex>{"\\ell T"}</Tex> bits. To train on cross-entropy is to make that file small. The loss of a
        perfect model is the entropy rate, and any other pays its divergence from the truth on top.
      </p>
      <Definition term="Perplexity">
        <p>
          The <em>perplexity</em> of a model on a text is <Tex>{"2^{\\ell}"}</Tex>, where <Tex>{"\\ell"}</Tex> is its
          average surprise in bits a token. With a loss in nats it is <Tex>{"e^{\\ell}"}</Tex>, which is the same
          number.
        </p>
      </Definition>
      <p>
        A fair die with <Tex>{"k"}</Tex> sides has perplexity <Tex>{"k"}</Tex>. So a perplexity of 8 means that the
        model is as unsure, on average, as if it chose evenly among 8 tokens each time.
      </p>
      <Picture>
        <p>
          Think of the average surprise as the depth of a tree of yes-or-no questions, and of the perplexity as the
          number of leaves at that depth. One more bit of loss doubles the leaves.
        </p>
      </Picture>
      <p>
        A token is whatever the tokeniser says it is, so losses for each token cannot be compared between two models
        with different tokenisers. Bytes are the same for everyone.
      </p>
      <Definition term="Bits per byte">
        <p>
          The <em>bits per byte</em> of a model on a text are the total surprise in bits, divided by the bytes of the
          text. Divide 8 by it, and you have how many times smaller the text becomes.
        </p>
      </Definition>
      <Example name="Two tokenisers">
        <p>
          Model A loses 3 bits a token, and a token covers 5 bytes. Model B loses 2 bits a token, and a token covers 2.5
          bytes. B looks better by the token: a perplexity of 4 against 8. But A takes 0.6 bits per byte and B takes
          0.8, so A is the better model of the text.
        </p>
      </Example>
      <Gap>
        <p>
          A small loss on text the model was trained on proves little, since it may know the text by heart. And a model
          is no free compressor: whoever unpacks the file needs the model too, with all its gigabytes of weights.
        </p>
      </Gap>
      <Check>
        <p>A model&apos;s loss falls from 2.0 to 1.9 nats a token. By what factor does its perplexity change?</p>
        <Answer>
          <p>
            By <Tex>{"e^{-0.1} \\approx 0.905"}</Tex>, so it falls by about 9.5 per cent, wherever it started. A
            difference in loss is a ratio in perplexity.
          </p>
        </Answer>
      </Check>
      <Slot id="cp-perplexity" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="cp-prove" />

      <Next>
        <NextLesson id="nm-floating-point">
          An arithmetic coder&apos;s interval shrinks until no ordinary float can tell its two ends apart. The next module
          is about the numbers machines really use: how they are stored, how they go wrong, and how to compute well with
          them all the same.
        </NextLesson>
        <p>
          <strong className="font-medium">Pretraining.</strong> A language model is trained on one thing, the surprise
          of the next token. Everything else it can do has to be learnt because it makes that number smaller.
        </p>
        <p>
          <strong className="font-medium">Scaling laws.</strong> The loss falls as a power of the model&apos;s size and
          of the data, towards a floor. That floor is the entropy rate of text.
        </p>
        <p>
          <strong className="font-medium">Fine-tuning and distillation.</strong> A small model learns from a large one
          by making a divergence small, and reinforcement learning uses one as a leash. Which way round it is written
          decides what the model leaves out.
        </p>
      </Next>
    </>
  );
}
