import "server-only";
import { amount, term, typedNumber } from "@/content/networking";
import { gives, script, table, trials, typedRows, writesSql } from "@/content/sql";

const PAIRS = { concept: "sql.inner-joins", slot: "ij-pairs" };
const CHAINS = { concept: "sql.inner-joins", slot: "ij-chains" };
const KEEP = { concept: "sql.outer-joins", slot: "oj-keep" };
const ON_WHERE = { concept: "sql.outer-joins", slot: "oj-on-where" };

const AUTHORS = ["id INTEGER PRIMARY KEY", "name TEXT"];
const authors = table("authors", AUTHORS, [
  [1, "Tagore"],
  [2, "Premchand"],
  [3, "Narayan"],
]);
const BOOKS = ["id INTEGER PRIMARY KEY", "author_id INTEGER REFERENCES authors (id)", "title TEXT", "year INTEGER"];
const books = table("books", BOOKS, [
  [1, 1, "Gora", 1910],
  [2, 2, "Godaan", 1936],
  [3, 1, "Kabuliwala", 1892],
  [4, null, "Panchatantra", null],
]);

const students = table(
  "students",
  ["id INTEGER PRIMARY KEY", "name TEXT"],
  [
    [1, "Asha"],
    [2, "Ravi"],
    [3, "Meera"],
  ],
);
const courses = table(
  "courses",
  ["id INTEGER PRIMARY KEY", "title TEXT"],
  [
    [1, "Algebra"],
    [2, "Painting"],
    [3, "Biology"],
  ],
);
const places = table(
  "places",
  ["student_id INTEGER REFERENCES students (id)", "course_id INTEGER REFERENCES courses (id)"],
  [
    [1, 1],
    [1, 2],
    [2, 1],
    [3, 2],
  ],
  ["PRIMARY KEY (student_id, course_id)"],
);

const staff = table(
  "staff",
  ["id INTEGER PRIMARY KEY", "name TEXT", "boss_id INTEGER REFERENCES staff (id)"],
  [
    [1, "Lata", null],
    [2, "Omar", 1],
    [3, "Divya", 1],
    [4, "Kabir", 3],
  ],
);

const customers = table(
  "customers",
  ["id INTEGER PRIMARY KEY", "name TEXT"],
  [
    [1, "Asha"],
    [2, "Ravi"],
    [3, "Meera"],
    [4, "Kabir"],
  ],
);
const ORDERS = [
  "id INTEGER PRIMARY KEY",
  "customer_id INTEGER REFERENCES customers (id)",
  "item TEXT",
  "price INTEGER",
];
const orders = table("orders", ORDERS, [
  [1, 1, "kite", 250],
  [2, 1, "reel", 90],
  [3, 3, "drum", 700],
  [4, null, "bell", 50],
]);

