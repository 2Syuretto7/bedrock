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
import { ByteView } from "@/components/viz/lazy";

/** Computer systems, lesson 2: bytes and UTF-8 text, and byte order. */
export default function Body() {
  return (
    <>
      <p>
        A computer&rsquo;s memory is one long row of bytes, each with a number called its <em>address</em>. Everything a
        program keeps, its text, its numbers, an image or the weights of a model, is laid out in that row, and the same
        is true of a file on disk and of a message on a network. This lesson looks at the bytes themselves: how Python
        shows them, how text becomes bytes, and how an integer of 32 bits, which needs four bytes, is spread over four
        addresses.
      </p>

      <h2 className="text-h4">Bytes and text</h2>
      <Definition term="Byte">
        <p>
          A <em>byte</em> is 8 bits, so it holds a value from 0 to 255, written as two hex digits from <Code>00</Code>{" "}
          to <Code>ff</Code>. Python&rsquo;s <Code>bytes</Code> is a sequence of them that cannot be changed, written{" "}
          <Code>b&quot;Hi!&quot;</Code> or <Code>bytes([72, 105, 33])</Code>. Indexing it gives an integer and slicing
          gives more bytes; <Code>data.hex(&quot; &quot;)</Code> shows it in hex and <Code>bytes.fromhex</Code> reads
          hex back. A <Code>bytearray</Code> is the same but can be changed, like a list of small integers.
        </p>
      </Definition>
      <Example name="Bytes in Python">
        <CodeBlock>{`data = b"Hi!"
print(data[0], data[1:], list(data))   # 72 b'i!' [72, 105, 33]
print(data.hex(" "))                    # 48 69 21
print(bytes.fromhex("4f 4b"))           # b'OK'`}</CodeBlock>
        <p>
          Python shows a byte as its character when it is a printable ASCII one, and as <Code>\x</Code> and two hex
          digits otherwise, but every byte is only a number.
        </p>
      </Example>
      <Slot id="by-bytes" />

      <Definition term="Code points and UTF-8">
        <p>
          Unicode gives every character a number, its <em>code point</em>, written <Code>U+</Code> and hex: A is U+0041,
          é is U+00E9, ₹ is U+20B9 and 日 is U+65E5. A Python <Code>str</Code> is a sequence of code points, and{" "}
          <Code>ord</Code> and <Code>chr</Code> go between a character and its number. To store text or send it, the
          code points must become bytes, and almost everything now uses <em>UTF-8</em>, which gives each code point one
          to four bytes. <Code>s.encode()</Code> gives a text&rsquo;s UTF-8 bytes and <Code>data.decode()</Code> turns
          them back into text.
        </p>
      </Definition>
      <Table
        label="How many bytes UTF-8 gives a code point, and their bits"
        columns={["Code points", "Bytes", "Bit pattern"]}
        rows={[
          ["U+0000 to U+007F", "1", <Code key="1">0xxxxxxx</Code>],
          ["U+0080 to U+07FF", "2", <Code key="2">110xxxxx 10xxxxxx</Code>],
          ["U+0800 to U+FFFF", "3", <Code key="3">1110xxxx 10xxxxxx 10xxxxxx</Code>],
          ["U+10000 to U+10FFFF", "4", <Code key="4">11110xxx 10xxxxxx 10xxxxxx 10xxxxxx</Code>],
        ]}
      />
      <p>
        The <Code>x</Code>s hold the code point&rsquo;s bits, highest first. A first byte starts with as many 1s as the
        character has bytes, and every byte after it starts <Code>10</Code>, so a program can always tell where a
        character begins. The first 128 code points are ASCII, one byte each, so plain English text is the same in ASCII
        and in UTF-8.
      </p>
      <Example name="é in two bytes">
        <p>
          é is code point 233, which is <Code>000 1110 1001</Code> in the 11 bits a two-byte character has. The top five
          bits, <Code>00011</Code>, fill <Code>110xxxxx</Code> to give <Code>1100 0011</Code>, which is <Code>c3</Code>,
          and the low six, <Code>101001</Code>, fill <Code>10xxxxxx</Code> to give <Code>1010 1001</Code>, which is{" "}
          <Code>a9</Code>. So <Code>&quot;é&quot;.encode()</Code> is <Code>b&apos;\xc3\xa9&apos;</Code>.
        </p>
      </Example>
      <Check>
        <p>
          A program splits UTF-8 text at every byte 47, the code of <Code>/</Code>. Why can it never split a character
          of two or more bytes in half by mistake?
        </p>
        <Answer>
          <p>
            Every byte of a character of two or more bytes starts with a 1 bit, so it is 128 or more, and 47 is below
            128. An ASCII byte never appears inside a longer character.
          </p>
        </Answer>
      </Check>
      <Interactive name="Bytes in memory">
        <p className="text-body text-ink-secondary">
          Choose a text and see its bytes at their addresses, each character with its code point and the bits of its
          bytes. Compare the count of characters with the count of bytes, then switch to a number to see its bytes laid
          out in memory.
        </p>
        <ByteView />
      </Interactive>
      <Gap>
        <p>
          <Code>len</Code> of a text counts characters and <Code>len</Code> of its bytes counts bytes:{" "}
          <Code>len(&quot;café&quot;)</Code> is 4 but <Code>len(&quot;café&quot;.encode())</Code> is 5. A limit written
          in bytes, such as a database column or a message size, is not a limit in characters. And cutting bytes in the
          middle of a character leaves bytes that are not UTF-8, so decoding them raises <Code>UnicodeDecodeError</Code>
          . A file opened with <Code>&quot;rb&quot;</Code> gives bytes, and one opened without it decodes them as text
          for you.
        </p>
      </Gap>
      <Slot id="by-utf8" />

      <h2 className="text-h4">Numbers wider than a byte</h2>
      <Definition term="Byte order">
        <p>
          A 32-bit integer takes four bytes at four addresses in a row, and there are two ways to order them.{" "}
          <em>Little-endian</em> puts the lowest byte at the lowest address, so 0x12345678 is stored{" "}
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
          <Code>int.from_bytes</Code> reads bytes back into an integer, and <Code>signed=True</Code> in either makes
          them two&rsquo;s complement, so <Code>(-1).to_bytes(2, &quot;big&quot;, signed=True)</Code> is{" "}
          <Code>ff ff</Code>.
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
      <Slot id="bo-order" />

      <Principle name="Packing fields with struct">
        <p>
          Binary files and network messages are rows of fields of fixed widths. Python&rsquo;s <Code>struct</Code>{" "}
          module packs values into such a row and unpacks them, following a <em>format</em>: its first character is the
          byte order, <Code>&lt;</Code> for little-endian and <Code>&gt;</Code> for big-endian, and each letter after it
          is a field. <Code>b</Code>, <Code>h</Code>, <Code>i</Code> and <Code>q</Code> are signed integers of 1, 2, 4
          and 8 bytes, the capitals <Code>B</Code>, <Code>H</Code>, <Code>I</Code> and <Code>Q</Code> are unsigned ones,{" "}
          <Code>f</Code> and <Code>d</Code> are floats of 4 and 8 bytes, and <Code>4s</Code> is 4 raw bytes.{" "}
          <Code>struct.calcsize</Code> gives a format&rsquo;s length in bytes.
        </p>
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
          The four bytes at the start, called a magic number, let a program check it has the right kind of file before
          it reads any further.
        </p>
      </Example>
      <TryIt id="by-try-struct">
        <p>
          Run it. The ten bytes are a 2-byte 7, a 4-byte 100000 and a 4-byte float 0.5, each lowest byte first, and
          slicing out bytes 2 to 5 finds the 100000 again.
        </p>
      </TryIt>
      <Gap>
        <p>
          Reading bytes in the wrong order raises no error: it just gives a wrong number, often a huge one. Reading a
          signed field as unsigned, or the other way round, does the same: <Code>ff ff</Code> is 65535 as <Code>H</Code>{" "}
          but <Tex>{"-1"}</Tex> as <Code>h</Code>. And a format with no order character uses the machine&rsquo;s own,
          with gaps so that each field starts at a multiple of its size, as C lays fields out:{" "}
          <Code>struct.calcsize(&quot;Hq&quot;)</Code> is 16, not 10. Give the order whenever you read a file or a
          message.
        </p>
      </Gap>
      <Picture>
        <p>
          Picture memory as a street of houses, each numbered and each holding one byte. A four-byte integer lives in
          four houses side by side. Little-endian puts its small change in the first house and the largest part in the
          last; big-endian starts with the largest part, the way the number is written.
        </p>
      </Picture>
      <Slot id="bo-struct" />

      <Next>
        <NextLesson id="sys-c">
          C, the language most of the machine&rsquo;s own software is written in: its integers have fixed widths, its
          arrays are bytes in a row in memory, and a pointer is an address.
        </NextLesson>
        <p>
          <strong className="font-medium">Tokenisers.</strong> The tokenisers of large language models start from the
          UTF-8 bytes of a text, 256 possible values, and merge frequent runs of bytes into tokens, which is why any
          text in any language can be fed to them.
        </p>
        <p>
          <strong className="font-medium">Checkpoint files.</strong> A safetensors file, a common way to store a
          model&rsquo;s weights, starts with an 8-byte little-endian integer giving the length of a JSON header, then
          the header, which names each tensor with its type, shape and place in the file, then the raw little-endian
          bytes of the weights themselves.
        </p>
      </Next>
    </>
  );
}
