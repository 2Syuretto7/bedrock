import { Definition, Example, Gap, Picture } from "@/components/lesson/blocks";
import { Question } from "@/components/lesson/question";
import { Tex, TexBlock } from "@/components/maths/tex";

/** Maths 2, lesson 4: ratios, sharing in a ratio, unit rates and proportion. */
export default function Body() {
  return (
    <>
      <p>Last time, you turned recurring decimals back into fractions. Once more:</p>
      <Question id="ra-recall" hints={["The block 45 has 2 digits, so multiply by 100.", "Subtract, then simplify."]}>
        <p>
          Write <Tex>{"0.\\overline{45} = 0.4545\\ldots"}</Tex> as a fraction in simplest form.
        </p>
      </Question>
      <p>
        A dataset is split 80 per cent for training, 10 for validation and 10 for testing. A screen is 16 by 9. A
        recipe needs two cups of rice for every three of water. Each of these compares amounts with one another rather
        than with a whole, and that is what a ratio does. Ratios lead straight to proportion, the simplest and most
        useful kind of relationship between two quantities.
      </p>

      <h2 className="text-h4">Ratios</h2>
      <Definition term="Ratio">
        <p>
          A <em>ratio</em> <Tex>{"a : b"}</Tex>, read &ldquo;a to b&rdquo;, says there are a of one thing for every b
          of another. Like a fraction, it keeps its meaning when both parts are multiplied or divided by the same number,
          so <Tex>{"2 : 3 = 4 : 6 = 20 : 30"}</Tex>. Its simplest form uses the smallest whole numbers: divide both parts
          by their gcd.
        </p>
      </Definition>
      <Question id="ra-simplify" hints={["Find gcd(18, 24).", "Divide both parts by it, keeping the order."]}>
        <p>
          Which is <Tex>{"18 : 24"}</Tex> in simplest form?
        </p>
      </Question>
      <p>
        A ratio can compare more than two things, as in <Tex>{"8 : 1 : 1"}</Tex>, and its parts need not be whole:{" "}
        <Tex>{"1.5 : 2"}</Tex> doubles to <Tex>{"3 : 4"}</Tex>.
      </p>
      <Gap>
        <p>
          A ratio compares parts with each other; a fraction compares a part with the whole. If cats and dogs are in the
          ratio <Tex>{"3 : 5"}</Tex>, the cats are not <Tex>{"\\tfrac{3}{5}"}</Tex> of the animals. Add the parts to find
          the whole first.
        </p>
      </Gap>
      <Question id="ra-part-whole" hints={["For every 3 cats there are 5 dogs: how many animals is that?", "What fraction of those are cats?"]}>
        <p>
          A shelter has cats and dogs in the ratio <Tex>{"3 : 5"}</Tex>. What fraction of the animals are cats?
        </p>
      </Question>

      <h2 className="text-h4">Sharing in a ratio</h2>
      <p>To share an amount in a ratio, count the parts, find what one part is worth, then hand out the parts.</p>
      <Example name="Sharing ₹900 in the ratio 1 : 2">
        <p>
          There are <Tex>{"1 + 2 = 3"}</Tex> parts, so one part is <Tex>{"900 \\div 3 = 300"}</Tex>. The shares are ₹300
          and <Tex>{"2 \\times 300 = 600"}</Tex>. Check: 300 + 600 = 900, and 300 : 600 = 1 : 2.
        </p>
      </Example>
      <Question id="ra-share" hints={["How many parts are there altogether?", "Find one part, then the largest share."]}>
        <p>
          ₹1,200 is shared in the ratio <Tex>{"2 : 3 : 5"}</Tex>. How many rupees is the largest share?
        </p>
      </Question>
      <Question id="ra-reverse" hints={["How many parts does the ratio have, and how many is the test set?", "If one part is 5,000, what is the whole?"]}>
        <p>
          A dataset is split into training, validation and test sets in the ratio <Tex>{"8 : 1 : 1"}</Tex>. The test set
          has 5,000 examples. How many examples are there in all?
        </p>
      </Question>
      <p>
        Writing a ratio as <Tex>{"1 : n"}</Tex> makes ratios easy to compare. Divide both parts by the first, and the
        second tells you how many for each one.
      </p>
      <Question id="ra-unit-ratio" hints={["Divide both parts by 4."]}>
        <p>
          Write <Tex>{"4 : 10"}</Tex> in the form <Tex>{"1 : n"}</Tex>. What is n?
        </p>
      </Question>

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
      <p>
        Most proportion problems fall to one move: find the unit rate, then multiply. Going through one unit is called
        the unitary method.
      </p>
      <Question id="ra-rate" hints={["How many images in one minute?", "Multiply by 15."]}>
        <p>A GPU labels 1,800 images in 4 minutes. At the same rate, how many does it label in 15 minutes?</p>
      </Question>
      <Question id="ra-best-buy" hints={["Work out the price of one kilogram of each.", "750 g is 0.75 kg."]}>
        <p>Which pack of rice is cheaper per gram?</p>
      </Question>
      <Question id="ra-proportional" hints={["Work out y ÷ x for each pair.", "In direct proportion, it is the same every time."]}>
        <p>In which of these is y directly proportional to x?</p>
      </Question>
      <Gap>
        <p>
          Not every pair of quantities that move together is in direct proportion. Some move in opposite directions:
          twice as many workers finish in half the time. That is <em>inverse proportion</em>, where the product{" "}
          <Tex>{"x \\times y"}</Tex> stays the same instead of the ratio. Before scaling, ask whether more of one should
          give more or less of the other.
        </p>
      </Gap>
      <Question id="ra-inverse" hints={["How many machine-hours does the whole job take?", "Share that among 15 machines."]}>
        <p>
          Six machines finish a job in 10 hours. How many hours would 15 machines take, working at the same rate?
        </p>
      </Question>

      <h2 className="text-h4">Scale</h2>
      <p>
        A map, a model and a scaled drawing all keep every length in the same ratio to the real thing. A scale of{" "}
        <Tex>{"1 : 50{,}000"}</Tex> means 1 unit on the map is 50,000 of the same unit on the ground.
      </p>
      <Question id="ra-scale" hints={["Multiply the map length by 50,000.", "100 cm make a metre and 1,000 m make a kilometre."]}>
        <p>
          On a map with scale <Tex>{"1 : 50{,}000"}</Tex>, two villages are 3.2 cm apart. How many kilometres apart are
          they?
        </p>
      </Question>
      <Picture>
        <p>
          Proportion is the first model of the world you can write down, and it is everywhere in machine learning
          engineering. Training time is roughly proportional to the number of tokens; memory to the number of
          parameters. The famous scaling laws go one step further: they say how loss changes as a model grows, and
          they start from the same question you asked here, what happens to one quantity when another is multiplied.
        </p>
        <TexBlock>{"\\text{time} \\approx \\frac{\\text{tokens}}{\\text{tokens per second}}"}</TexBlock>
      </Picture>

      <h2 className="text-h4">What this opens</h2>
      <p>
        You can now compare, share and scale. Direct proportion is the line <Tex>{"y = kx"}</Tex>, the first function
        you will graph in Maths 4. Next in Python: the types underneath every value, and the value that stands for
        nothing at all. Then percentages, which are ratios out of a hundred.
      </p>
    </>
  );
}
