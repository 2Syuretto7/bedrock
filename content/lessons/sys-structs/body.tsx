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
import { StructLayout } from "@/components/viz/lazy";

/** Computer systems, lesson 7: structs, pointers to them, and how their fields are laid out. */
export default function Body() {
  return (
    <>
      <p>
        Real data comes in pieces that belong together: a point&rsquo;s two coordinates, a student&rsquo;s name and
        score, a record read from a binary file. C keeps such pieces together in a <em>struct</em>. This lesson reads
        structs and the pointers that reach them, and then works out, byte by byte, where each piece sits, which is how
        C code, file formats and the tensors under PyTorch agree on what a block of memory means.
      </p>

      <h2 className="text-h4">Structs</h2>
      <Definition term="Structs">
        <p>
          <Code>struct point {"{ int x; int y; };"}</Code> declares a new type, <Code>struct point</Code>, whose values
          hold two ints called <em>fields</em>. <Code>struct point p = {"{3, 4}"};</Code> makes one, giving the fields
          their values in the order they are declared, and <Code>p.x</Code> is its first field. The fields sit side by
          side in memory in that order, so <Code>p</Code> takes 8 bytes, <Code>x</Code> at its start and <Code>y</Code>{" "}
          4 bytes on. A field may be of any type: an array, a pointer, or another struct.
        </p>
      </Definition>
      <Example name="A student record">
        <CodeBlock label="In C">{`struct student {
    char name[8];
    int score;
};

struct student s = {"asha", 91};
s.score = s.score + 4;
printf("%s %d\\n", s.name, s.score);   // asha 95`}</CodeBlock>
        <p>
          <Code>name</Code> is an array of 8 chars inside the struct, holding asha and its zero byte. An array of
          structs is structs side by side, so in <Code>struct student class[30];</Code>, <Code>class[2].score</Code> is
          the score of the third student.
        </p>
      </Example>
      <Principle name="Structs are copied whole">
        <p>
          Assigning a struct copies every byte of it, and so does passing one to a function or returning one. Two struct
          variables never share their fields, unlike two Python names for one object. A large struct is therefore
          usually passed by its address, which is 8 bytes whatever the struct&rsquo;s size.
        </p>
      </Principle>
      <Check>
        <p>
          Python finds <Code>p.y</Code> on an object by looking up the name <Code>y</Code> while the program runs. How
          does a C program find <Code>p.y</Code> for a <Code>struct point p</Code>?
        </p>
        <Answer>
          <p>
            It does no looking up at all. The compiler knows that <Code>y</Code> sits 4 bytes after the start of every{" "}
            <Code>struct point</Code>, so it turns <Code>p.y</Code> into the int at the address of <Code>p</Code> plus 4
            before the program ever runs. The field&rsquo;s name does not exist in the running program.
          </p>
        </Answer>
      </Check>
      <Slot id="st-structs" />

      <Principle name="Pointers to structs">
        <p>
          For a pointer to a struct, <Code>struct point *q = &amp;p;</Code>, the field <Code>x</Code> of the struct it
          points at is <Code>(*q).x</Code>, written <Code>q-&gt;x</Code> for short. A function given <Code>q</Code> can
          read and change the caller&rsquo;s struct through it, as with any pointer.
        </p>
      </Principle>
      <Example name="A linked list">
        <CodeBlock label="In C">{`struct node {
    int value;
    struct node *next;
};

struct node c = {30, NULL};
struct node b = {20, &c};
struct node a = {10, &b};

int total = 0;
for (struct node *p = &a; p != NULL; p = p->next) {
    total += p->value;
}
printf("%d\\n", total);   // 60`}</CodeBlock>
        <p>
          Each node holds a value and the address of the next node, and the last holds NULL. The loop starts at the
          first node and follows <Code>next</Code> until it meets NULL. The nodes can sit anywhere in memory; only the
          pointers say what order they are in.
        </p>
      </Example>
      <Gap>
        <p>
          <Code>*q.x</Code> is not <Code>(*q).x</Code>. The dot binds more tightly than the star, so <Code>*q.x</Code>{" "}
          tries to take the field <Code>x</Code> of <Code>q</Code> itself, a pointer, which has none, and the compiler
          refuses it. That is why <Code>-&gt;</Code> exists.
        </p>
      </Gap>
      <Slot id="st-pointers" />

      <h2 className="text-h4">Alignment and padding</h2>
      <Principle name="Alignment">
        <p>
          A processor reads a value of 2, 4 or 8 bytes most quickly, and on some machines only, from an address that is
          a multiple of its size. So C gives every type an <em>alignment</em>, and keeps each value of the type at a
          multiple of it. On 64-bit Linux a type&rsquo;s alignment is its size: 1 for a char, 2 for a short, 4 for an
          int, and 8 for a long, a double or a pointer. An array is aligned as its elements are, and a struct as its
          most strictly aligned field.
        </p>
      </Principle>
      <Definition term="Padding">
        <p>
          The compiler places each field of a struct at the first offset after the one before it that is a multiple of
          the field&rsquo;s alignment, and leaves the bytes it skips unused: they are <em>padding</em>. It then pads the
          end of the struct so that its size is a multiple of its own alignment, so that in an array of the structs
          every element, and every field in it, is aligned too.
        </p>
      </Definition>
      <Example name="A reading">
        <CodeBlock label="In C">{`struct reading {
    char flag;      // offset 0
    double value;   // offset 8, after 7 bytes of padding
    short count;    // offset 16
};                  // sizeof is 24, after 6 more bytes of padding`}</CodeBlock>
        <p>
          The fields themselves take <Tex>{"1 + 8 + 2 = 11"}</Tex> bytes, but the struct takes 24. The next{" "}
          <Code>struct reading</Code> in an array starts 24 bytes on, a multiple of 8, so its <Code>value</Code> is
          aligned as well.
        </p>
      </Example>
      <Interactive name="A struct, byte by byte">
        <p className="text-body text-ink-secondary">
          Choose a struct and see where gcc puts each field, which bytes are padding, and its size. Then put its fields
          in another order and watch the padding change.
        </p>
        <StructLayout />
      </Interactive>
      <Slot id="al-padding" />

      <Theorem name="Largest first, no gaps">
        <p>
          If a struct&rsquo;s fields are declared in order of their alignment, largest first, no field has padding
          before it.
        </p>
      </Theorem>
      <Proof>
        <p>
          Every alignment is a power of two, and every field&rsquo;s size is a multiple of its own alignment. Take any
          field, with alignment <Tex>{"a"}</Tex>. Each field before it has an alignment of at least <Tex>{"a"}</Tex>, a
          larger power of two or <Tex>{"a"}</Tex> itself, so it is a multiple of <Tex>{"a"}</Tex>, and that
          field&rsquo;s size, a multiple of its alignment, is a multiple of <Tex>{"a"}</Tex> too. With no padding so
          far, the field starts at the sum of those sizes, which is then a multiple of <Tex>{"a"}</Tex>: aligned, with
          nothing to skip. By induction along the fields, none is padded. ∎
        </p>
      </Proof>
      <Check>
        <p>Laid out largest first, is a struct&rsquo;s size always the sum of its fields&rsquo; sizes?</p>
        <Answer>
          <p>
            No. The theorem rules out padding between fields, not at the end.{" "}
            <Code>struct {"{ long n; char c; }"}</Code> has its fields in that order already, taking 9 bytes, but its
            size must be a multiple of 8, so it is 16.
          </p>
        </Answer>
      </Check>
      <Gap>
        <p>
          Python&rsquo;s <Code>struct</Code> module lays fields out as C does when a format starts with <Code>@</Code>,
          or with no order character at all, but it adds no padding at the end:{" "}
          <Code>struct.calcsize(&quot;@hq&quot;)</Code> is 16, as in C, while{" "}
          <Code>struct.calcsize(&quot;@qh&quot;)</Code> is 10 where C&rsquo;s size is 16. A format ending in{" "}
          <Code>0q</Code>, a count of no eight-byte fields, pads the end to a multiple of 8. To write C&rsquo;s layout
          with a fixed byte order, spell the padding out: <Code>x</Code> is one pad byte, so{" "}
          <Code>&quot;&lt;c3xi&quot;</Code> is a char, three pad bytes and an int.
        </p>
      </Gap>
      <TryIt id="st-try-padding">
        <p>
          Run it. The format spells out the struct&rsquo;s padding with <Code>3x</Code>, so two items take 16 bytes, and
          the padding bytes come out as zeros between each tag and its count. The second item is found 8 bytes in, a
          struct&rsquo;s size from the start.
        </p>
      </TryIt>
      <Slot id="al-order" />

      <Next>
        <NextLesson id="sys-memory">
          The stack and the heap: where a C program&rsquo;s variables, structs among them, live and for how long, and
          memory that a program asks for, and must give back, itself.
        </NextLesson>
        <p>
          <strong className="font-medium">C and C++ for performance.</strong> Fields used together are fastest when they
          sit together, and a later module measures how the order of fields, and structs of arrays against arrays of
          structs, changes the speed of a program.
        </p>
      </Next>
    </>
  );
}
