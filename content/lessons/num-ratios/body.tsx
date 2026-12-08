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
} from "@/components/lesson/blocks";
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { RatioSplitter } from "@/components/viz/lazy";

/** Fractions, ratios and percentages, lesson 4: ratios, sharing in a ratio, unit rates and proportion. */
export default function Body() {
  return (
    <>
      <p>
        A dataset is split 80 per cent for training, 10 for validation and 10 for testing. A screen is 16 by 9. A recipe
        needs two cups of rice for every three of water. Each of these compares amounts with one another rather than
        with a whole, and that is what a ratio does. Ratios lead straight to proportion, the simplest and most useful
        kind of relationship between two quantities.
      </p>

      <h2 className="text-h4">Ratios</h2>
      <Definition term="Ratio">
        <p>
          A <em>ratio</em> <Tex>{"a : b"}</Tex>, read &ldquo;a to b&rdquo;, says there are a of one thing for every b of
          another. Like a fraction, it keeps its meaning when both parts are multiplied or divided by the same number,
          so <Tex>{"2 : 3 = 4 : 6 = 20 : 30"}</Tex>. Its simplest form uses the smallest whole numbers: divide both
          parts by their gcd.
        </p>
      </Definition>
      <Slot id="ra-simplify" />
      <p>
        A ratio can compare more than two things, as in <Tex>{"8 : 1 : 1"}</Tex>, and its parts need not be whole:{" "}
        <Tex>{"1.5 : 2"}</Tex> doubles to <Tex>{"3 : 4"}</Tex>.
      </p>
      <Gap>
        <p>
          A ratio compares parts with each other; a fraction compares a part with the whole. If cats and dogs are in the
          ratio <Tex>{"3 : 5"}</Tex>, the cats are not <Tex>{"\\tfrac{3}{5}"}</Tex> of the animals. Add the parts to
          find the whole first.
        </p>
      </Gap>
      <Slot id="ra-part-whole" />

      <h2 className="text-h4">Sharing in a ratio</h2>
      <p>To share an amount in a ratio, count the parts, find what one part is worth, then hand out the parts.</p>
      <Example name="Sharing ₹900 in the ratio 1 : 2">
        <p>
          There are <Tex>{"1 + 2 = 3"}</Tex> parts, so one part is <Tex>{"900 \\div 3 = 300"}</Tex>. The shares are ₹300
          and <Tex>{"2 \\times 300 = 600"}</Tex>. Check: 300 + 600 = 900, and 300 : 600 = 1 : 2.
        </p>
      </Example>
      <Check>
        <p>
          Share 56 sweets in the ratio <Tex>{"3 : 4"}</Tex>.
        </p>
        <Answer>
          <p>
            24 and 32. There are <Tex>{"3 + 4 = 7"}</Tex> parts, so one part is <Tex>{"56 \\div 7 = 8"}</Tex>. The
            shares are <Tex>{"3 \\times 8 = 24"}</Tex> and <Tex>{"4 \\times 8 = 32"}</Tex>, which add back to 56.
          </p>
        </Answer>
      </Check>
      <Interactive name="Sharing">
        <p className="text-body text-ink-secondary">
          Choose a ratio and an amount. Count the parts, find what one part is worth, then hand the parts out.
        </p>
        <RatioSplitter />
      </Interactive>
      <Slot id="ra-share" />
      <p>
        Writing a ratio as <Tex>{"1 : n"}</Tex> makes ratios easy to compare. Divide both parts by the first, and the
        second tells you how many for each one.
      </p>
      <Slot id="ra-unit-ratio" />

      <h2 className="text-h4">Proportion</h2>
      <p>
        Two quantities are in <em>direct proportion</em> when doubling one doubles the other, tripling one triples the
        other, and so on. Then their ratio never changes.
      </p>
      <Definition term="Direct proportion">
        <p>
          y is directly proportional to x when <Tex>{"y = kx"}</Tex> for a fixed number k, the{" "}
          <em>constant of proportionality</em>. Then <Tex>{"y \\div x = k"}</Tex> for every pair. The amount for one
          unit of x, k itself, is the <em>unit rate</em>: rupees per kilogram, images per minute, tokens per second.
        </p>
      </Definition>
      <p>Most proportion problems fall to one move.</p>
      <Principle name="The unitary method">
        <p>
          When two quantities are in direct proportion, find the unit rate, the amount for one unit, then multiply it by
          the number of units you want.
        </p>
      </Principle>
      <Slot id="ra-rate" />
      <Gap>
        <p>
          Not every pair of quantities that move together is in direct proportion. Some move in opposite directions:
          twice as many workers finish in half the time. That is <em>inverse proportion</em>, where the product{" "}
          <Tex>{"x \\times y"}</Tex> stays the same instead of the ratio. Before scaling, ask whether more of one should
          give more or less of the other.
        </p>
      </Gap>
      <Check>
        <p>A taxi charges ₹50 to start and then ₹20 a kilometre. Is the fare directly proportional to the distance?</p>
        <Answer>
          <p>
            No. 1 km costs ₹70 and 2 km costs ₹90, not twice as much: the fare to distance ratio changes, from 70 to 45
            rupees a kilometre. The starting charge breaks the proportion. Only the ₹20 a kilometre part is proportional
            to the distance.
          </p>
        </Answer>
      </Check>
      <Slot id="ra-inverse" />

      <h2 className="text-h4">Scale</h2>
      <p>
        A map, a model and a scaled drawing all keep every length in the same ratio to the real thing. A scale of{" "}
        <Tex>{"1 : 50{,}000"}</Tex> means 1 unit on the map is 50,000 of the same unit on the ground.
      </p>
      <Slot id="ra-scale" />
      <Picture>
        <p>
          Proportion is the first model of the world you can write down, and it is everywhere in machine learning
          engineering. Training time is roughly proportional to the number of tokens; memory to the number of
          parameters. The famous scaling laws go one step further: they say how loss changes as a model grows, and they
          start from the same question you asked here, what happens to one quantity when another is multiplied.
        </p>
        <TexBlock>{"\\text{time} \\approx \\frac{\\text{tokens}}{\\text{tokens per second}}"}</TexBlock>
      </Picture>

      <Next>
        <p>
          <strong className="font-medium">Types.</strong> Next in Python: the types underneath every value, and the
          value that stands for nothing at all.
        </p>
        <p>
          <strong className="font-medium">Percentages.</strong> Then percentages, which are ratios out of a hundred.
        </p>
        <p>
          <strong className="font-medium">Functions and graphs.</strong> You can now compare, share and scale. Direct
          proportion is the line <Tex>{"y = kx"}</Tex>, the first function you will graph in Functions and graphs.
        </p>
      </Next>
    </>
  );
}
