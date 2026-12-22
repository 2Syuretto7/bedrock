import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "net-javascript",
  title: "JavaScript, from Python",
  dek: "JavaScript runs in every browser and on many servers, and you already know most of it. Learn the language through what it shares with Python and the few places where a line that looks the same does something else: numbers that are all floats, two kinds of equality, two kinds of nothing, and objects that answer undefined instead of raising an error.",
  minutes: 50,
  teaches: [
    {
      id: "ts.values",
      title:
        "JavaScript's values: const names a value once and let one that changes, blocks sit in braces and end at them, and a template literal in backticks puts values into text; every number is a 64-bit float, so 7 / 2 is 3.5, whole numbers are exact only up to 2 to the 53, dividing by zero gives Infinity, and % takes the sign of its left side; + joins as soon as one side is text, while - and * turn text into numbers; === compares without converting, and == converts first, so it is not used; undefined means nothing was given and null that nothing was put there, and ?? supplies a default for both; and false, 0, an empty string, null, undefined and NaN count as false, while an empty array or object counts as true",
    },
    {
      id: "ts.objects",
      title:
        "Objects and arrays: an object holds values under names, read with a dot or with brackets, and a name it lacks gives undefined rather than an error, though reading a property of undefined throws a TypeError, which ?. avoids; destructuring takes properties out into names and spread copies an object or array one level deep; const fixes the name, not what it names, and two names may share one object, which === compares by identity; arrays grow with push and are worked on with map, filter, reduce, find, some and every, each given an arrow function; sort changes the array itself and compares as text unless it is given a comparison; for...of goes through values; and JSON.parse and JSON.stringify turn text into objects and back",
    },
  ],
  requires: ["py.dicts", "py.truthiness", "py.first-class"],
  revisits: ["py.float-representation", "py.aliasing", "py.closures", "py.comprehensions", "py.json", "net.http"],
  links: [
    {
      type: "contrasts",
      from: "py.truthiness",
      to: "ts.values",
      note: "Both languages take 0 and empty text for false, but Python also takes an empty list for false, and JavaScript takes every array and object for true.",
    },
    {
      type: "applies",
      from: "py.float-representation",
      to: "ts.values",
      note: "JavaScript's one kind of number is Python's float, so 0.1 + 0.2 is off by the same hair, and whole numbers past 2 to the 53 lose their last digit.",
    },
    {
      type: "contrasts",
      from: "py.dicts",
      to: "ts.objects",
      note: "A dict raises KeyError for a key it lacks; an object gives undefined, and the mistake shows up later, somewhere else.",
    },
  ],
  tries: [
    {
      id: "nj-try-values",
      fileName: "values.ts",
      code: 'const kites = 7;\nlet total = 0;\nfor (let day = 1; day <= 3; day++) {\n  total += kites / 2;\n}\nconsole.log(`${kites} kites, ${total} in all`);\n\nconsole.log(0.1 + 0.2, 2 ** 53 + 1, 1 / 0, -7 % 3);\nconsole.log("5" + 1, 1 + 2 + "5");\n',
    },
    {
      id: "nj-try-arrays",
      fileName: "arrays.ts",
      code: 'const orders = [\n  { item: "kite", price: 250, sent: true },\n  { item: "string", price: 40, sent: false },\n  { item: "reel", price: 1000, sent: true },\n];\n\nconst sent = orders.filter((order) => order.sent).map((order) => order.item);\nconst total = orders.reduce((sum, { price }) => sum + price, 0);\nconsole.log(sent, total);\n\nconst prices = orders.map((order) => order.price);\nconsole.log(prices.toSorted());\nconsole.log(prices.toSorted((a, b) => a - b));\n',
    },
  ],
});
