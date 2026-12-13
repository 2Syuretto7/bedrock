import {
  Answer,
  Check,
  Definition,
  Example,
  Gap,
  Interactive,
  Next,
  Principle,
  Proof,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Slot } from "@/components/lesson/slot";
import { Tex, TexBlock } from "@/components/maths/tex";
import { BackpropSteps } from "@/components/viz/lazy";

/** Multivariable and matrix calculus, lesson 6: computational graphs, backpropagation and a layer's gradients. */
export default function Body() {
  return (
    <>
      <p>
        Training a network means finding the gradient of one number, the loss, with respect to millions of weights,
        millions of times. The chain rule says what the gradient is; backpropagation is the way of working it out that
        makes training possible, at about the cost of evaluating the loss itself.
      </p>

      <h2 className="text-h4">Computational graphs</h2>
      <Definition term="Computational graph">
        <p>
          A <em>computational graph</em> writes a function as a list of values <Tex>{"v_1, v_2, \\dots, v_N"}</Tex>.
          Each is either an input or the result of one elementary operation, such as <Tex>{"+"}</Tex>,{" "}
          <Tex>{"\\times"}</Tex>, <Tex>{"\\sin"}</Tex> or <Tex>{"\\exp"}</Tex>, on earlier values, its{" "}
          <em>arguments</em>; the last is the output. An edge runs from each argument to the node that uses it.
          Computing the values in order is the <em>forward pass</em>.
        </p>
      </Definition>
      <Example name="A value used twice">
        <p>
          <Tex>{"f(x, y) = (x + y)\\,y"}</Tex> is the graph
        </p>
        <TexBlock>{"v_1 = x, \\quad v_2 = y, \\quad v_3 = v_1 + v_2, \\quad v_4 = v_3 \\cdot v_2."}</TexBlock>
        <p>
          <Tex>{"v_2"}</Tex> has two edges out, to <Tex>{"v_3"}</Tex> and to <Tex>{"v_4"}</Tex>: the value{" "}
          <Tex>{"y"}</Tex> fans out. At <Tex>{"(2, 3)"}</Tex> the forward pass gives <Tex>{"v_3 = 5"}</Tex> and{" "}
          <Tex>{"v_4 = 15"}</Tex>.
        </p>
      </Example>
      <Principle name="Local derivatives">
        <p>
          Each node needs only the derivatives of its own operation with respect to its own arguments: 1 for each
          argument of a sum, the other factor for a product, <Tex>{"\\cos u"}</Tex> for <Tex>{"\\sin u"}</Tex>,{" "}
          <Tex>{"\\sigma(u)(1 - \\sigma(u))"}</Tex> for the sigmoid <Tex>{"\\sigma(u) = 1/(1 + e^{-u})"}</Tex>. These
          need the values from the forward pass, and they are all the calculus the method uses.
        </p>
      </Principle>
      <Gap>
        <p>
          A value used twice is one node with two edges out, not two nodes. Forgetting the second edge is the commonest
          mistake in writing backpropagation by hand.
        </p>
      </Gap>
      <Check>
        <p>
          With one node for each input and each operation, how many nodes has the graph of{" "}
          <Tex>{"f(x, y) = e^{xy} + y"}</Tex>, and which one fans out?
        </p>
        <Answer>
          <p>
            Five: <Tex>{"x"}</Tex>, <Tex>{"y"}</Tex>, <Tex>{"xy"}</Tex>, <Tex>{"e^{xy}"}</Tex> and the sum.{" "}
            <Tex>{"y"}</Tex> fans out, to the product and to the sum.
          </p>
        </Answer>
      </Check>
      <Slot id="bp-graphs" />

      <h2 className="text-h4">Backpropagation</h2>
      <Definition term="Adjoint">
        <p>
          For a graph with output <Tex>{"L"}</Tex>, the <em>adjoint</em> of a node is{" "}
          <Tex>{"\\bar v_j = \\partial L / \\partial v_j"}</Tex>: how fast the output changes as that one value does,
          with the nodes before it held still and the nodes after it recomputed.
        </p>
      </Definition>
      <Theorem name="The backward pass">
        <p>
          <Tex>{"\\bar v_N = 1"}</Tex>, and for every other node, summing over the nodes <Tex>{"v_k"}</Tex> that use{" "}
          <Tex>{"v_j"}</Tex> as an argument,
        </p>
        <TexBlock>{"\\bar v_j = \\sum_{k} \\bar v_k\\, \\frac{\\partial v_k}{\\partial v_j}."}</TexBlock>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"\\bar v_N = \\partial L / \\partial L = 1"}</Tex>. For another node, a change in <Tex>{"v_j"}</Tex>{" "}
          reaches <Tex>{"L"}</Tex> only through the nodes that use it, its children <Tex>{"v_k"}</Tex>, so{" "}
          <Tex>{"L"}</Tex> is a function of <Tex>{"v_j"}</Tex> through them. Each <Tex>{"v_k"}</Tex> moves at rate{" "}
          <Tex>{"\\partial v_k / \\partial v_j"}</Tex>, and <Tex>{"L"}</Tex> moves with each child at rate{" "}
          <Tex>{"\\bar v_k"}</Tex>, so the chain rule along the path{" "}
          <Tex>{"v_j \\mapsto (v_{k_1}, v_{k_2}, \\dots)"}</Tex> gives the sum. Every child comes after{" "}
          <Tex>{"v_j"}</Tex>, so going from the output back, each <Tex>{"\\bar v_k"}</Tex> is known when it is needed.
        </p>
      </Proof>
      <Example name="Backwards through the fan-out">
        <p>
          For <Tex>{"f = (x + y)\\,y"}</Tex> at <Tex>{"(2, 3)"}</Tex>: <Tex>{"\\bar v_4 = 1"}</Tex>. The product sends{" "}
          <Tex>{"\\bar v_3 = 1 \\cdot v_2 = 3"}</Tex> and gives <Tex>{"v_2"}</Tex> a share{" "}
          <Tex>{"1 \\cdot v_3 = 5"}</Tex>. The sum passes <Tex>{"\\bar v_3 = 3"}</Tex> on unchanged to both its
          arguments: <Tex>{"\\bar v_1 = 3"}</Tex>, and <Tex>{"v_2"}</Tex> gets a second share, making{" "}
          <Tex>{"\\bar v_2 = 5 + 3 = 8"}</Tex>. So <Tex>{"\\nabla f = (3, 8)"}</Tex>, which is{" "}
          <Tex>{"(y,\\ x + 2y)"}</Tex>, as differentiating directly says.
        </p>
      </Example>
      <Principle name="Why it is cheap">
        <p>
          The backward pass does a little work on each edge once, so it costs a small multiple of the forward pass,
          however many inputs there are, and it ends with the derivative with respect to every input at once. Finding
          the gradient one input at a time, by finite differences say, costs a forward pass for each input: a million
          passes for a million weights. The price of backpropagation is memory: the forward values are kept for the
          backward pass.
        </p>
      </Principle>
      <Interactive name="Backpropagation, step by step">
        <p className="text-body text-ink-secondary">
          Step through a graph&rsquo;s forward pass, node by node, and then its backward pass, edge by edge from the
          output. Watch the adjoint of a value that fans out collect a share from each of its children.
        </p>
        <BackpropSteps />
      </Interactive>
      <Gap>
        <p>
          A node&rsquo;s adjoint is complete only when every child has sent its share. Working through the nodes in the
          reverse of the forward order guarantees it.
        </p>
      </Gap>
      <Check>
        <p>
          By backpropagation, find <Tex>{"\\nabla f"}</Tex> for <Tex>{"f(x, y) = xy + x"}</Tex> at <Tex>{"(3, 4)"}</Tex>
          .
        </p>
        <Answer>
          <p>
            The sum passes 1 to <Tex>{"xy"}</Tex> and 1 to <Tex>{"x"}</Tex>. The product sends{" "}
            <Tex>{"1 \\cdot y = 4"}</Tex> to <Tex>{"x"}</Tex> and <Tex>{"1 \\cdot x = 3"}</Tex> to <Tex>{"y"}</Tex>. So{" "}
            <Tex>{"\\bar x = 4 + 1 = 5"}</Tex> and <Tex>{"\\bar y = 3"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="bp-backprop" />

      <h2 className="text-h4">A layer&rsquo;s gradients</h2>
      <Theorem name="The gradients of a linear layer">
        <p>
          Let <Tex>{"z = Wx + b"}</Tex>, with <Tex>{"W"}</Tex> an <Tex>{"m \\times n"}</Tex> matrix, and let{" "}
          <Tex>{"\\delta = \\partial L / \\partial z"}</Tex>, a column of <Tex>{"m"}</Tex> entries. Then
        </p>
        <TexBlock>
          {
            "\\frac{\\partial L}{\\partial x} = W^{\\mathsf T}\\delta, \\qquad \\frac{\\partial L}{\\partial W} = \\delta x^{\\mathsf T}, \\qquad \\frac{\\partial L}{\\partial b} = \\delta."
          }
        </TexBlock>
      </Theorem>
      <Proof>
        <p>
          <Tex>{"z_i = \\sum_j W_{ij}x_j + b_i"}</Tex>. The input <Tex>{"x_j"}</Tex> reaches every <Tex>{"z_i"}</Tex>,
          at rate <Tex>{"W_{ij}"}</Tex>, so{" "}
          <Tex>{"\\frac{\\partial L}{\\partial x_j} = \\sum_i \\delta_i W_{ij} = (W^{\\mathsf T}\\delta)_j"}</Tex>. The
          weight <Tex>{"W_{ij}"}</Tex> reaches only <Tex>{"z_i"}</Tex>, at rate <Tex>{"x_j"}</Tex>, so{" "}
          <Tex>{"\\frac{\\partial L}{\\partial W_{ij}} = \\delta_i x_j"}</Tex>, the entry of{" "}
          <Tex>{"\\delta x^{\\mathsf T}"}</Tex>. The bias <Tex>{"b_i"}</Tex> reaches only <Tex>{"z_i"}</Tex>, at rate 1.
        </p>
      </Proof>
      <Principle name="Through an activation">
        <p>
          A layer goes on with <Tex>{"a = \\sigma(z)"}</Tex>, applied to each entry. Each <Tex>{"a_i"}</Tex> depends on{" "}
          <Tex>{"z_i"}</Tex> alone, so its Jacobian is diagonal, and
        </p>
        <TexBlock>
          {"\\delta = \\frac{\\partial L}{\\partial z} = \\frac{\\partial L}{\\partial a} \\odot \\sigma'(z),"}
        </TexBlock>
        <p>
          with <Tex>{"\\odot"}</Tex> multiplying entry by entry. For ReLU, <Tex>{"\\sigma(z) = \\max(z, 0)"}</Tex>,{" "}
          <Tex>{"\\sigma'"}</Tex> is 1 where <Tex>{"z > 0"}</Tex> and 0 where <Tex>{"z < 0"}</Tex>: the gradient passes
          through the units that fired and stops at the rest.
        </p>
      </Principle>
      <Example name="One layer and a squared error">
        <p>
          For <Tex>{"L = \\tfrac{1}{2}\\|Wx - t\\|^2"}</Tex>, <Tex>{"\\delta = Wx - t"}</Tex>, the error, and{" "}
          <Tex>{"\\frac{\\partial L}{\\partial W} = (Wx - t)\\,x^{\\mathsf T}"}</Tex>. A step of gradient descent
          changes each weight <Tex>{"W_{ij}"}</Tex> in proportion to the error at output <Tex>{"i"}</Tex> times the
          input <Tex>{"x_j"}</Tex>. For a batch of inputs, the gradients add:{" "}
          <Tex>{"\\sum_n \\delta^{(n)} x^{(n)\\mathsf T}"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          Check the shapes. <Tex>{"\\delta"}</Tex> is <Tex>{"m \\times 1"}</Tex> and <Tex>{"x"}</Tex> is{" "}
          <Tex>{"n \\times 1"}</Tex>, so <Tex>{"\\delta x^{\\mathsf T}"}</Tex> is <Tex>{"m \\times n"}</Tex>, like{" "}
          <Tex>{"W"}</Tex>, and <Tex>{"W^{\\mathsf T}\\delta"}</Tex> is <Tex>{"n \\times 1"}</Tex>, like{" "}
          <Tex>{"x"}</Tex>. <Tex>{"W\\delta"}</Tex> or <Tex>{"x\\delta^{\\mathsf T}"}</Tex> would not fit.
        </p>
      </Gap>
      <Check>
        <p>
          <Tex>{"W = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}"}</Tex>, <Tex>{"x = (1, 1)"}</Tex> and{" "}
          <Tex>{"\\delta = (1, -1)"}</Tex>. Find <Tex>{"\\partial L / \\partial x"}</Tex> and{" "}
          <Tex>{"\\partial L / \\partial W"}</Tex>.
        </p>
        <Answer>
          <p>
            <Tex>{"W^{\\mathsf T}\\delta = (1, 2 - 1) = (1, 1)"}</Tex>, and{" "}
            <Tex>{"\\delta x^{\\mathsf T} = \\begin{pmatrix} 1 & 1 \\\\ -1 & -1 \\end{pmatrix}"}</Tex>.
          </p>
        </Answer>
      </Check>
      <Slot id="bp-layers" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="bp-prove" />

      <Next>
        <NextLesson id="mv-autodiff">
          Automatic differentiation: forward mode with dual numbers, reverse mode as backpropagation made general, when
          each wins, and how to check a gradient against finite differences.
        </NextLesson>
        <p>
          <strong className="font-medium">Deep networks.</strong> A deep network repeats the layer many times, and{" "}
          <Tex>{"\\delta"}</Tex> is multiplied by a <Tex>{"W^{\\mathsf T}"}</Tex> and a <Tex>{"\\sigma'"}</Tex> at each.
          Products of many factors shrink or grow fast, which is why gradients vanish or explode, and why residual
          connections and careful initialisation exist.
        </p>
      </Next>
    </>
  );
}
