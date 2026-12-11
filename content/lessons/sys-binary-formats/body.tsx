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
  Table,
} from "@/components/lesson/blocks";
import { NextLesson } from "@/components/lesson/next-lesson";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { TryIt } from "@/components/lesson/code-question";
import { Slot } from "@/components/lesson/slot";
import { Tex } from "@/components/maths/tex";
import { StructPacker } from "@/components/viz/lazy";

/** Computer systems, lesson 4: byte order, then binary formats read and written with struct. */
export default function Body() {
  return (
    <>
      <p>
        Bytes and text laid text out a byte at a time. A 32-bit integer needs four bytes at four addresses in a row, and
        nothing in the bytes themselves says which of the four comes first. This lesson settles that, and then reads and
        writes whole binary formats: files and messages made of fields of fixed width, which is how images, audio,
        network packets and the saved weights of a model are stored.
      </p>

      <h2 className="text-h4">Byte order</h2>
      <Definition term="Little-endian and big-endian">
        <p>
          <em>Little-endian</em> puts the lowest byte of a number at the lowest address, so 0x12345678 is stored{" "}
          <Code>78 56 34 12</Code>. <em>Big-endian</em> puts the highest byte first, <Code>12 34 56 78</Code>, as the
          digits are written. The processors of almost every laptop, phone and server are little-endian, while network
          protocols and many file formats use big-endian, which is also called network order.
        </p>
      </Definition>
      <Example name="1000 in four bytes">
        <p>
          1000 is 0x3E8, which is <Code>00 00 03 e8</Code> as four bytes, highest first.
        </p>
        <CodeBlock>{`print((1000).to_bytes(4, "little").hex(" "))   # e8 03 00 00
print((1000).to_bytes(4, "big").hex(" "))      # 00 00 03 e8
print(int.from_bytes(b"\\xe8\\x03", "little"))   # 1000`}</CodeBlock>
        <p>
          <Code>int.to_bytes(n, order)</Code> gives <Code>n</Code> bytes and raises <Code>OverflowError</Code> if the
          number does not fit; <Code>int.from_bytes</Code> reads bytes back into an integer.
        </p>
      </Example>
      <Check>
        <p>
          A little-endian machine holds the 32-bit integer 300. Why does reading just its first two bytes, as a 16-bit
          integer, still give 300?
        </p>
        <Answer>
          <p>
            Little-endian puts the lowest byte first, so the first two bytes are the low 16 bits. 300 fits in 16 bits,
            so its two high bytes are 0 and the low two hold all of it. On a big-endian machine the first two bytes
            would be the high ones, and would read as 0.
          </p>
        </Answer>
      </Check>
      <Picture>
        <p>
          A four-byte integer lives in four houses side by side on the street of memory. Little-endian puts its small
          change in the first house and the largest part in the last; big-endian starts with the largest part, the way
          the number is written.
        </p>
      </Picture>
      <Slot id="bo-order" />

      <Principle name="Signed bytes">
        <p>
          <Code>signed=True</Code>, in either direction, makes the bytes two&rsquo;s complement, so{" "}
          <Code>(-1).to_bytes(2, &quot;big&quot;, signed=True)</Code> is <Code>ff ff</Code>, and{" "}
          <Code>int.from_bytes(b&quot;\xff\xfe&quot;, &quot;big&quot;, signed=True)</Code> is <Tex>{"-2"}</Tex>. Without
          it the same two bytes read as 65534. The bytes do not know which was meant; the program reading them must.
        </p>
      </Principle>
      <Gap>
        <p>
          Reading bytes in the wrong order raises no error: it just gives a wrong number, often a huge one. 1 written as
          four little-endian bytes, <Code>01 00 00 00</Code>, reads back as 16,777,216 big-endian. When a number read
          from a file or a network is absurdly large, suspect the byte order first.
        </p>
      </Gap>
      <Slot id="bo-convert" />

      <h2 className="text-h4">Binary formats</h2>
      <Principle name="Packing fields with struct">
        <p>
          Binary files and network messages are rows of fields of fixed widths. Python&rsquo;s <Code>struct</Code>{" "}
          module packs values into such a row and unpacks them, following a <em>format</em>: its first character is the
          byte order, <Code>&lt;</Code> for little-endian and <Code>&gt;</Code> for big-endian, and each letter after it
          is a field. <Code>struct.calcsize</Code> gives a format&rsquo;s length in bytes, and a count before a letter
          repeats it, so <Code>&quot;&lt;3H&quot;</Code> is three 2-byte fields.
        </p>
        <Table
          label="Some of struct's format codes"
          columns={["Code", "Field", "Bytes"]}
          rows={[
            [<Code key="b">b B</Code>, "signed and unsigned integer", "1"],
            [<Code key="h">h H</Code>, "signed and unsigned integer", "2"],
            [<Code key="i">i I</Code>, "signed and unsigned integer", "4"],
            [<Code key="q">q Q</Code>, "signed and unsigned integer", "8"],
            [<Code key="f">f d</Code>, "float", "4 and 8"],
            [<Code key="s">4s</Code>, "raw bytes", "4"],
          ]}
        />
      </Principle>
      <Example name="Reading a file's header">
        <p>
          A made-up format for saved models starts with four bytes that name it, then a 2-byte version and a 4-byte
          count of tensors, little-endian:
        </p>
        <CodeBlock>{`import struct

header = bytes.fromhex("42 52 43 4b 02 00 e8 03 00 00")
magic, version, count = struct.unpack("<4sHI", header)
print(magic, version, count)   # b'BRCK' 2 1000`}</CodeBlock>
        <p>
          The four bytes at the start, called a <em>magic number</em>, let a program check it has the right kind of file
          before it reads any further. PNG images start with <Code>89 50 4e 47</Code>, and Linux programs with{" "}
          <Code>7f 45 4c 46</Code>, which is a byte 127 then ELF.
        </p>
      </Example>
      <Interactive name="A record, byte by byte">
        <p className="text-body text-ink-secondary">
          Choose a record and a byte order and see each field&rsquo;s bytes at their offsets, with the call to{" "}
          <Code>struct.pack</Code> that makes them. Move the slider to change one field, and watch which bytes change
          and where the low byte goes in each order.
        </p>
        <StructPacker />
      </Interactive>
      <Slot id="bf-struct" />

      <Principle name="Counts, lengths and offsets">
        <p>
          A field whose size varies, such as a name, is written as its length and then its bytes, so a reader knows how
          far to go. A header that gives a count says how many records follow. Reading then walks along the bytes with
          an offset: <Code>struct.unpack_from(fmt, data, offset)</Code> reads a format at an offset without slicing, and
          the offset moves on by each field&rsquo;s size. <Code>struct.iter_unpack</Code> reads a run of records of one
          format, one tuple at a time.
        </p>
      </Principle>
      <Example name="A checkpoint file">
        <p>
          A safetensors file, a common way to store a model&rsquo;s weights, starts with an 8-byte little-endian
          unsigned integer giving the length of a JSON header, then the header, which names each tensor with its type,
          shape and the offsets of its bytes, then the raw little-endian bytes of the weights themselves.
        </p>
        <CodeBlock>{`import json, struct

with open("model.safetensors", "rb") as f:
    (n,) = struct.unpack("<Q", f.read(8))
    header = json.loads(f.read(n))`}</CodeBlock>
        <p>
          <Code>unpack</Code> always returns a tuple, so a single field is unpacked as <Code>(n,)</Code>, with the
          comma.
        </p>
      </Example>
      <TryIt id="bf-try-struct">
        <p>
          Run it. The eight bytes are a 2-byte 7, a 4-byte 100000 and a 2-byte <Tex>{"-2"}</Tex>, each lowest byte
          first. Slicing out bytes 2 to 5 finds the 100000 again, and unpacking the same bytes big-endian gives three
          wrong numbers and no error.
        </p>
      </TryIt>
      <Gap>
        <p>
          A format with no order character uses the machine&rsquo;s own order, and leaves gaps so that each field starts
          at a multiple of its size, as C lays out its structs: <Code>struct.calcsize(&quot;Hq&quot;)</Code> is 16, not
          10. Always give the order when you read a file or a message, both to fix the byte order and to leave out the
          gaps. Why C leaves the gaps is a lesson of its own, a little later.
        </p>
      </Gap>
      <Slot id="bf-records" />

      <Next>
        <NextLesson id="sys-c">
          C: types and arrays. The language most of the machine&rsquo;s own software is written in, where every variable
          has a fixed width in bytes and an array is its elements side by side in memory.
        </NextLesson>
        <p>
          <strong className="font-medium">Network protocols.</strong> Every packet on the internet starts with headers
          of big-endian fields, and the module on networking reads them with exactly these tools.
        </p>
      </Next>
    </>
  );
}
