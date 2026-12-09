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

/** Discrete maths and proof, lesson 5: graphs, and trees. */
export default function Body() {
  return (
    <>
      <p>
        A graph is the simplest picture of things and the connections between them: people and friendships, cities and
        roads, computers and cables, the steps of a computation and what each needs first. Strip away what the things
        are, keep only which pairs are joined, and the same few ideas answer questions about all of them.
      </p>

      <h2 className="text-h4">Graphs</h2>
      <Definition term="Graph">
        <p>
          A graph <Tex>{"G = (V, E)"}</Tex> is a set <Tex>{"V"}</Tex> of vertices and a set <Tex>{"E"}</Tex> of edges,
          each edge a set <Tex>{"\\{u, v\\}"}</Tex> of two different vertices, written <Tex>{"uv"}</Tex>, or 1–2 when
          the vertices are numbered. Then <Tex>{"u"}</Tex> and <Tex>{"v"}</Tex> are adjacent, or neighbours. The degree{" "}
          <Tex>{"\\deg(v)"}</Tex> of a vertex is how many edges it is in. The complete graph <Tex>{"K_n"}</Tex> has{" "}
          <Tex>{"n"}</Tex> vertices and every one of the <Tex>{"\\binom{n}{2}"}</Tex> possible edges.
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
          number of handshakes, an even number. So it cannot be done, however the handshakes are arranged.
        </p>
      </Example>
      <Principle name="Graphs in a program">
        <p>
          A program keeps a graph as an adjacency list: a dictionary from each vertex to the set of its neighbours. An
          edge goes in both sets.
        </p>
        <CodeBlock>{`graph = {"a": {"b", "c"}, "b": {"a"}, "c": {"a", "d"}, "d": {"c"}}
degrees = {v: len(graph[v]) for v in graph}
print(sum(degrees.values()) // 2)`}</CodeBlock>
        <p>This prints 3, the number of edges, by the handshake lemma: every edge is counted once from each end.</p>
      </Principle>
      <Slot id="gr-degree" />
      <Definition term="Paths, cycles and components">
        <p>
          A path is a list of different vertices, each adjacent to the next; its length is its number of edges. A cycle
          is a path of three or more vertices whose last vertex is adjacent to its first, closing it up. A graph is
          connected when there is a path between every two vertices. Being joined by a path is an equivalence relation,
          and its classes are the connected components: the separate pieces the graph falls into.
        </p>
      </Definition>
      <Interactive name="Edges on six vertices">
        <p className="text-body text-ink-secondary">
          Switch edges on and off. Watch the degrees and the handshake lemma&rsquo;s two counts, the components, and
          when the graph is a tree, which the second part of the lesson is about.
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
          not; only which pairs are joined counts. Two drawings that look different can be one graph, and a graph whose
          edges cross in one drawing may have another drawing in which none do.
        </p>
      </Gap>
      <Slot id="gr-paths" />
      <Check>
        <p>A graph has five vertices, with degrees 3, 3, 2, 2 and 1. How many edges has it?</p>
        <Answer>
          <p>
            No graph has those degrees. They add to 11, and by the handshake lemma the degrees of any graph add to an
            even number.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Trees</h2>
      <Definition term="Tree">
        <p>
          A tree is a connected graph with no cycle. A forest is a graph with no cycle, so each of its components is a
          tree. A leaf is a vertex of degree 1. In a tree, every two vertices are joined by exactly one path: at least
          one, as it is connected, and no more, as two different paths between the same vertices would make a cycle.
        </p>
      </Definition>
      <Theorem name="Edges of a tree">
        <p>
          Every tree with <Tex>{"n \\ge 1"}</Tex> vertices has exactly <Tex>{"n - 1"}</Tex> edges.
        </p>
      </Theorem>
      <Proof>
        <p>
          By strong induction on <Tex>{"n"}</Tex>. A tree with one vertex has no edge. Let <Tex>{"n \\ge 2"}</Tex>, and
          remove any edge <Tex>{"uv"}</Tex> of the tree. Now <Tex>{"u"}</Tex> cannot reach <Tex>{"v"}</Tex>, as a path
          between them would close a cycle with <Tex>{"uv"}</Tex>, and every other vertex still reaches one of them,
          along its old path to <Tex>{"u"}</Tex>. So two components are left, both trees, with <Tex>{"n_1"}</Tex> and{" "}
          <Tex>{"n_2"}</Tex> vertices, where <Tex>{"n_1 + n_2 = n"}</Tex> and both are less than <Tex>{"n"}</Tex>. By
          the hypothesis they have <Tex>{"n_1 - 1"}</Tex> and <Tex>{"n_2 - 1"}</Tex> edges, so the tree had{" "}
          <Tex>{"(n_1 - 1) + (n_2 - 1) + 1 = n - 1"}</Tex>.
        </p>
      </Proof>
      <Principle name="Three ways to say tree">
        <p>
          For a graph with <Tex>{"n"}</Tex> vertices, any two of these give the third: it is connected; it has no cycle;
          it has <Tex>{"n - 1"}</Tex> edges. A tree is minimally connected, as removing any edge disconnects it, and
          maximally acyclic, as adding any edge between two of its vertices closes exactly one cycle, through the one
          path that joined them. A forest of <Tex>{"c"}</Tex> trees on <Tex>{"n"}</Tex> vertices has{" "}
          <Tex>{"n - c"}</Tex> edges.
        </p>
      </Principle>
      <Slot id="tr-count" />
      <Definition term="Spanning tree">
        <p>
          A spanning tree of a connected graph is a tree made of all its vertices and some of its edges. Every connected
          graph has one: while there is a cycle, remove one of its edges, which leaves the graph connected. A connected
          graph with <Tex>{"n"}</Tex> vertices and <Tex>{"m"}</Tex> edges keeps <Tex>{"n - 1"}</Tex> of them in a
          spanning tree, so <Tex>{"m - n + 1"}</Tex> must go.
        </p>
      </Definition>
      <Example name="Counting trees">
        <p>
          On the vertices <Tex>{"\\{1, 2, 3\\}"}</Tex> there are three trees, each a path with a different vertex in the
          middle. Cayley&rsquo;s formula, proved in a later module, says that of the <Tex>{"2^{\\binom{n}{2}}"}</Tex>{" "}
          graphs on <Tex>{"n"}</Tex> labelled vertices, exactly <Tex>{"n^{n-2}"}</Tex> are trees: for three vertices,{" "}
          <Tex>{"3^1 = 3"}</Tex> of the 8.
        </p>
      </Example>
      <Slot id="tr-spanning" />
      <Check>
        <p>A forest has 20 vertices and is made of 3 trees. How many edges has it?</p>
        <Answer>
          <p>
            17. Trees with <Tex>{"n_1"}</Tex>, <Tex>{"n_2"}</Tex> and <Tex>{"n_3"}</Tex> vertices have one edge fewer
            than vertices each, so <Tex>{"(n_1 - 1) + (n_2 - 1) + (n_3 - 1) = 20 - 3"}</Tex>.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="gr-prove" />

      <Next>
        <NextLesson id="ds-complexity">
          Data structures and algorithms starts here: how the number of steps a program takes grows with its input,
          written in big O.
        </NextLesson>
        <p>
          <strong className="font-medium">Searching graphs.</strong> Breadth-first search finds the shortest path from a
          vertex to every other, a layer at a time, with a queue; depth-first search goes as far as it can before
          turning back, and finds components and cycles. Both run on adjacency lists like the one above.
        </p>
        <p>
          <strong className="font-medium">Networks as graphs.</strong> A neural network&rsquo;s computation is a graph
          with directions and no cycles: each value is computed from the ones before it. Training works backwards
          through that graph, every step of every model.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> Discrete maths and proof ends in four written
          proofs that use the whole module: sets, functions and relations, induction, congruences and graphs.
        </p>
      </Next>
    </>
  );
}
