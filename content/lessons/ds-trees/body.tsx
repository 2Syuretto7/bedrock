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
  Table,
  Theorem,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { BstBuilder } from "@/components/viz/lazy";

/** Data structures and algorithms, lesson 9: binary trees, binary search trees, and keeping them balanced. */
export default function Body() {
  return (
    <>
      <p>
        A heap is a tree squeezed into a list, with one rule: every parent at most its children. Built from nodes and
        references instead, a tree can take any shape, and with a stricter rule it can find any key, not just the
        smallest, by following a single path down.
      </p>

      <h2 className="text-h4">Binary trees</h2>
      <Definition term="Binary tree">
        <p>
          A binary tree is either empty or a node holding a key and two binary trees, its left and right subtrees. A
          node&rsquo;s children are the roots of its subtrees; a node with neither is a leaf. The <em>depth</em> of a
          node is the number of edges from the root down to it, and the tree&rsquo;s <em>height</em> is the greatest
          depth: 0 for a single node, and &minus;1, by agreement, for the empty tree.
        </p>
      </Definition>
      <CodeBlock>{`class Node:
    def __init__(self, key, left=None, right=None):
        self.key = key
        self.left = left
        self.right = right


tree = Node(8, Node(3, Node(1), Node(6)), Node(10, None, Node(14)))`}</CodeBlock>
      <Principle name="How many nodes a height allows">
        <p>
          Depth <Tex>{"d"}</Tex> has room for at most <Tex>{"2^d"}</Tex> nodes, so a tree of height <Tex>{"h"}</Tex> has
          at most <Tex>{"1 + 2 + \\cdots + 2^h = 2^{h+1} - 1"}</Tex>. Turned round, <Tex>{"n"}</Tex> nodes need a height
          of at least <Tex>{"\\lceil \\log_2 (n + 1) \\rceil - 1"}</Tex>: a million keys can sit within 19 levels of the
          root, or string out in a path of 999,999 edges.
        </p>
      </Principle>
      <Slot id="bt-shape" />

      <Definition term="Traversals">
        <p>
          A traversal visits every node once. <em>Pre-order</em> visits a node, then its left subtree, then its right;{" "}
          <em>in-order</em> visits the left subtree, the node, then the right; <em>post-order</em> visits both subtrees
          before the node. <em>Level order</em> visits the root, then every node at depth 1 from left to right, then
          depth 2, and so on, keeping the nodes still to visit in a queue.
        </p>
      </Definition>
      <CodeBlock>{`def in_order(node):
    if node is not None:
        in_order(node.left)
        print(node.key, end=" ")
        in_order(node.right)`}</CodeBlock>
      <Example name="Four orders of one tree">
        <p>
          For the tree above, with 8 at the root: pre-order visits 8 3 1 6 10 14, in-order 1 3 6 8 10 14, post-order 1 6
          3 14 10 8, and level order 8 3 10 1 6 14. Each traversal costs one call per node and per empty subtree:{" "}
          <Tex>{"T(n) = T(n_L) + T(n_R) + 1"}</Tex>, which comes to <Tex>{"\\Theta(n)"}</Tex> whatever the shape, as the
          master theorem says of <Tex>{"2T(n/2) + 1"}</Tex> when the tree is balanced.
        </p>
      </Example>
      <Principle name="Which order for which job">
        <p>
          Pre-order meets each node before anything below it, so it suits copying a tree or printing it as an outline.
          Post-order meets each node after everything below it, so it suits working out sizes and heights, or freeing
          memory. Level order meets the nodes nearest the root first.
        </p>
      </Principle>
      <Slot id="bt-traverse" />

      <h2 className="text-h4">Binary search trees</h2>
      <Definition term="Binary search tree">
        <p>
          A binary search tree keeps, at every node, every key in its left subtree less than the node&rsquo;s key and
          every key in its right subtree greater. To find a key, start at the root and go left when the key is smaller,
          right when it is larger, until you find it or fall off the tree. To insert, search, and hang the new node
          where the search fell off.
        </p>
      </Definition>
      <CodeBlock>{`def search(node, key):
    while node is not None and node.key != key:
        node = node.left if key < node.key else node.right
    return node


def insert(node, key):
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = insert(node.left, key)
    elif key > node.key:
        node.right = insert(node.right, key)
    return node`}</CodeBlock>
      <Theorem name="In-order is sorted order">
        <p>An in-order traversal of a binary search tree visits its keys in increasing order.</p>
      </Theorem>
      <Proof>
        <p>
          By strong induction on the number of nodes. The empty tree visits nothing. Otherwise, in-order visits the left
          subtree, then the root, then the right subtree. Each subtree is a smaller search tree, so by the hypothesis
          each is visited in increasing order; every key on the left is less than the root and every key on the right
          greater, so the three runs together are in increasing order.
        </p>
      </Proof>
      <Principle name="Deleting a key">
        <p>
          A leaf is simply removed, and a node with one child is replaced by that child. A node with two children keeps
          its place but takes a new key: its in-order successor, the smallest key in its right subtree, found by going
          right once and then left as far as possible. That key has no left child, so removing it from below is one of
          the easy cases. Search, insert and delete each follow one path down, so each takes time proportional to the
          height.
        </p>
      </Principle>
      <Slot id="bst-ops" />

      <Interactive name="Building a search tree">
        <p className="text-body text-ink-secondary">
          Insert nine keys one at a time, shuffled, then sorted, then with the middle key first. The keys and the tree
          they make are the same each time; the order alone decides how far down the tree reaches.
        </p>
        <BstBuilder />
      </Interactive>
      <Gap>
        <p>
          The rule is about whole subtrees, not just children: in a search tree with 50 at the root, a 60 hanging below
          30 on the left breaks it, though 60 is larger than its parent. And a tree is not sorted in any one list: only
          its in-order traversal is. Equal keys need a decision too; the <Code>insert</Code> above ignores a key already
          there, as a set does.
        </p>
      </Gap>
      <Check>
        <p>Where is the largest key in a binary search tree, and how do you find it?</p>
        <Answer>
          <p>
            At the end of the path that goes right from the root as far as it can: any node with a right child has a
            larger key below it. The largest key may have a left child, but never a right one.
          </p>
        </Answer>
      </Check>
      <Slot id="bst-shape" />

      <h2 className="text-h4">Balanced trees</h2>
      <Principle name="The order of insertion sets the height">
        <p>
          Keys inserted in sorted order each go to the right of everything before them, and the tree is a path: height{" "}
          <Tex>{"n - 1"}</Tex>, and a search no better than a linked list. Keys in a random order do far better: the
          average depth of a node is about <Tex>{"1.39 \\log_2 n"}</Tex>, for the same reason that quicksort with random
          pivots makes about <Tex>{"1.39 \\, n \\log_2 n"}</Tex> comparisons, since the first key inserted splits the
          rest as a pivot does. But keys rarely arrive in a random order.
        </p>
      </Principle>
      <TryIt id="tr-try-random">
        <p>
          Run it. Each line inserts the keys 0 to <Tex>{"n - 1"}</Tex> in a shuffled order and prints the height: a few
          times <Tex>{"\\log_2 n"}</Tex>, where the same keys in sorted order make a path.
        </p>
      </TryIt>
      <Definition term="Rotation">
        <p>
          A right rotation at a node <Tex>{"y"}</Tex> with left child <Tex>{"x"}</Tex> makes <Tex>{"x"}</Tex> the root
          of the subtree, <Tex>{"y"}</Tex> its right child, and the old right subtree of <Tex>{"x"}</Tex> the new left
          subtree of <Tex>{"y"}</Tex>. Every key keeps its place in in-order, so the tree is still a search tree, but
          one side gets a level shorter and the other a level taller. A left rotation is the mirror image. Each changes
          three references.
        </p>
      </Definition>
      <CodeBlock>{`def rotate_right(y):
    x = y.left
    y.left = x.right
    x.right = y
    return x  # the new root of this subtree`}</CodeBlock>
      <Definition term="AVL tree">
        <p>
          An AVL tree is a search tree in which, at every node, the heights of the two subtrees differ by at most 1.
          After an insertion upsets that, one rotation, or two in a zig-zag, at the lowest node out of balance puts it
          right again, so insertion still follows one path down and back.
        </p>
      </Definition>
      <Slot id="bal-rotate" />

      <Theorem name="The fewest nodes in an AVL tree">
        <p>
          Let <Tex>{"N(h)"}</Tex> be the fewest nodes an AVL tree of height <Tex>{"h"}</Tex> can have. Then{" "}
          <Tex>{"N(0) = 1"}</Tex>, <Tex>{"N(1) = 2"}</Tex>, and <Tex>{"N(h) = N(h-1) + N(h-2) + 1"}</Tex> for{" "}
          <Tex>{"h \\ge 2"}</Tex>.
        </p>
      </Theorem>
      <Proof>
        <p>
          A tree of height <Tex>{"h \\ge 2"}</Tex> has a root and two subtrees, one of height <Tex>{"h - 1"}</Tex>,
          since some path goes that deep, and the other, by the AVL rule, of height <Tex>{"h - 1"}</Tex> or{" "}
          <Tex>{"h - 2"}</Tex>. The fewest nodes come from the shorter choice, <Tex>{"h - 2"}</Tex>, with each subtree
          itself as small as its height allows: <Tex>{"N(h - 1) + N(h - 2)"}</Tex> nodes below the root. Heights 0 and 1
          need one node and two.
        </p>
      </Proof>
      <Table
        label="The fewest nodes an AVL tree of each height can have"
        columns={["Height h", "Fewest nodes N(h)", "Most nodes, 2^(h+1) − 1"]}
        rows={[
          ["0", "1", "1"],
          ["2", "4", "7"],
          ["4", "12", "31"],
          ["6", "33", "127"],
          ["10", "232", "2,047"],
        ]}
      />
      <p>
        <Tex>{"N(h)"}</Tex> grows like the Fibonacci numbers, at least doubling every two levels, so an AVL tree of{" "}
        <Tex>{"n"}</Tex> keys has height at most about <Tex>{"2 \\log_2 n"}</Tex>, and in fact under{" "}
        <Tex>{"1.45 \\log_2 n"}</Tex>. Red-black trees, which Java&rsquo;s <Code>TreeMap</Code> and C++&rsquo;s{" "}
        <Code>std::map</Code> use, bound the height another way; databases use B-trees, which hold hundreds of keys in
        each node, so that a billion rows are three or four levels deep.
      </p>
      <Gap>
        <p>
          Python has no balanced search tree built in: a <Code>dict</Code> is faster for looking keys up, and a sorted
          list with <Code>bisect</Code> serves when keys are mostly read. A search tree earns its place when keys must
          stay in order while they change: the smallest key above 40, every key between 30 and 60, the tenth largest.
          And a recursive <Code>insert</Code> into a path thousands of nodes long passes Python&rsquo;s recursion limit.
        </p>
      </Gap>
      <Check>
        <p>
          In which order should the keys 1 to 7 be inserted into a plain search tree, with no rotations, to give it
          height 2?
        </p>
        <Answer>
          <p>
            The middle key first, then the middles of each half, and so on: 4, then 2 and 6, then 1, 3, 5 and 7, the two
            halves&rsquo; keys in any order among themselves. Every node then has its subtrees of equal size.
          </p>
        </Answer>
      </Check>
      <Slot id="bal-height" />

      <h2 className="text-h4">Prove it</h2>
      <Slot id="bal-prove" />

      <Next>
        <NextLesson id="ds-graph-search">
          A tree is a graph with no cycles. Level order and pre-order become breadth-first and depth-first search, which
          explore any graph, cycles and all, by remembering where they have been.
        </NextLesson>
        <p>
          <strong className="font-medium">Databases and file systems.</strong> B-trees keep billions of keys a few
          levels deep, with each level one read from disk.
        </p>
        <p>
          <strong className="font-medium">Machine learning.</strong> Decision trees split data on one question at each
          node, and their ensembles, random forests and gradient-boosted trees, remain among the best models for tables
          of data.
        </p>
      </Next>
    </>
  );
}
