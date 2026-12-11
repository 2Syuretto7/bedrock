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
import { ByteView } from "@/components/viz/lazy";

/** Computer systems, lesson 3: bytes and hex dumps, then UTF-8 text. */
export default function Body() {
  return (
    <>
      <p>
        Fixed-width integers come in 8, 16, 32 and 64 bits, and the smallest of those, 8 bits, is the unit of everything
        else. A computer&rsquo;s memory is one long row of bytes, each with a number called its <em>address</em>.
        Everything a program keeps, its text, its numbers, an image or the weights of a model, is laid out in that row,
        and so is a file on disk and a message on a network. This lesson looks at the bytes themselves, and at the most
        common thing they hold: text.
      </p>

      <h2 className="text-h4">Bytes</h2>
      <Definition term="Byte">
        <p>
          A <em>byte</em> is 8 bits, so it holds a value from 0 to 255, written as two hex digits from <Code>00</Code>{" "}
          to <Code>ff</Code>. Python&rsquo;s <Code>bytes</Code> is a sequence of them that cannot be changed, written{" "}
          <Code>b&quot;Hi!&quot;</Code> or <Code>bytes([72, 105, 33])</Code>. Indexing it gives an integer and slicing
          gives more bytes; <Code>data.hex(&quot; &quot;)</Code> shows it in hex and <Code>bytes.fromhex</Code> reads
          hex back, ignoring spaces.
        </p>
      </Definition>
      <Example name="Bytes in Python">
        <CodeBlock>{`data = b"Hi!"
print(data[0], data[1:], list(data))   # 72 b'i!' [72, 105, 33]
print(data.hex(" "))                    # 48 69 21
print(bytes.fromhex("4f 4b"))           # b'OK'`}</CodeBlock>
        <p>
          Python shows a byte as its character when it is a printable ASCII one, as <Code>\n</Code> or <Code>\t</Code>{" "}
          for a newline or a tab, and as <Code>\x</Code> and two hex digits otherwise. Every byte is only a number; the
          characters are a convenience for reading.
        </p>
      </Example>
      <Definition term="bytearray">
        <p>
          A <Code>bytearray</Code> is the same as <Code>bytes</Code> but can be changed, like a list of small integers:{" "}
          <Code>buf[0] = 98</Code> sets a byte, and <Code>append</Code> and <Code>extend</Code> add more. Every value
          must be a byte: <Code>bytes([300])</Code> raises <Code>ValueError</Code>, and assigning to an element of a{" "}
          <Code>bytes</Code> raises <Code>TypeError</Code>, as it would for a <Code>str</Code>.
        </p>
      </Definition>
      <Check>
        <p>
          <Code>b&quot;7&quot;[0]</Code> is 55, not 7. Why?
        </p>
        <Answer>
          <p>
            <Code>b&quot;7&quot;</Code> is the byte that holds the character 7, and indexing gives that byte&rsquo;s
            value: the character&rsquo;s code, 55, which is <Code>0x37</Code>. The digits 0 to 9 are the bytes 48 to 57,
            so the number a digit stands for is its byte less 48.
          </p>
        </Answer>
      </Check>
      <Slot id="by-bytes" />

      <Principle name="Hex dumps">
        <p>
          To look at raw bytes, programmers use a <em>hex dump</em>: each line starts with the offset of its first byte,
          in hex, then a fixed number of bytes in hex, and often the printable ones as characters. <Code>od</Code>,{" "}
          <Code>xxd</Code> and <Code>hexdump -C</Code> each print one in a terminal.
        </p>
        <CodeBlock label="In a terminal">{`$ printf 'Hello, world!\\n' | od -A x -t x1z
000000 48 65 6c 6c 6f 2c 20 77 6f 72 6c 64 21 0a        >Hello, world!.<
00000e`}</CodeBlock>
        <p>
          The last line is the offset just past the end: <Code>0x0e</Code>, 14 bytes, the newline included and shown as
          a dot. Offsets count from 0, so the byte at offset <Code>0x0a</Code> is the eleventh, <Code>6c</Code>. Two hex
          digits per byte means a file of <Code>n</Code> bytes is <Code>2n</Code> hex digits, and sixteen bytes to a
          line means the offsets on the left go up by <Code>0x10</Code>.
        </p>
      </Principle>
      <Picture>
        <p>
          Picture memory as a street of houses, each numbered and each holding one byte. The numbers on the doors are
          the addresses, and a hex dump is a walk down the street writing down what is in each house.
        </p>
      </Picture>
      <Slot id="by-dump" />

      <h2 className="text-h4">Text as bytes</h2>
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
        character has bytes, and every byte after it, a <em>continuation byte</em>, starts <Code>10</Code>, so a program
        dropped anywhere in the text can always find where the next character begins. The first 128 code points are
        ASCII, one byte each, so plain English text is the same in ASCII and in UTF-8.
      </p>
      <Example name="é in two bytes">
        <p>
          é is code point 233, which is <Code>000 1110 1001</Code> in the 11 bits a two-byte character has. The top five
          bits, <Code>00011</Code>, fill <Code>110xxxxx</Code> to give <Code>1100 0011</Code>, which is <Code>c3</Code>,
          and the low six, <Code>101001</Code>, fill <Code>10xxxxxx</Code> to give <Code>1010 1001</Code>, which is{" "}
          <Code>a9</Code>. So <Code>&quot;é&quot;.encode()</Code> is <Code>b&apos;\xc3\xa9&apos;</Code>. In code that is
          two packed fields: <Code>{"0xC0 | (cp >> 6)"}</Code> and <Code>{"0x80 | (cp & 0x3F)"}</Code>.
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
      <Interactive name="Text in memory">
        <p className="text-body text-ink-secondary">
          Choose a text and see its bytes at their addresses, each character with its code point and the bits of its
          bytes. Compare the count of characters with the count of bytes, and find the leading 1s that say how long each
          character is.
        </p>
        <ByteView />
      </Interactive>
      <Slot id="u8-encode" />

      <Principle name="Lengths and limits">
        <p>
          <Code>len</Code> of a text counts code points and <Code>len</Code> of its bytes counts bytes:{" "}
          <Code>len(&quot;café&quot;)</Code> is 4 but <Code>len(&quot;café&quot;.encode())</Code> is 5. A limit written
          in bytes, such as a database column, a file name or a message size, is not a limit in characters. A file
          opened with <Code>&quot;rb&quot;</Code> gives bytes, and one opened without it decodes them as text for you,
          as UTF-8 unless told otherwise.
        </p>
      </Principle>
      <Principle name="Decoding can fail">
        <p>
          Not every row of bytes is UTF-8. A continuation byte with no first byte before it, a first byte without all
          its continuation bytes, or a byte such as <Code>ff</Code> that never appears in UTF-8, makes{" "}
          <Code>decode</Code> raise <Code>UnicodeDecodeError</Code>. That is what happens when bytes are cut in the
          middle of a character, or when text saved in another encoding is read as UTF-8.{" "}
          <Code>decode(errors=&quot;replace&quot;)</Code> puts U+FFFD, shown as �, in place of each bad stretch rather
          than stopping.
        </p>
      </Principle>
      <TryIt id="by-try-text">
        <p>
          Run it. Each line shows a text, its length in characters, its length in bytes and the bytes themselves. Then
          three bytes decode to one rupee sign, and a text cut after the first byte of é decodes with a replacement
          character.
        </p>
      </TryIt>
      <Gap>
        <p>
          UTF-8 is not the only encoding. Windows and JavaScript keep text in UTF-16, two or four bytes a character, and
          older files may be Latin-1, one byte a character for the first 256 code points only. Decoding with the wrong
          one raises an error or, worse, gives the wrong characters without any error, as when{" "}
          <Code>&quot;café&quot;.encode().decode(&quot;latin-1&quot;)</Code> gives café with é as two strange letters.
          Say which encoding you mean whenever you open a file or decode bytes.
        </p>
      </Gap>
      <Slot id="u8-decode" />

      <Next>
        <NextLesson id="sys-binary-formats">
          Byte order and binary formats: numbers wider than a byte laid out in either order, and files and messages read
          and written field by field with <Code>struct</Code>.
        </NextLesson>
        <p>
          <strong className="font-medium">Tokenisers.</strong> The tokenisers of large language models start from the
          UTF-8 bytes of a text, 256 possible values, and merge frequent runs of bytes into tokens, which is why any
          text in any language can be fed to them, and why one Hindi word can cost many more tokens than one English
          word.
        </p>
      </Next>
    </>
  );
}
