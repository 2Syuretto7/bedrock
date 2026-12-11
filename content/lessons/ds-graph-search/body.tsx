import { Answer, Check, Definition, Example, Gap, Interactive, Next, Principle } from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { GraphSearchSteps } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 5: breadth-first and depth-first search. */
export default function Body() {
  return (
    <>
      <p>
        A graph holds what is joined to what: pages and their links, people and who knows whom, the squares of a maze,
        the positions of a puzzle and the moves between them. To search a graph is to visit every vertex that can be
        reached from a start, each exactly once. There are two ways to choose which vertex comes next, and they find
        different things.
      </p>
      <CodeBlock>{`graph = {
    "A": ["B", "C", "D"], "B": ["A", "E"], "C": ["A", "F"], "D": ["A"],
    "E": ["B", "F", "G"], "F": ["C", "E", "H"], "G": ["E"], "H": ["F"],
}`}</CodeBlock>

      <h2 className="text-h4">Breadth first</h2>
      <Definition term="Breadth-first search">
        <p>
          Keep the vertices waiting to be explored in a queue. Start with the start vertex in it, at distance 0. Then,
          until the queue is empty, take the vertex at the front and put each of its neighbours not yet seen at the
          back, one further away. The search goes out in layers: every vertex one edge away, then every vertex two away,
          and so on.
        </p>
      </Definition>
      <CodeBlock>{`from collections import deque


def bfs(graph, start):
    dist = {start: 0}
    line = deque([start])
    while line:
        v = line.popleft()
        for w in graph[v]:
            if w not in dist:
                dist[w] = dist[v] + 1
                line.append(w)
    return dist`}</CodeBlock>
      <p>
        From A, the graph above gives B, C and D distance 1, E and F distance 2, and G and H distance 3. The dictionary{" "}
        <Code>dist</Code> does two jobs: it remembers which vertices have been seen, so none joins the queue twice, and
        it records how far each is.
      </p>
      <Slot id="bf-order" />

      <Principle name="Shortest paths">
        <p>
          Breadth-first search finds a path with the fewest edges to every vertex it reaches, and its distance is that
          path&rsquo;s length: the queue holds a layer, then the next, and a vertex is first seen from the nearest layer
          that touches it. To get the path itself, record each vertex&rsquo;s <em>parent</em>, the vertex it was seen
          from, and follow parents back from the goal to the start. Those parent edges form a tree, the tree of shortest
          paths.
        </p>
      </Principle>
      <Example name="A maze is a graph">
        <p>
          Each open square of a maze is a vertex, joined to the open squares above, below, left and right; walls are
          simply missing edges. Breadth-first search from the entrance gives the fewest moves to every square, and the
          parents give the route. Puzzles work the same way, with positions as vertices and moves as edges, though there
          the graph is built as the search goes, since it may be far too large to write down.
        </p>
      </Example>
      <Slot id="bf-dist" />

      <Principle name="Time in proportion to V + E">
        <p>
          Each vertex joins the queue at most once and is taken out once, and taking a vertex out reads its list of
          neighbours once. Each edge is in two lists, one for each end. So on a graph with <Tex>{"V"}</Tex> vertices and{" "}
          <Tex>{"E"}</Tex> edges the search does work in proportion to <Tex>{"V + E"}</Tex>, which is as little as
          reading the graph once. A list would do as the queue only at a cost: <Code>pop(0)</Code> moves every item
          behind it.
        </p>
      </Principle>
      <Check>
        <p>
          The lesson&rsquo;s search marks a vertex as seen when it joins the queue. Why not wait until it is taken out?
        </p>
        <Answer>
          <p>
            Until it is taken out, other vertices could see it as new and add it again, so a vertex could wait in the
            queue once for each of its neighbours, and its first distance would have to be protected from being
            overwritten. Marking it as it joins keeps every vertex in the queue at most once.
          </p>
        </Answer>
      </Check>
      <Slot id="bf-cost" />

      <h2 className="text-h4">Depth first</h2>
      <Definition term="Depth-first search">
        <p>
          From a vertex, go to its first neighbour not yet seen, and from there to that vertex&rsquo;s first new
          neighbour, as deep as the graph allows. Only when a vertex has no new neighbours, back up to the vertex before
          it and try its next one. Recursion does the backing up, since each call waits for the calls it makes:
        </p>
      </Definition>
      <CodeBlock>{`def dfs(graph, v, seen):
    seen.add(v)
    for w in graph[v]:
        if w not in seen:
            dfs(graph, w, seen)`}</CodeBlock>
      <p>
        From A, it visits A, B, E, F, C, H, G and D: down to F before it ever comes back for C. The same search can keep
        its own stack instead of recursing. Push the start; then, until the stack is empty, pop a vertex, skip it if it
        has been visited, and otherwise visit it and push its neighbours not yet visited, last first, so that the first
        is on top. Swap that stack for a queue, marking vertices as they join, and the program is breadth-first search
        again.
      </p>
      <Interactive name="Breadth first, depth first">
        <p className="text-body text-ink-secondary">
          Step through either search on the graph above, from any start. Watch the queue or the stack, and compare the
          order of the visits: breadth first fans out a layer at a time, and depth first runs down one branch before it
          turns back.
        </p>
        <GraphSearchSteps />
      </Interactive>
      <Gap>
        <p>
          Python lets about 1,000 calls wait at once, so recursive depth-first search fails with{" "}
          <Code>RecursionError</Code> on a long path, and real graphs have long paths. Use a stack of your own when the
          graph may be deep. And never leave out the set of vertices seen: on a graph with a cycle, a search without it
          goes round for ever.
        </p>
      </Gap>
      <TryIt id="gs-try-deep">
        <p>
          Run it. The recursive search gives up on a path of 5,001 vertices; the same search with a list as its stack
          visits every one.
        </p>
      </TryIt>
      <Slot id="df-order" />

      <Principle name="What depth first finds">
        <p>
          A search from one vertex reaches exactly its connected component. So to find every component, search from each
          vertex not yet seen, in turn: each new search finds one more. On a connected graph the edges the search uses
          to reach new vertices form a spanning tree, with <Tex>{"V - 1"}</Tex> edges; any edge beyond those closes a
          cycle. In a graph whose edges have directions, such as tasks and what each must wait for, finishing a task
          only once everything it needs is finished lists the tasks in a <em>topological order</em>, with every task
          after the tasks it needs: a total order that respects the partial order of &ldquo;must come before&rdquo;.
          Builds, spreadsheets and the computation graphs of neural networks are all run in such an order.
        </p>
        <p>
          The proof of Euler&rsquo;s theorem is a search of this kind too: walk along unused edges until stuck, then
          back up along the walk to a vertex with an edge still unused and walk again from there. Kept with a stack of
          vertices, it finds an Euler circuit in time proportional to the number of edges.
        </p>
      </Principle>
      <Example name="A topological order">
        <CodeBlock>{`recipe = {"tea": ["boil", "cup"], "boil": ["fill"], "fill": [], "cup": []}
order = []


def visit(step):
    if step in order:
        return
    for first in recipe[step]:
        visit(first)
    order.append(step)


visit("tea")
print(order)`}</CodeBlock>
        <p>
          Making tea needs the water boiled and a cup; boiling needs the kettle filled.{" "}
          <Code>visit(&quot;tea&quot;)</Code> visits <Code>boil</Code>, which visits <Code>fill</Code>. Filling needs
          nothing, so it is placed first, then boiling, then the cup, and only then the tea: it prints{" "}
          <Code>[&apos;fill&apos;, &apos;boil&apos;, &apos;cup&apos;, &apos;tea&apos;]</Code>, each step after the steps
          it needs. Had filling needed the tea, the steps would form a cycle, and no order could put each after the ones
          it needs; <Code>visit</Code> would call itself round the cycle until Python stopped it with{" "}
          <Code>RecursionError</Code>.
        </p>
      </Example>
      <Check>
        <p>
          Depth-first search runs on a connected graph and uses every one of its edges to reach a new vertex. What kind
          of graph is it?
        </p>
        <Answer>
          <p>
            A tree. The edges that reach new vertices form a spanning tree, so if they are all the edges there are, the
            graph is that tree: connected, with no cycle.
          </p>
        </Answer>
      </Check>
      <Slot id="df-components" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="gs-prove" />

      <Next>
        <NextLesson id="calc-limits">
          Single-variable calculus starts here: limits, which say exactly what a function&rsquo;s values close in on.
        </NextLesson>
        <p>
          <strong className="font-medium">Shortest paths with costs.</strong> When edges have lengths, a heap in place
          of the queue, taking the nearest vertex not yet settled, finds the cheapest routes: Dijkstra&rsquo;s
          algorithm, which drives route planners.
        </p>
        <p>
          <strong className="font-medium">The mini-capstone.</strong> Data structures and algorithms ends in four
          programs that use the whole module: searching, sorting, a priority queue and a maze.
        </p>
        <p>
          <strong className="font-medium">Computation graphs.</strong> A neural network&rsquo;s forward pass is a graph
          with directions and no cycles, run in topological order; training runs the same graph backwards, in the
          reverse order, to work out every derivative.
        </p>
      </Next>
    </>
  );
}
