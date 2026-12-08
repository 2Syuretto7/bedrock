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
import { Tex, TexBlock } from "@/components/maths/tex";
import { Slot } from "@/components/lesson/slot";
import { FunctionMachines } from "@/components/viz/lazy";

/** Functions and graphs, lesson 4: composite functions and inverse functions. */
export default function Body() {
  return (
    <>
      <p>
        A shop in Dubai prices a phone in dirhams. One function turns dirhams into rupees; a second adds the import
        duty. To know what the phone costs at home, you run the first and feed its answer to the second. Chaining
        functions like that, and running them backwards, is what this lesson is about.
      </p>

      <h2 className="text-h4">One function after another</h2>
      <Definition term="Composite function">
        <p>
          For functions <Tex>{"f"}</Tex> and <Tex>{"g"}</Tex>, the composite <Tex>{"f(g(x))"}</Tex> puts{" "}
          <Tex>{"x"}</Tex> into <Tex>{"g"}</Tex> and then puts the result into <Tex>{"f"}</Tex>. The inside function
          goes first. It is also written <Tex>{"(f \\circ g)(x)"}</Tex>, read &ldquo;f after g&rdquo;.
        </p>
      </Definition>
      <Example name="Order matters">
        <p>
          With <Tex>{"f(x) = 2x + 1"}</Tex> and <Tex>{"g(x) = x^2"}</Tex>,
        </p>
        <TexBlock>{"f(g(3)) = f(9) = 19, \\qquad g(f(3)) = g(7) = 49."}</TexBlock>
        <p>Squaring and then applying f is not the same as applying f and then squaring.</p>
      </Example>
      <Slot id="co-evaluate" />
      <Principle name="A composite as one rule">
        <p>
          To write <Tex>{"f(g(x))"}</Tex> as one rule, put the whole of <Tex>{"g(x)"}</Tex>, in a bracket, in place of{" "}
          <Tex>{"x"}</Tex> in <Tex>{"f"}</Tex>. With the functions above, <Tex>{"f(g(x)) = 2x^2 + 1"}</Tex>, while{" "}
          <Tex>{"g(f(x)) = (2x + 1)^2 = 4x^2 + 4x + 1"}</Tex>.
        </p>
      </Principle>
      <Slot id="co-formula" />
      <Interactive name="Chain two functions">
        <p className="text-body text-ink-secondary">
          Pick two functions and an input. The input goes through g and then f; beside it is the other order. Then run
          the machines backwards and watch which one has to be undone first.
        </p>
        <FunctionMachines />
      </Interactive>

      <h2 className="text-h4">Undoing a function</h2>
      <Definition term="Inverse function">
        <p>
          The inverse of <Tex>{"f"}</Tex>, written <Tex>{"f^{-1}"}</Tex>, undoes it: whenever <Tex>{"f(a) = b"}</Tex>,{" "}
          <Tex>{"f^{-1}(b) = a"}</Tex>. A function has an inverse only when different inputs always give different
          outputs, or the inverse would not know which input to give back.
        </p>
      </Definition>
      <Principle name="Finding an inverse">
        <p>
          Write <Tex>{"y = f(x)"}</Tex> and make <Tex>{"x"}</Tex> the subject. For <Tex>{"f(x) = 3x - 4"}</Tex>:{" "}
          <Tex>{"y = 3x - 4"}</Tex>, so <Tex>{"x = \\frac{y + 4}{3}"}</Tex>. Renaming the input <Tex>{"x"}</Tex> again,{" "}
          <Tex>{"f^{-1}(x) = \\frac{x + 4}{3}"}</Tex>. Check a value: <Tex>{"f(5) = 11"}</Tex>, and{" "}
          <Tex>{"f^{-1}(11) = 15 \\div 3 = 5"}</Tex>.
        </p>
      </Principle>
      <Slot id="in-find" />
      <Gap>
        <p>
          The <Tex>{"-1"}</Tex> in <Tex>{"f^{-1}"}</Tex> is not a power. For <Tex>{"f(x) = 2x"}</Tex>, the inverse is{" "}
          <Tex>{"f^{-1}(x) = \\frac{x}{2}"}</Tex>, which is not <Tex>{"\\frac{1}{f(x)} = \\frac{1}{2x}"}</Tex>. And{" "}
          <Tex>{"g(x) = x^2"}</Tex> has no inverse over all numbers, since 3 and <Tex>{"-3"}</Tex> both give 9.
        </p>
      </Gap>
      <Slot id="in-notation" />
      <Theorem name="Undo in reverse order">
        <p>
          If <Tex>{"f"}</Tex> and <Tex>{"g"}</Tex> have inverses, then <Tex>{"g^{-1}(f^{-1}(y))"}</Tex> undoes{" "}
          <Tex>{"y = f(g(x))"}</Tex>: for every <Tex>{"x"}</Tex>, <Tex>{"g^{-1}(f^{-1}(f(g(x)))) = x"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Work from the inside. <Tex>{"f^{-1}"}</Tex> undoes <Tex>{"f"}</Tex>, so <Tex>{"f^{-1}(f(g(x))) = g(x)"}</Tex>.
          Then <Tex>{"g^{-1}"}</Tex> undoes <Tex>{"g"}</Tex>, so <Tex>{"g^{-1}(g(x)) = x"}</Tex>.
        </p>
      </Proof>
      <Picture>
        <p>
          Socks, then shoes; to undo, shoes off first, then socks. The last function applied is the first one undone.
        </p>
      </Picture>
      <Slot id="in-reverse" />
      <Check>
        <p>
          A thermometer reads Celsius, and <Tex>{"F = 1.8C + 32"}</Tex> turns that into Fahrenheit. Find the function
          that turns Fahrenheit back into Celsius, and use it on 212 degrees Fahrenheit.
        </p>
        <Answer>
          <p>
            Make <Tex>{"C"}</Tex> the subject: <Tex>{"C = \\frac{F - 32}{1.8}"}</Tex>. Then 212 degrees Fahrenheit is{" "}
            <Tex>{"180 \\div 1.8 = 100"}</Tex> degrees Celsius, the boiling point of water.
          </p>
        </Answer>
      </Check>

      <Next>
        <p>
          <strong className="font-medium">Functions that call themselves.</strong> Next in Python, a function that calls
          itself on a smaller input, and the stack of calls that builds up.
        </p>
        <p>
          <strong className="font-medium">Transforming graphs.</strong> Next in maths, composing with the simplest
          functions of all, adding and multiplying, slides, flips and stretches a graph.
        </p>
        <p>
          <strong className="font-medium">Layers.</strong> A neural network is a composite of many simple functions, one
          layer after another, and it learns by working back through them in reverse order, last layer first, the order
          in which a composite is undone.
        </p>
      </Next>
    </>
  );
}
