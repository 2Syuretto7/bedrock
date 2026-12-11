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
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { GraphBuilder, RootedTree } from "@/components/viz/lazy";

/** Discrete maths and proof, lesson 10: trees, spanning trees and forests, and rooted and binary trees. */
export default function Body() {
  return (
    <>
      <p>
        A graph that keeps everything connected with as few edges as it can is a tree. Trees are the shape of a family
        tree and of folders on a disc, of the cheapest network that reaches every town, of a search spreading out from
        one vertex, and of the data structures that answer a question among millions in twenty steps. A few facts about
        them, each proved here, carry all of that.
      </p>

      <h2 className="text-h4">Trees</h2>
      <Definition term="Tree">
        <p>
          A tree is a connected graph with no cycle. A leaf is a vertex of degree 1. In a tree, every two vertices are
          joined by exactly one path: at least one, as it is connected, and no more, as two different paths between the
          same vertices would make a cycle.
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
          path that joined them.
        </p>
      </Principle>
      <Interactive name="Is it a tree?">
        <p className="text-body text-ink-secondary">
          Switch edges on and off. The reading says whether the graph is a tree, and when it is not, which of the three
          ways to say tree it fails.
        </p>
        <GraphBuilder reading="tree" />
      </Interactive>
      <Gap>
        <p>
          Having <Tex>{"n - 1"}</Tex> edges is not enough on its own. A triangle with a fourth vertex on its own has 4
          vertices and 3 edges, and is neither connected nor free of cycles. It takes two of the three conditions.
        </p>
      </Gap>
      <Slot id="tr-count" />
      <Check>
        <p>A graph has 7 vertices and 6 edges, and it has a cycle. Can it be connected?</p>
        <Answer>
          <p>
            No. Connected with <Tex>{"7 - 1 = 6"}</Tex> edges would make it a tree, and a tree has no cycle.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Spanning trees and forests</h2>
      <Definition term="Spanning tree and forest">
        <p>
          A spanning tree of a connected graph is a tree made of all its vertices and some of its edges. A forest is a
          graph with no cycle, so each of its components is a tree.
        </p>
      </Definition>
      <Principle name="Every connected graph has a spanning tree">
        <p>
          While the graph has a cycle, remove one edge of it: the graph stays connected, as the rest of the cycle still
          joins that edge&rsquo;s ends. Each removal leaves fewer edges, so this stops, at a connected graph with no
          cycle, on all the vertices. A connected graph with <Tex>{"n"}</Tex> vertices and <Tex>{"m"}</Tex> edges keeps{" "}
          <Tex>{"n - 1"}</Tex> of them in a spanning tree, so <Tex>{"m - n + 1"}</Tex> must go, and each of those closes
          a cycle with the tree. A forest of <Tex>{"c"}</Tex> trees on <Tex>{"n"}</Tex> vertices has{" "}
          <Tex>{"n - c"}</Tex> edges, one fewer than vertices in each tree.
        </p>
      </Principle>
      <Example name="Counting trees">
        <p>
          On the vertices <Tex>{"\\{1, 2, 3\\}"}</Tex> there are three trees, each a path with a different vertex in the
          middle. Cayley&rsquo;s formula says that of the <Tex>{"2^{\\binom{n}{2}}"}</Tex> graphs on <Tex>{"n"}</Tex>{" "}
          labelled vertices, exactly <Tex>{"n^{n-2}"}</Tex> are trees: for three vertices, <Tex>{"3^1 = 3"}</Tex> of the
          8. Every tree on <Tex>{"n"}</Tex> labelled vertices is a spanning tree of <Tex>{"K_n"}</Tex>, so{" "}
          <Tex>{"K_n"}</Tex> has <Tex>{"n^{n-2}"}</Tex> spanning trees. Its proofs take longer than this lesson has room
          for; the formula itself is worth knowing.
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

      <h2 className="text-h4">Rooted and binary trees</h2>
      <Definition term="Rooted tree">
        <p>
          Choose one vertex of a tree as its root, and the tree hangs from it. Each other node&rsquo;s parent is the
          next node on its one path to the root, and its children are the nodes whose parent it is. A node&rsquo;s depth
          is its distance from the root, the nodes at one depth make a level, and the tree&rsquo;s height is the
          greatest depth. In a rooted tree a leaf is a node with no children.
        </p>
      </Definition>
      <Definition term="Binary tree">
        <p>
          A binary tree is a rooted tree in which every node has at most two children, each either a left or a right
          child. It is full when every node has no children or two, and complete when every level is full except perhaps
          the last, which is filled from the left. Recursively, a binary tree is either empty or a root with a left
          binary tree and a right binary tree below it.
        </p>
      </Definition>
      <Interactive name="Hang a tree from a root">
        <p className="text-body text-ink-secondary">
          Choose a tree and a root. The same tree, hung from a different vertex, has different parents, levels, height
          and leaves, and the reading compares its size with the most that could fit in its height.
        </p>
        <RootedTree />
      </Interactive>
      <Theorem name="How many nodes fit">
        <p>
          A binary tree of height <Tex>{"h"}</Tex> has at most <Tex>{"2^h"}</Tex> leaves and at most{" "}
          <Tex>{"2^{h+1} - 1"}</Tex> nodes. So a binary tree with <Tex>{"n"}</Tex> nodes has height at least{" "}
          <Tex>{"\\log_2(n + 1) - 1"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          By induction on <Tex>{"h"}</Tex>. A tree of height 0 is a single node, a leaf: <Tex>{"1 = 2^0"}</Tex> leaf and{" "}
          <Tex>{"1 = 2^1 - 1"}</Tex> node. For <Tex>{"h \\ge 1"}</Tex>, the root has a left and a right subtree, each
          empty or of height at most <Tex>{"h - 1"}</Tex>, so by the hypothesis each has at most <Tex>{"2^{h-1}"}</Tex>{" "}
          leaves and <Tex>{"2^h - 1"}</Tex> nodes. The root is not a leaf, so the tree has at most{" "}
          <Tex>{"2 \\cdot 2^{h-1} = 2^h"}</Tex> leaves and <Tex>{"1 + 2(2^h - 1) = 2^{h+1} - 1"}</Tex> nodes. Then{" "}
          <Tex>{"n \\le 2^{h+1} - 1"}</Tex> gives <Tex>{"h \\ge \\log_2(n + 1) - 1"}</Tex>.
        </p>
      </Proof>
      <p>
        Level by level, the same count reads: depth <Tex>{"d"}</Tex> holds at most <Tex>{"2^d"}</Tex> nodes, and{" "}
        <Tex>{"1 + 2 + \\dots + 2^h = 2^{h+1} - 1"}</Tex>. A tree whose nodes have at most <Tex>{"k"}</Tex> children
        holds at most <Tex>{"k^d"}</Tex> nodes at depth <Tex>{"d"}</Tex>, and so at most{" "}
        <Tex>{"1 + k + \\dots + k^h"}</Tex> in all. And a full binary tree always has one more leaf than nodes with
        children, which the proofs at the end ask you to show.
      </p>
      <Principle name="A tree in a list">
        <p>
          A complete binary tree needs no pointers. Number its nodes level by level, left to right, from 1 at the root:
          the children of node <Tex>{"i"}</Tex> are <Tex>{"2i"}</Tex> and <Tex>{"2i + 1"}</Tex>, its parent is{" "}
          <Tex>{"\\lfloor i/2 \\rfloor"}</Tex>, and it sits at depth <Tex>{"\\lfloor \\log_2 i \\rfloor"}</Tex>, as
          depth <Tex>{"d"}</Tex> holds numbers <Tex>{"2^d"}</Tex> to <Tex>{"2^{d+1} - 1"}</Tex>. A Python list counts
          from 0, so there everything moves down one.
        </p>
        <CodeBlock>{`tree = ["a", "b", "c", "d", "e", "f"]
i = 1
print(tree[2 * i + 1], tree[2 * i + 2], tree[(i - 1) // 2])`}</CodeBlock>
        <p>
          This prints <Code>d e a</Code>: the children of <Code>&quot;b&quot;</Code>, at index 1, are at 3 and 4, and
          its parent is the root, at 0.
        </p>
      </Principle>
      <Example name="Twenty questions">
        <p>
          A game of twenty questions, each answered yes or no, is a binary tree: each question a node with two children,
          and each thing the questions can single out a leaf. A tree of height 20 has at most{" "}
          <Tex>{"2^{20} = 1{,}048{,}576"}</Tex> leaves, so twenty questions can tell apart about a million things, and
          no more, however clever they are.
        </p>
      </Example>
      <Slot id="rt-levels" />
      <Check>
        <p>What is the fewest nodes a binary tree of height 4 can have, and how many leaves has it then?</p>
        <Answer>
          <p>
            5 nodes and 1 leaf: a single path down from the root, one node at each depth from 0 to 4. A height of 4
            needs a node at depth 4, and that node&rsquo;s path to the root passes through every depth above it.
          </p>
        </Answer>
      </Check>

      <h2 className="text-h4">Prove it</h2>
      <Slot id="tr-prove" />

      <Next>
        <NextLesson id="ds-complexity">
          Data structures and algorithms starts here: how the number of steps a program takes grows with its input,
          written in big O.
        </NextLesson>
        <p>
          <strong className="font-medium">Heaps.</strong> A heap is a complete binary tree kept in a list, exactly as
          above, with every parent at most its children. Its height is about <Tex>{"\\log_2 n"}</Tex>, so adding or
          taking the smallest item takes about that many steps.
        </p>
        <p>
          <strong className="font-medium">Searching graphs.</strong> Breadth-first search, spreading out from a vertex a
          layer at a time, keeps for each vertex it reaches the edge it arrived by. Those edges make a spanning tree:
          the tree of shortest paths from the start.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> Discrete maths and proof ends in written proofs
          that use the whole module, from sets, functions and countability through induction, recurrences and
          congruences to graphs and trees.
        </p>
      </Next>
    </>
  );
}
