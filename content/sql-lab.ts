/**
 * The records of a small lab that trains language models, which the lessons
 * of Databases and SQL query: its people, their training runs and the scores
 * those runs were given. SQL that makes and fills each table, for the
 * lessons' own scripts to start with.
 */

export const PEOPLE = `CREATE TABLE people (
  id INTEGER PRIMARY KEY,
  name TEXT
);
INSERT INTO people (id, name) VALUES
  (1, 'Asha'),
  (2, 'Ravi'),
  (3, 'Meera'),
  (4, 'Kabir');
`;

/** Run 4 has not finished, so has no loss, and run 6 was started by a nightly job, so has no owner. */
export const RUNS = `CREATE TABLE runs (
  id INTEGER PRIMARY KEY,
  owner_id INTEGER REFERENCES people (id),
  model TEXT,
  loss REAL
);
INSERT INTO runs (id, owner_id, model, loss) VALUES
  (1, 1, 'small', 2.31),
  (2, 1, 'small', 2.12),
  (3, 2, 'base', 1.94),
  (4, 3, 'base', NULL),
  (5, 1, 'large', 1.71),
  (6, NULL, 'large', 1.88);
`;

export const SCORES = `CREATE TABLE scores (
  run_id INTEGER REFERENCES runs (id),
  test TEXT,
  score REAL,
  PRIMARY KEY (run_id, test)
);
INSERT INTO scores (run_id, test, score) VALUES
  (1, 'maths', 31), (1, 'code', 22),
  (2, 'maths', 38), (2, 'code', 30),
  (3, 'maths', 52), (3, 'code', 47),
  (5, 'maths', 61);
`;

/** The weights each run has saved, and how big they are. */
export const CHECKPOINTS = `CREATE TABLE checkpoints (
  id INTEGER PRIMARY KEY,
  run_id INTEGER REFERENCES runs (id),
  size_gb INTEGER
);
INSERT INTO checkpoints (id, run_id, size_gb) VALUES
  (1, 1, 2), (2, 1, 2), (3, 1, 2),
  (4, 2, 2),
  (5, 3, 8), (6, 3, 8),
  (7, 5, 40);
`;

/** Models made from other models: each row but the first points at the one it was fine-tuned from. */
export const LINEAGE = `CREATE TABLE models (
  id INTEGER PRIMARY KEY,
  parent_id INTEGER REFERENCES models (id),
  name TEXT
);
INSERT INTO models (id, parent_id, name) VALUES
  (1, NULL, 'base'),
  (2, 1, 'chat'),
  (3, 1, 'code'),
  (4, 2, 'chat-v2'),
  (5, 4, 'chat-safe'),
  (6, 3, 'code-mini');
`;

/** What two of the runs logged as they trained: a loss at each step. */
export const LOG = `CREATE TABLE log (
  run_id INTEGER,
  step INTEGER,
  loss REAL,
  PRIMARY KEY (run_id, step)
);
INSERT INTO log (run_id, step, loss) VALUES
  (1, 100, 2.9),
  (1, 200, 2.5),
  (1, 300, 2.6),
  (1, 400, 2.2),
  (3, 100, 3.1),
  (3, 200, 2.4),
  (3, 300, 1.9);
`;