/** The questions written for Joins, each served as written. */
export const questions = [
  // Inner joins.
  gives(
    { ...PAIRS, id: "ij-books", seconds: 60 },
    script(
      authors,
      books,
      "SELECT b.title, a.name\nFROM books AS b\nJOIN authors AS a ON a.id = b.author_id\nORDER BY b.title;",
    ),
    "Godaan | Premchand\nGora | Tagore\nKabuliwala | Tagore",
    [
      "Godaan | Premchand\nGora | Tagore\nKabuliwala | Tagore\nPanchatantra | NULL",
      "Godaan | Premchand\nGora | Tagore",
      "Godaan | Premchand\nGora | Tagore\nKabuliwala | Tagore\nNULL | Narayan",
    ],
    {
      explanation:
        "One row for each book whose author is found. Tagore comes twice, once for each book. The Panchatantra has no author_id, and Narayan has no book, so neither has a partner.",
      hints: [
        "Take the books one by one and look up the author.",
        "What does an inner join do with a book of no author?",
      ],
    },
  ),
  term(
    { ...PAIRS, id: "ij-condition", seconds: 40 },
    "`books.author_id` references `authors (id)`. Which condition joins each book to its own author?",
    "authors.id = books.author_id",
    ["authors.id = books.id", "authors.name = books.author_id", "books.id = books.author_id"],
    {
      accept: ["books.author_id = authors.id"],
      explanation:
        "The foreign key meets the key it points at. `authors.id = books.id` would run without complaint and pair author 1 with book 1, which means nothing.",
      hints: ["Which column of books says who wrote it?", "What does that column hold: a name or an id?"],
    },
  ),
  amount(
    { ...CHAINS, id: "ij-cross", seconds: 40 },
    "`shirts` has 5 rows and `colours` has 7. How many rows does `SELECT * FROM shirts CROSS JOIN colours;` give?",
    35,
    [5, 7, 12],
    {
      check: "len([(s, c) for s in range(5) for c in range(7)])",
      explanation:
        "Every shirt with every colour: 5 times 7. A join with a condition starts from the same 35 pairs and keeps some of them.",
      hints: ["There is no condition, so what is thrown away?", "How many colours does each shirt meet?"],
    },
  ),
  typedNumber({ ...PAIRS, id: "ij-repeats", seconds: 80 }, "How many rows does this query give?", 8, {
    code: script(
      table(
        "trains",
        ["name TEXT", "city TEXT"],
        [
          ["Deccan", "Pune"],
          ["Shatabdi", "Pune"],
          ["Konkan", "Kochi"],
        ],
      ),
      table(
        "buses",
        ["number INTEGER", "city TEXT"],
        [
          [11, "Pune"],
          [12, "Pune"],
          [13, "Pune"],
          [21, "Kochi"],
          [22, "Kochi"],
          [31, "Delhi"],
        ],
      ),
      "SELECT t.name, b.number\nFROM trains AS t\nJOIN buses AS b ON b.city = t.city;",
    ),
    lang: "sql",
    run: "lines",
    explanation:
      "City by city: in Pune 2 trains meet 3 buses, which is 6 pairs, and in Kochi 1 meets 2, which is 2. Delhi has no train. Neither city column is a key, so rows multiply.",
    hints: ["Take one city at a time.", "Every train from a city meets every bus from it."],
  }),
  typedRows(
    { ...CHAINS, id: "ij-bosses", seconds: 90 },
    script(
      staff,
      "SELECT s.name, b.name AS boss\nFROM staff AS s\nJOIN staff AS b ON b.id = s.boss_id\nORDER BY s.name;",
    ),
    "Divya | Lata\nKabir | Divya\nOmar | Lata",
    {
      explanation:
        "The table is read twice, once as the person and once as the boss. Lata has no boss, so `b.id = NULL` is never true and that row finds no partner.",
      hints: ["`s` is the person and `b` the boss, from the same table.", "Whose boss_id is NULL?"],
    },
  ),
  typedRows(
    { ...CHAINS, id: "ij-three", seconds: 100 },
    script(
      students,
      courses,
      places,
      "SELECT c.title, s.name\nFROM places AS p\nJOIN students AS s ON s.id = p.student_id\nJOIN courses AS c ON c.id = p.course_id\nORDER BY c.title, s.name;",
    ),
    "Algebra | Asha\nAlgebra | Ravi\nPainting | Asha\nPainting | Meera",
    {
      explanation:
        "One row for each row of places, with both ids turned into names. Biology is in no row of places, so it does not appear.",
      hints: [
        "Start from places: each of its rows is one student on one course.",
        "Then sort by course, and by name within it.",
      ],
    },
  ),
  writesSql(
    { ...CHAINS, id: "ij-write-chain", difficulty: 0.5 },
    "Give the title of each course that Asha takes, in alphabetical order. The tables are looked up by name: do not write Asha's id into the query.",
    {
      setup: `${students}\n${courses}\n${places}`,
      starter: "SELECT title\nFROM courses\nORDER BY title;",
      solution:
        "SELECT c.title\nFROM students AS s\nJOIN places AS p ON p.student_id = s.id\nJOIN courses AS c ON c.id = p.course_id\nWHERE s.name = 'Asha'\nORDER BY c.title;",
      tests: trials(
        [
          { name: "the_tables_shown", rows: [["Algebra"], ["Painting"]] },
          {
            name: "asha_has_another_id",
            on: {
              students: [
                [1, "Omar"],
                [7, "Asha"],
              ],
              places: [
                [1, 1],
                [7, 3],
                [7, 1],
              ],
            },
            rows: [["Algebra"], ["Biology"]],
          },
          {
            name: "asha_takes_none",
            on: {
              students: [
                [1, "Omar"],
                [2, "Asha"],
              ],
              places: [[1, 1]],
            },
            rows: [],
          },
        ],
        { ordered: true },
      ),
      hints: [
        "A student is tied to a course only through places.",
        "Two joins: one along student_id and one along course_id.",
        "WHERE keeps the rows of one student.",
      ],
    },
  ),
  writesSql(
    { ...CHAINS, id: "ij-write-pairs" },
    "Give every pair of players from the same city, each pair once, as two names. The one with the smaller id comes first. Sort by the first player's id and then by the second's.",
    {
      setup: table(
        "players",
        ["id INTEGER PRIMARY KEY", "name TEXT", "city TEXT"],
        [
          [1, "Smriti", "Sangli"],
          [2, "Rohit", "Mumbai"],
          [3, "Jemimah", "Mumbai"],
          [4, "Tara", "Sangli"],
          [5, "Surya", "Mumbai"],
        ],
      ),
      starter: "SELECT a.name, b.name\nFROM players AS a\nCROSS JOIN players AS b;",
      solution:
        "SELECT a.name, b.name\nFROM players AS a\nJOIN players AS b\n  ON b.city = a.city AND a.id < b.id\nORDER BY a.id, b.id;",
      tests: trials(
        [
          {
            name: "the_players_shown",
            rows: [
              ["Smriti", "Tara"],
              ["Rohit", "Jemimah"],
              ["Rohit", "Surya"],
              ["Jemimah", "Surya"],
            ],
          },
          {
            name: "two_with_one_name",
            on: {
              players: [
                [4, "Tara", "Pune"],
                [2, "Tara", "Pune"],
                [9, "Omar", "Kochi"],
              ],
            },
            rows: [["Tara", "Tara"]],
          },
          {
            name: "a_city_nobody_knows",
            on: {
              players: [
                [1, "Zoya", null],
                [2, "Omar", null],
              ],
            },
            rows: [],
          },
        ],
        { ordered: true },
      ),
      hints: [
        "The table is joined to itself, so it needs two names.",
        "The same city is one half of the condition.",
        "Comparing the ids keeps a player from meeting themselves, and a pair from coming twice.",
      ],
    },
  ),

  // Outer joins.
  gives(
    { ...KEEP, id: "oj-everyone", seconds: 60 },
    script(
      authors,
      books,
      "SELECT a.name, b.title\nFROM authors AS a\nLEFT JOIN books AS b ON b.author_id = a.id\nORDER BY a.name, b.title;",
    ),
    "Narayan | NULL\nPremchand | Godaan\nTagore | Gora\nTagore | Kabuliwala",
    [
      "Premchand | Godaan\nTagore | Gora\nTagore | Kabuliwala",
      "Narayan | NULL\nPremchand | Godaan\nTagore | Gora",
      "Narayan | NULL\nPremchand | Godaan\nTagore | Gora\nTagore | Kabuliwala\nNULL | Panchatantra",
    ],
    {
      explanation:
        "LEFT JOIN keeps every author, so Narayan is there with NULL for the title. The book with no author is on the right, and a LEFT JOIN does not keep it.",
      hints: ["Which table is on the left?", "What is kept, and from which side?"],
    },
  ),
  term(
    { ...KEEP, id: "oj-which-join", seconds: 40 },
    "A report must list every customer, those with no orders too. What goes between `FROM customers AS c` and `orders AS o ON o.customer_id = c.id`?",
    "LEFT JOIN",
    ["JOIN", "RIGHT JOIN", "CROSS JOIN"],
    {
      accept: ["LEFT OUTER JOIN"],
      explanation:
        "LEFT JOIN: it keeps every row of the table on its left, here customers. RIGHT JOIN would keep every order instead, with or without a customer.",
      hints: ["Which table must keep all of its rows?", "Which side of the JOIN is it on?"],
    },
  ),
  term(
    { ...KEEP, id: "oj-no-orders", seconds: 45 },
    "`FROM customers AS c LEFT JOIN orders AS o ON o.customer_id = c.id`. Which condition in WHERE then leaves only the customers with no orders?",
    "o.id IS NULL",
    ["o.id = NULL", "c.id IS NULL", "o.id <> c.id"],
    {
      accept: ["o.customer_id IS NULL"],
      explanation:
        "Where there was no partner, every column of `o` is NULL, and a real order always has an id. `o.id = NULL` is never true, for any row.",
      hints: [
        "What do the columns of `o` hold when a customer had no partner?",
        "How do you ask whether something is NULL?",
      ],
    },
  ),
  amount({ ...KEEP, id: "oj-full", seconds: 55 }, "How many rows does this query give?", 6, [3, 4, 5], {
    code: script(
      customers,
      orders,
      "SELECT c.name, o.item\nFROM customers AS c\nFULL JOIN orders AS o ON o.customer_id = c.id;",
    ),
    lang: "sql",
    run: "lines",
    explanation:
      "Three pairs, two for Asha and one for Meera. Then the lonely ones of both sides: Ravi and Kabir, and the bell that nobody ordered. 3 + 2 + 1 is 6.",
    hints: ["Count the pairs first.", "Then the rows of either table that are in no pair."],
  }),
  typedNumber({ ...ON_WHERE, id: "oj-where-undoes", seconds: 80 }, "How many rows does this query give?", 2, {
    code: script(
      customers,
      orders,
      "SELECT c.name, o.item\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.id\nWHERE o.price > 100;",
    ),
    lang: "sql",
    run: "lines",
    explanation:
      "The join gives five rows, with Ravi and Kabir kept and their price NULL. WHERE then asks whether NULL > 100, which is unknown, so both go, and so does the reel at 90. The kite and the drum are left.",
    hints: ["Do the join first, with everyone kept.", "What does the WHERE say of a row whose price is NULL?"],
  }),
  typedRows(
    { ...ON_WHERE, id: "oj-on-keeps", seconds: 100 },
    script(
      customers,
      orders,
      "SELECT c.name, o.item\nFROM customers AS c\nLEFT JOIN orders AS o\n  ON o.customer_id = c.id AND o.price > 100\nORDER BY c.name;",
    ),
    "Asha | kite\nKabir | NULL\nMeera | drum\nRavi | NULL",
    {
      explanation:
        "The condition in ON decides which orders count as partners: the kite and the drum. A customer with none of those is kept, with NULL. The reel is simply not a partner.",
      hints: ["Which orders satisfy the whole condition?", "What happens to a customer with no such order?"],
    },
  ),
  writesSql(
    { ...KEEP, id: "oj-write-missing", difficulty: 0.5 },
    "Give the names of the students who are on no course at all, in alphabetical order.",
    {
      setup: `${table(
        "students",
        ["id INTEGER PRIMARY KEY", "name TEXT"],
        [
          [1, "Asha"],
          [2, "Ravi"],
          [3, "Meera"],
          [4, "Zoya"],
        ],
      )}\n${table(
        "places",
        ["student_id INTEGER REFERENCES students (id)", "course TEXT"],
        [
          [1, "Algebra"],
          [1, "Painting"],
          [3, "Algebra"],
        ],
      )}`,
      starter: "SELECT s.name\nFROM students AS s\nJOIN places AS p ON p.student_id = s.id\nORDER BY s.name;",
      solution:
        "SELECT s.name\nFROM students AS s\nLEFT JOIN places AS p ON p.student_id = s.id\nWHERE p.student_id IS NULL\nORDER BY s.name;",
      tests: trials(
        [
          { name: "the_students_shown", rows: [["Ravi"], ["Zoya"]] },
          { name: "nobody_has_a_course", on: { places: [] }, rows: [["Asha"], ["Meera"], ["Ravi"], ["Zoya"]] },
          {
            name: "a_place_that_is_nobodys",
            on: {
              students: [
                [5, "Omar"],
                [6, "Divya"],
              ],
              places: [
                [null, "Biology"],
                [6, "Biology"],
              ],
            },
            rows: [["Omar"]],
          },
        ],
        { ordered: true },
      ),
      hints: [
        "Keep every student, partner or not.",
        "What do the columns of places hold for a student who found no partner?",
        "Ask for exactly those rows in WHERE.",
      ],
    },
  ),
  writesSql(
    { ...ON_WHERE, id: "oj-write-year" },
    "For every shop, give its name and what it sold in 2026: one row for each item, with `nothing` in place of the item for a shop that sold nothing in 2026. Call the second column `item`. Sort by shop and then by item.",
    {
      setup: `${table(
        "shops",
        ["id INTEGER PRIMARY KEY", "name TEXT"],
        [
          [1, "Bandra"],
          [2, "Colaba"],
          [3, "Dadar"],
        ],
      )}\n${table(
        "sales",
        ["shop_id INTEGER REFERENCES shops (id)", "item TEXT", "year INTEGER"],
        [
          [1, "lamp", 2026],
          [1, "fan", 2026],
          [2, "lamp", 2025],
        ],
      )}`,
      starter:
        "SELECT shops.name, sales.item\nFROM shops\nJOIN sales ON sales.shop_id = shops.id\nWHERE sales.year = 2026\nORDER BY shops.name;",
      solution:
        "SELECT shops.name, COALESCE(sales.item, 'nothing') AS item\nFROM shops\nLEFT JOIN sales\n  ON sales.shop_id = shops.id AND sales.year = 2026\nORDER BY shops.name, sales.item;",
      tests: trials(
        [
          {
            name: "the_shops_shown",
            rows: [
              ["Bandra", "fan"],
              ["Bandra", "lamp"],
              ["Colaba", "nothing"],
              ["Dadar", "nothing"],
            ],
          },
          {
            name: "an_old_sale_beside_a_new_one",
            on: {
              sales: [
                [3, "clock", 2025],
                [3, "chair", 2026],
                [2, "table", 2027],
              ],
            },
            rows: [
              ["Bandra", "nothing"],
              ["Colaba", "nothing"],
              ["Dadar", "chair"],
            ],
          },
          { name: "no_sales_at_all", on: { shops: [[8, "Juhu"]], sales: [] }, rows: [["Juhu", "nothing"]] },
        ],
        { ordered: true, columns: ["name", "item"] },
      ),
      hints: [
        "Every shop must be there, so which join is it, and which table goes first?",
        "Is a sale from 2025 a partner? Say so where partners are decided.",
        "COALESCE puts a word in place of a NULL.",
      ],
    },
  ),
];
