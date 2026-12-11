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
import { CodeBlock } from "@/components/lesson/code-block";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { GraphBuilder } from "@/components/viz/lazy";

/** Discrete maths and proof, lesson 9: graphs, their components, and drawing them in one stroke. */
export default function Body() {
  return (
    <>
      <p>
        A graph is the simplest picture of things and the connections between them: people and friendships, cities and
        roads, computers and cables, the steps of a computation and what each needs first. Strip away what the things
        are, keep only which pairs are joined, and the same few ideas answer questions about all of them: how many
        connections there are, which things can reach which, and whether a route can use every connection exactly once.
      </p>

      <h2 className="text-h4">Graphs</h2>
      <Definition term="Graph">
        <p>
          A graph <Tex>{"G = (V, E)"}</Tex> is a set <Tex>{"V"}</Tex> of vertices and a set <Tex>{"E"}</Tex> of edges,
          each edge a set <Tex>{"\\{u, v\\}"}</Tex> of two different vertices, written <Tex>{"uv"}</Tex>, or 1–2 when
          the vertices are numbered. Then <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> are adjacent, or neighbours. The degree{" "}
          <Tex>{"\\deg(v)"}</Tex> of a vertex is how many edges it is in. The complete graph <Tex>{"K_n"}</Tex> has{" "}
          <Tex>{"n"}</Tex> vertices and every one of the <Tex>{"\\binom{n}{2}"}</Tex> possible edges, and the complement
          of a graph has the same vertices and exactly the edges the graph lacks.
        </p>
      </Definition>
      <Theorem name="The handshake lemma">
        <p>
          In every graph, <Tex>{"\\sum_{v \\in V} \\deg(v) = 2|E|"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          Count the pairs (vertex, edge at that vertex) two ways. Vertex by vertex, they number{" "}
          <Tex>{"\\sum \\deg(v)"}</Tex>. Edge by edge, each edge has exactly two ends, so they number{" "}
          <Tex>{"2|E|"}</Tex>.
        </p>
      </Proof>
      <Example name="An impossible party">
        <p>
          Can seven people each shake hands with exactly three of the others? Make each person a vertex and each
          handshake an edge. The degrees would add to <Tex>{"7 \\times 3 = 21"}</Tex>, but they must add to twice the
          number of handshakes, an even number. So it cannot be done, however the handshakes are arranged. In the same
          way, every graph has an even number of vertices of odd degree, which the proofs at the end ask you to show.
        </p>
      </Example>
      <Principle name="Graphs in a program">
        <p>
          A program keeps a graph as an adjacency list: a dictionary from each vertex to the set of its neighbours. An
          edge goes in both sets, so the sizes of the sets are the degrees.
        </p>
        <CodeBlock>{`graph = {"a": {"b", "c"}, "b": {"a"}, "c": {"a", "d"}, "d": {"c"}}
degrees = {v: len(graph[v]) for v in graph}
print(sum(degrees.values()) // 2)`}</CodeBlock>
        <p>This prints 3, the number of edges, by the handshake lemma: every edge is counted once from each end.</p>
      </Principle>
      <Slot id="gr-degree" />
      <Check>
        <p>A graph has five vertices, with degrees 3, 3, 2, 2 and 1. How many edges has it?</p>
        <Answer>
          <p>
            No graph has those degrees. They add to 11, and by the handshake lemma the degrees of any graph add to an
            even number.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Paths, cycles and components</h2>
      <Definition term="Paths, cycles and components">
        <p>
          A walk is a list of vertices, each adjacent to the next. A path is a walk whose vertices are all different;
          its length is its number of edges, and the distance between two vertices is the length of a shortest path
          between them. A cycle is a path of three or more vertices whose last vertex is adjacent to its first, closing
          it up. A graph is connected when there is a path between every two vertices. Being joined by a path is an
          equivalence relation, and its classes are the connected components: the separate pieces the graph falls into.
        </p>
      </Definition>
      <Principle name="Edges and components">
        <p>
          A graph with no edges on <Tex>{"n"}</Tex> vertices has <Tex>{"n"}</Tex> components, and adding an edge joins
          at most two components into one. So a graph with <Tex>{"n"}</Tex> vertices and <Tex>{"m"}</Tex> edges has at
          least <Tex>{"n - m"}</Tex> components, and a connected graph on <Tex>{"n"}</Tex> vertices has at least{" "}
          <Tex>{"n - 1"}</Tex> edges. An edge on a cycle joins nothing new: removing it leaves every component as it
          was, as the rest of the cycle still joins its ends.
        </p>
      </Principle>
      <Interactive name="Edges on six vertices">
        <p className="text-body text-ink-secondary">
          Switch edges on and off. Watch the degrees and the handshake lemma&rsquo;s two counts, the components, and
          whether some edge lies on a cycle and so can go without splitting anything.
        </p>
        <GraphBuilder />
      </Interactive>
      <Example name="A ring modulo n">
        <p>
          Take vertices <Tex>{"0, 1, \\dots, 9"}</Tex> and join each <Tex>{"i"}</Tex> to <Tex>{"i + 4"}</Tex> and{" "}
          <Tex>{"i - 4"}</Tex> modulo 10. From 0, the paths reach 4, 8, 2, 6 and back to 0: the even numbers, and never
          an odd one. In general, the vertices reachable from 0 are the combinations of <Tex>{"k"}</Tex> and{" "}
          <Tex>{"n"}</Tex> reduced modulo <Tex>{"n"}</Tex>, which by Bézout are the multiples of{" "}
          <Tex>{"d = \\gcd(n, k)"}</Tex>. So there are <Tex>{"d"}</Tex> components, one for each class of congruence
          modulo <Tex>{"d"}</Tex>, and the ring is connected exactly when <Tex>{"\\gcd(n, k) = 1"}</Tex>.
        </p>
      </Example>
      <Gap>
        <p>
          A drawing is not the graph. The same graph can be drawn with its vertices anywhere and its edges crossing or
          not; only which pairs are joined counts. Two drawings that look different can be one graph, and two vertices
          drawn far apart may be adjacent while two drawn side by side are in different components.
        </p>
      </Gap>
      <Slot id="gr-paths" />
      <Check>
        <p>
          A path runs from <Tex>{"u"}</Tex> to <Tex>{"v"}</Tex>, and another from <Tex>{"v"}</Tex> to <Tex>{"w"}</Tex>.
          Put end to end, are they always a path from <Tex>{"u"}</Tex> to <Tex>{"w"}</Tex>?
        </p>
        <Answer>
          <p>
            No: the two can share a vertex besides <Tex>{"v"}</Tex>, and a path may not repeat one. Together they are a
            walk, and a walk that visits a vertex twice can skip everything between the two visits. Doing that until no
            vertex repeats leaves a path from <Tex>{"u"}</Tex> to <Tex>{"w"}</Tex>, which is why being joined by a path
            is transitive.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Euler paths and circuits</h2>
      <p>
        In 1736 the city of Königsberg had seven bridges joining four pieces of land, and its people asked whether a
        walk could cross every bridge exactly once. Euler answered with the first theorem about graphs, and it needed
        nothing but the degrees.
      </p>
      <Definition term="Euler path and Euler circuit">
        <p>
          An Euler path is a walk that uses every edge of a graph exactly once; it may pass through a vertex many times.
          An Euler circuit is an Euler path that ends where it starts. A graph has one exactly when it can be drawn in
          one stroke, without lifting the pen or going over an edge twice.
        </p>
      </Definition>
      <Theorem name="Euler's theorem">
        <p>
          A connected graph with at least one edge has an Euler circuit exactly when every vertex has even degree. It
          has an Euler path that is not a circuit exactly when exactly two vertices have odd degree, and every such path
          starts at one of them and ends at the other.
        </p>
      </Theorem>
      <Proof>
        <p>
          First, the degrees. Each time a walk passes through a vertex it uses two of the vertex&rsquo;s edges, one in
          and one out. So in an Euler circuit every degree is even, and in an Euler path only the two ends, where it
          starts by going out and finishes by coming in, have odd degree.
        </p>
        <p>
          Now the other way, by strong induction on the number of edges. Let the graph be connected, with every degree
          even. Start at any vertex <Tex>{"v"}</Tex> and walk along edges not yet used for as long as you can. Arriving
          at a vertex <Tex>{"w \\ne v"}</Tex> has used an odd number of its edges, so one is left and the walk goes on:
          it can only stop at <Tex>{"v"}</Tex>, closing up into a circuit <Tex>{"C"}</Tex>. Remove the edges of{" "}
          <Tex>{"C"}</Tex>. Every degree drops by an even number and stays even, and each component of what is left has
          fewer edges, so by the hypothesis each one with an edge has an Euler circuit of its own. Each shares a vertex
          with <Tex>{"C"}</Tex>, as the graph was connected. Walk round <Tex>{"C"}</Tex>, and on first reaching each
          component go round its circuit before carrying on: that uses every edge exactly once.
        </p>
        <p>
          If exactly two vertices, <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex>, have odd degree, add a new vertex joined to
          both. Now every degree is even, so there is an Euler circuit; taking away the new vertex and its two edges
          leaves an Euler path from <Tex>{"a"}</Tex> to <Tex>{"b"}</Tex>.
        </p>
      </Proof>
      <Example name="The bridges of Königsberg">
        <p>
          Make each piece of land a vertex and each bridge an edge; two bridges join the same pieces twice, and the
          theorem holds for such graphs too. The island had five bridges and the other three pieces three each: four odd
          vertices. So no walk crossed every bridge once, and no amount of trying would have found one.
        </p>
      </Example>
      <Principle name="The fewest strokes">
        <p>
          A connected graph with <Tex>{"2k"}</Tex> vertices of odd degree, <Tex>{"k \\ge 1"}</Tex>, can be drawn in{" "}
          <Tex>{"k"}</Tex> strokes, each edge once, and no fewer. Every stroke uses two edges at each vertex it passes
          through, so an odd vertex must be the end of some stroke, and <Tex>{"k - 1"}</Tex> strokes have too few ends.
          And <Tex>{"k"}</Tex> are enough: join a new vertex to all <Tex>{"2k"}</Tex> odd vertices, take an Euler
          circuit of the result, and remove the new vertex, which cuts the circuit into <Tex>{"k"}</Tex> strokes.
        </p>
      </Principle>
      <Interactive name="Drawing in one stroke">
        <p className="text-body text-ink-secondary">
          Switch edges on and off. The vertices of odd degree are filled, and the reading says whether one stroke can
          draw the graph, from where, and if not, how many strokes it takes.
        </p>
        <GraphBuilder reading="strokes" />
      </Interactive>
      <Gap>
        <p>
          An Euler path uses every edge once, not every vertex once. A path through every vertex exactly once is a
          Hamiltonian path, and nothing as simple as Euler&rsquo;s test is known for it: no fast method is known that
          decides whether a graph has one, and finding one is among the hardest problems computers are asked to solve.
        </p>
      </Gap>
      <Slot id="ep-euler" />
      <Check>
        <p>
          A cycle of six vertices has one more edge, joining two opposite vertices. Can it be drawn in one stroke, and
          if so, where must the stroke start?
        </p>
        <Answer>
          <p>
            Yes. The two ends of the extra edge have degree 3 and the other four have degree 2, so exactly two vertices
            are odd. There is an Euler path, and it must start at one end of the extra edge and finish at the other.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="gr-prove" />

      <Next>
        <NextLesson id="dm-trees">
          Trees: the graphs that connect their vertices with as few edges as possible, with exactly one path between any
          two, and the rooted trees that programs use to hold data.
        </NextLesson>
        <p>
          <strong className="font-medium">Searching graphs.</strong> Breadth-first search finds the distance from a
          vertex to every other, a layer at a time, with a queue; depth-first search goes as far as it can before
          turning back, and finds components and cycles. Both run on adjacency lists like the one above.
        </p>
        <p>
          <strong className="font-medium">Networks as graphs.</strong> A neural network&rsquo;s computation is a graph
          with directions and no cycles: each value is computed from the ones before it. Training works backwards
          through that graph, every step of every model.
        </p>
      </Next>
    </>
  );
}
