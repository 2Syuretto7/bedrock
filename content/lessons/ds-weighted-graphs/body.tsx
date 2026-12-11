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
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { WeightedSteps } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 11: Dijkstra's algorithm, union–find and minimum spanning trees. */
export default function Body() {
  return (
    <>
      <p>
        Searching a graph, the last lesson, counted edges: the fewest steps from a start. But roads have lengths, links
        have delays and flights have prices, and the cheapest route may take more steps. Put a number, a <em>weight</em>
        , on every edge, and keep the graph as a dictionary of dictionaries:
      </p>
      <CodeBlock>{`graph = {
    "A": {"B": 4, "C": 2}, "B": {"A": 4, "C": 1, "D": 5}, "C": {"A": 2, "B": 1, "D": 8, "E": 7},
    "D": {"B": 5, "C": 8, "E": 2, "F": 6}, "E": {"C": 7, "D": 2, "F": 3}, "F": {"D": 6, "E": 3},
}`}</CodeBlock>
      <p>
        The length of a path is the sum of its weights. The edge from A to B costs 4, but the path from A through C to B
        costs only 3.
      </p>

      <h2 className="text-h4">Shortest paths</h2>
      <Definition term="Dijkstra's algorithm">
        <p>
          Keep, for every vertex reached, the shortest distance from the start found so far. Then, again and again, take
          the vertex not yet settled with the smallest such distance and <em>settle</em> it: its distance is now final.
          Offer each of its neighbours the distance through it, and wherever the settled distance plus the edge&rsquo;s
          weight beats the neighbour&rsquo;s best, that becomes its best.
        </p>
      </Definition>
      <CodeBlock>{`import heapq


def dijkstra(graph, start):
    dist = {start: 0}
    settled = set()
    heap = [(0, start)]
    while heap:
        d, v = heapq.heappop(heap)
        if v in settled:
            continue  # an old entry, from before v's distance fell
        settled.add(v)
        for w, weight in graph[v].items():
            if d + weight < dist.get(w, float("inf")):
                dist[w] = d + weight
                heapq.heappush(heap, (dist[w], w))
    return dist`}</CodeBlock>
      <Example name="From A">
        <p>
          <Code>dijkstra(graph, &quot;A&quot;)</Code> settles A at 0, then C at 2, then B at 3, through C rather than by
          its own edge. D comes next at 8, through B; then E at 9, through C, though the edge from D is lighter; and
          last F at 12, through E. It returns{" "}
          <Code>
            {"{"}&apos;A&apos;: 0, &apos;B&apos;: 3, &apos;C&apos;: 2, &apos;D&apos;: 8, &apos;E&apos;: 9,
            &apos;F&apos;: 12{"}"}
          </Code>
          , in the order the vertices were first reached.
        </p>
      </Example>
      <Principle name="Why the nearest is safe">
        <p>
          When a vertex is the nearest not yet settled, every other route to it must leave the settled vertices
          somewhere, at a vertex already at least as far away, and the weights after that can only add to the length,
          never take from it. So no route found later can beat its distance.
        </p>
      </Principle>
      <Principle name="Parents, and the cost">
        <p>
          To rebuild a route, record each vertex&rsquo;s <em>parent</em>, the vertex its best distance came through,
          whenever that distance falls, and walk the parents back from the goal, as with breadth-first search. Each edge
          can push at most one entry onto the heap, and an entry for a vertex already settled is popped and skipped, so
          the heap never holds more than <Tex>{"E + 1"}</Tex> entries and the algorithm takes time in proportion to{" "}
          <Tex>{"(V + E) \\log V"}</Tex>.
        </p>
      </Principle>
      <Slot id="dj-run" />

      <Gap>
        <p>
          Dijkstra&rsquo;s algorithm needs every weight to be zero or more. With a negative edge, a vertex settled early
          can turn out to have a cheaper route through a vertex further away, and the algorithm never goes back to it.
          Graphs with negative weights need the Bellman&ndash;Ford algorithm, which relaxes every edge{" "}
          <Tex>{"V - 1"}</Tex> times, in time <Tex>{"VE"}</Tex>. And with every weight 1, a heap is wasted:
          breadth-first search settles the vertices in the same order with a plain queue.
        </p>
      </Gap>
      <Check>
        <p>
          A directed graph has the edges A to B of weight 2, A to C of weight 3, and C to B of weight &minus;2. What
          distance does Dijkstra&rsquo;s algorithm from A give B, and what is the true shortest distance?
        </p>
        <Answer>
          <p>
            It settles B at 2, since 2 is less than C&rsquo;s 3, and never looks at B again. The true shortest distance
            is 1, by A to C to B: the negative edge makes the farther vertex the better way through.
          </p>
        </Answer>
      </Check>
      <Slot id="dj-limits" />

      <h2 className="text-h4">Union&ndash;find</h2>
      <Definition term="Union–find">
        <p>
          Union&ndash;find keeps elements in sets that only ever merge. Each set is a tree of parent references whose
          root names the set: <Code>find(x)</Code> follows parents from <Code>x</Code> up to the root, and{" "}
          <Code>union(a, b)</Code> hangs one root below the other. Two elements are in the same set exactly when{" "}
          <Code>find</Code> gives them the same root.
        </p>
      </Definition>
      <CodeBlock>{`parent = list(range(n))  # every element starts as the root of its own set
size = [1] * n


def find(x):
    root = x
    while parent[root] != root:
        root = parent[root]
    while parent[x] != root:  # path compression: point the whole path at the root
        parent[x], x = root, parent[x]
    return root


def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb:
        return False  # already in one set
    if size[ra] < size[rb]:
        ra, rb = rb, ra
    parent[rb] = ra  # union by size: the smaller tree goes below the larger
    size[ra] += size[rb]
    return True`}</CodeBlock>
      <Principle name="Two tricks">
        <p>
          Union by size hangs the smaller tree below the larger, so an element sinks a level only when the set it is in
          at least doubles: no element is ever more than <Tex>{"\\log_2 n"}</Tex> levels deep. Path compression points
          every node a <Code>find</Code> passes straight at the root, so the next <Code>find</Code> from any of them
          takes one step. Together they make any <Tex>{"m"}</Tex> operations on <Tex>{"n"}</Tex> elements take time in
          proportion to <Tex>{"m \\, \\alpha(n)"}</Tex>, where <Tex>{"\\alpha"}</Tex>, the inverse of Ackermann&rsquo;s
          function, is at most 4 for any <Tex>{"n"}</Tex> that could be written down: constant time each, amortised.
        </p>
      </Principle>
      <TryIt id="wg-try-compress">
        <p>
          Run it. Each line strings <Tex>{"n"}</Tex> elements into one long chain, the worst a union with no rule about
          sizes can make, and finds every element in turn, counting the steps up the chain: without compression and with
          it.
        </p>
      </TryIt>
      <Slot id="uf-ops" />
      <Example name="What union–find answers">
        <p>
          Whether two vertices are joined, while the edges of a graph arrive one at a time, and how many pieces the
          graph is in: each <Code>union</Code> that returns <Code>True</Code> joins two pieces into one. Whether a new
          edge would close a cycle: it would exactly when its ends already have the same root. The same structure groups
          pixels of one colour in an image and accounts that share an email address.
        </p>
      </Example>
      <Slot id="uf-uses" />

      <h2 className="text-h4">Minimum spanning trees</h2>
      <Definition term="Minimum spanning tree">
        <p>
          A <em>spanning tree</em> of a connected graph is a set of <Tex>{"V - 1"}</Tex> of its edges that joins every
          vertex and has no cycle. A <em>minimum spanning tree</em> is one whose weights add up to as little as
          possible: the cheapest way to wire every house to the network, or to lay pipe to every town.
        </p>
      </Definition>
      <Definition term="Kruskal's algorithm">
        <p>
          Take the edges from lightest to heaviest, and keep each edge whose ends are not yet joined, skipping any that
          would close a cycle. Union&ndash;find answers the question, and joins the ends when the edge is kept.
        </p>
      </Definition>
      <CodeBlock>{`def kruskal(n, edges):  # edges as (weight, a, b), vertices 0 to n - 1
    tree = []
    for weight, a, b in sorted(edges):
        if union(a, b):
            tree.append((a, b, weight))
    return tree`}</CodeBlock>
      <p>
        On the graph above it keeps B&ndash;C of weight 1, A&ndash;C and D&ndash;E of weight 2, and E&ndash;F of weight
        3. It skips A&ndash;B, since A and B are already joined through C, keeps B&ndash;D of weight 5, and skips the
        rest: five edges, weighing 13 in all. Sorting the edges takes time in proportion to <Tex>{"E \\log E"}</Tex>,
        which outweighs all the work of union&ndash;find.
      </p>
      <Slot id="mst-kruskal" />

      <Theorem name="The cut property">
        <p>
          Split the vertices of a connected graph into two groups. A lightest edge with one end in each group belongs to
          some minimum spanning tree.
        </p>
      </Theorem>
      <Proof>
        <p>
          Take a minimum spanning tree <Tex>{"T"}</Tex> and a lightest edge <Tex>{"e"}</Tex> across the split, from{" "}
          <Tex>{"u"}</Tex> to <Tex>{"v"}</Tex>. If <Tex>{"T"}</Tex> holds <Tex>{"e"}</Tex>, there is nothing to do.
          Otherwise <Tex>{"T"}</Tex> joins <Tex>{"u"}</Tex> to <Tex>{"v"}</Tex> by a path, which starts in one group and
          ends in the other, so it crosses the split along some edge <Tex>{"f"}</Tex>. Adding <Tex>{"e"}</Tex> to{" "}
          <Tex>{"T"}</Tex> closes a cycle through <Tex>{"f"}</Tex>, and removing <Tex>{"f"}</Tex> leaves a spanning tree
          again, of weight <Tex>{"w(T) + w(e) - w(f) \\le w(T)"}</Tex>, since no edge across the split is lighter than{" "}
          <Tex>{"e"}</Tex>. So it is a minimum spanning tree too, and it holds <Tex>{"e"}</Tex>.
        </p>
      </Proof>
      <Principle name="Prim's algorithm">
        <p>
          Grow one tree from any vertex: again and again, add the lightest edge with exactly one end in the tree. Each
          such edge is a lightest edge across the split between the tree and the rest, so by the cut property it belongs
          to a minimum spanning tree. So does each edge Kruskal&rsquo;s algorithm keeps, as a lightest edge across the
          split between the set of one of its ends and everything else. With a heap, Prim&rsquo;s algorithm is
          Dijkstra&rsquo;s with one change: an edge&rsquo;s own weight in place of <Code>d + weight</Code>.
        </p>
      </Principle>
      <Interactive name="Three greedy algorithms">
        <p className="text-body text-ink-secondary">
          Step through Dijkstra&rsquo;s algorithm, Prim&rsquo;s and Kruskal&rsquo;s on the graph above. Prim&rsquo;s and
          Kruskal&rsquo;s choose their edges in different orders and end with the same tree, of weight 13. The tree of
          shortest paths from A is a different one: it reaches E by C&ndash;E, which no minimum spanning tree uses.
        </p>
        <WeightedSteps />
      </Interactive>
      <Check>
        <p>
          An edge is heavier than every other edge on some cycle of a graph. Can it belong to a minimum spanning tree?
        </p>
        <Answer>
          <p>
            No. Take a spanning tree holding it and remove it: the tree falls into two pieces, and the rest of the cycle
            must cross between them somewhere, along a lighter edge. Putting that edge in instead gives a lighter
            spanning tree.
          </p>
        </Answer>
      </Check>
      <Slot id="mst-cut" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="wg-prove" />

      <Next>
        <NextLesson id="ds-greedy">
          Dijkstra&rsquo;s, Prim&rsquo;s and Kruskal&rsquo;s algorithms are all greedy: each takes the choice that looks
          best now and never undoes it. The next lesson asks when that is safe, and proves it with exchange arguments
          like the cut property&rsquo;s.
        </NextLesson>
        <p>
          <strong className="font-medium">Networks.</strong> Routers running OSPF each keep a map of the network and run
          Dijkstra&rsquo;s algorithm on it to choose where to send each packet.
        </p>
        <p>
          <strong className="font-medium">Clustering.</strong> Stopping Kruskal&rsquo;s algorithm <Tex>{"k - 1"}</Tex>{" "}
          edges early leaves <Tex>{"k"}</Tex> groups as far apart as they can be: single-linkage clustering.
        </p>
      </Next>
    </>
  );
}
