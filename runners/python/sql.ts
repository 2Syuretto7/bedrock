/**
 * The SQL side of the runner, in Python: a file named .sql runs in the SQLite
 * that Python carries, so SQL needs no download of its own. `harness.ts` puts
 * this in the same namespace as the rest of the harness.
 *
 * Each run gets a new database in memory. The script's statements run in
 * order, and stop at the first that fails, as `psql -v ON_ERROR_STOP=1` would.
 * A query prints its rows as a table, an UPDATE or a DELETE how many rows it
 * changed, and EXPLAIN QUERY PLAN the plan as SQLite's own shell draws it.
 * SQLite is set up to be as strict as Postgres where it can be: foreign keys
 * are checked, and "double quotes" name a column and never fall back to text.
 *
 * A question's tests are Python. They read the last query's rows with rows()
 * and columns(), a table with table(name), the steps of SQLite's plan for a
 * query with plan(sql), or for the script's last statement with plan(), the
 * script's own statements with statements(), and anything else with query(sql).
 * run_on(students=[...]) runs the script again on other rows, in place of
 * those its first INSERT INTO students gives, so a query written for the one
 * set of rows the learner sees fails, as run_with does for a Python program.
 */
export const SQL_SOURCE = String.raw`
# What a query may cost before it is stopped: a WITH RECURSIVE with no end would otherwise never stop.
_SQL_SECONDS = 8.0
_SQL_ROWS = 100_000
# The most rows the console shows of one query, as a long table buries everything else.
_SQL_SHOWN = 200

_sql_ran = None


class SQLError(Exception):
    """A statement the database refused, with the line it is on."""

    def __init__(self, message, line, kind="SQL error"):
        super().__init__(message)
        self.line = line
        self.kind = kind


def _sql_blank(text):
    """Whether a piece of a script holds nothing but space and comments."""
    import re as _re

    return not _re.sub(r"--[^\n]*|/\*.*?\*/", "", text, flags=_re.S).strip(" \t\r\n;")


def _sql_statements(script):
    """The script's statements in order, each with the line it starts on."""
    import re as _re
    import sqlite3 as _sqlite3

    found = []
    start = 0
    for at, character in enumerate(script):
        if character == ";" and _sqlite3.complete_statement(script[start : at + 1]):
            found.append((start, script[start : at + 1]))
            start = at + 1
    found.append((start, script[start:]))
    statements = []
    for start, text in found:
        if _sql_blank(text):
            continue
        # A comment above a statement is not where the statement starts.
        lead = _re.match(r"(?:\s|--[^\n]*(?:\n|$)|/\*.*?\*/)*", text, flags=_re.S).end()
        statements.append((script.count("\n", 0, start + lead) + 1, text[lead:]))
    return statements


def _sql_error_line(message, statement, line, database):
    """The line of the name an error quotes, or else of the statement."""
    import re as _re
    import sqlite3 as _sqlite3

    named = _re.search(r'no such (?:column|function|table): (?:\w+\.)*(\w+)|near "([^"]+)"|ambiguous column name: (\w+)', message)
    if not named:
        return line
    name = next(group for group in named.groups() if group)
    places = list(_re.finditer(r"(?<!\w)" + _re.escape(name) + r"(?!\w)", statement))
    if not places:
        return line
    at = places[0]
    if message.startswith("near"):
        # The name may stand earlier too, where it was right: the first place at which reading the statement stops.
        for place in places:
            try:
                database.execute("EXPLAIN " + statement[: place.end()])
            except _sqlite3.Error as error:
                if str(error) == message:
                    at = place
                    break
    return line + statement.count("\n", 0, at.start())


def _sql_text(value):
    """A value as a table shows it."""
    if value is None:
        return "NULL"
    if isinstance(value, bytes):
        return "x'" + value.hex() + "'"
    return str(value)


def _sql_table(columns, rows):
    """A query's rows as text, as psql prints them: numbers to the right, the count at the end."""
    shown = rows[:_SQL_SHOWN]
    cells = [[_sql_text(value) for value in row] for row in shown]
    widths = [max([len(name), *(len(row[i]) for row in cells)]) for i, name in enumerate(columns)]
    numeric = [
        any(isinstance(row[i], (int, float)) for row in shown)
        and all(row[i] is None or isinstance(row[i], (int, float)) for row in shown)
        for i in range(len(columns))
    ]

    def line(values, right):
        return " | ".join(v.rjust(w) if r else v.ljust(w) for v, w, r in zip(values, widths, right)).rstrip()

    lines = [line(columns, numeric), "-+-".join("-" * width for width in widths)]
    lines += [line(row, numeric) for row in cells]
    count = f"{len(rows)} row" if len(rows) == 1 else f"{len(rows)} rows"
    lines.append(f"({count})" if len(rows) <= _SQL_SHOWN else f"({count}, the first {_SQL_SHOWN} shown)")
    return "\n".join(lines)


def _sql_plan(rows):
    """EXPLAIN QUERY PLAN's rows as the tree SQLite's own shell draws."""
    lines = ["QUERY PLAN"]

    def draw(parent, indent):
        children = [row for row in rows if row[1] == parent]
        for i, row in enumerate(children):
            last = i == len(children) - 1
            lines.append(indent + (chr(96) if last else "|") + "--" + row[3])
            draw(row[0], indent + ("   " if last else "|  "))

    draw(0, "")
    return "\n".join(lines)


class _SQLRan:
    """One run of the script: its database as it left it, and each query's columns and rows."""

    def __init__(self, given=None):
        import sqlite3 as _sqlite3

        self.given = given or {}
        self.results = []
        self.interrupted = False
        self.late = False
        self.deadline = 0.0
        self.database = _sqlite3.connect(":memory:", isolation_level=None)
        self.database.setconfig(_sqlite3.SQLITE_DBCONFIG_DQS_DML, False)
        self.database.setconfig(_sqlite3.SQLITE_DBCONFIG_DQS_DDL, False)
        self.database.execute("PRAGMA foreign_keys = ON")
        self.database.set_progress_handler(self._watch, 20_000)

    def _watch(self):
        # Python looks for Stop only between its own steps, so a long query is asked from here.
        try:
            self.late = self.late or _real_monotonic() > self.deadline
        except KeyboardInterrupt:
            self.interrupted = True
        return 1 if self.late or self.interrupted else 0

    def ask(self, sql, values=(), line=1):
        """Runs one statement and returns its cursor's columns, its rows, and how many rows it changed."""
        import sqlite3 as _sqlite3

        self.late = False
        self.deadline = _real_monotonic() + _SQL_SECONDS
        try:
            cursor = self.database.execute(sql, values)
            rows = []
            for row in cursor:
                rows.append(row)
                if len(rows) > _SQL_ROWS:
                    raise SQLError(f"stopped after {_SQL_ROWS:,} rows, so this query may have no end", line)
            columns = [each[0] for each in cursor.description] if cursor.description else None
            return columns, rows, cursor.rowcount
        except _sqlite3.Error as error:
            if self.interrupted:
                raise KeyboardInterrupt from None
            if self.late:
                raise SQLError(f"stopped after {_SQL_SECONDS:g} seconds, so this query may have no end", line) from None
            message = str(error)
            kind = "IntegrityError" if isinstance(error, _sqlite3.IntegrityError) else "SQL error"
            raise SQLError(message, _sql_error_line(message, sql, line, self.database), kind) from None

    def run(self, script, show=True):
        import re as _re

        waiting = dict(self.given)
        for line, statement in _sql_statements(script):
            into = _re.match(r'INSERT\s+INTO\s+"?(\w+)"?\s*(\([^)]*\))?', statement, flags=_re.I)
            if into and into[1].lower() in waiting:
                for row in waiting.pop(into[1].lower()):
                    marks = ", ".join("?" * len(row))
                    self.ask(f"INSERT INTO {into[1]} {into[2] or ''} VALUES ({marks})", tuple(row), line)
                continue
            columns, rows, changed = self.ask(statement, line=line)
            word = _re.match(r"\w*", statement)[0].upper()
            if columns is not None:
                self.results.append((columns, rows))
            if not show:
                continue
            if word == "EXPLAIN" and columns == ["id", "parent", "notused", "detail"]:
                print(_sql_plan(rows))
            elif columns is not None:
                print(_sql_table(columns, rows))
            elif word in ("UPDATE", "DELETE"):
                print(f"{word} {changed}")
        if waiting:
            names = ", ".join(waiting)
            raise AssertionError(f"The script has no INSERT INTO {names}, so it cannot be tried with other rows")

    @property
    def rows(self):
        if not self.results:
            raise AssertionError("The script runs no query, so there are no rows to check")
        return self.results[-1][1]

    @property
    def columns(self):
        if not self.results:
            raise AssertionError("The script runs no query, so there are no columns to check")
        return self.results[-1][0]

    def query(self, sql, *values):
        """The rows a query gives on the database the script left."""
        try:
            return self.ask(sql, values)[1]
        except SQLError as error:
            raise AssertionError(f"After the script, the database says: {error}") from None

    def table(self, name):
        return self.query(f"SELECT * FROM {name}")

    def why(self):
        """What this run was given, for a failed check to name."""
        return ", ".join(f"{name} = {_sql_given(rows)}" for name, rows in self.given.items())


def _sql_given(rows):
    return "no rows" if not rows else ", ".join("(" + ", ".join(_sql_text(value) for value in row) + ")" for row in rows)


def _sql_run_script(script):
    global _sql_ran
    if _sql_ran is not None:
        _sql_ran.database.close()
    _sql_ran = _SQLRan()
    _sql_ran.run(script)


def _sql_same(a, b):
    """Two values that a query's reader would call the same: numbers to nine figures, and NULL only with NULL."""
    if a is None or b is None or isinstance(a, str) or isinstance(b, str):
        return type(a) is type(b) and a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return _math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9)
    return a == b


def _sql_same_row(a, b):
    return len(a) == len(b) and all(_sql_same(x, y) for x, y in zip(a, b))


def _sql_same_rows(a, b):
    """Whether two lists hold the same rows, in any order, each as many times."""
    left = list(b)
    for row in a:
        at = next((i for i, other in enumerate(left) if _sql_same_row(row, other)), None)
        if at is None:
            return False
        left.pop(at)
    return not left


def _sql_lines(rows):
    return "\n".join(" | ".join(_sql_text(value) for value in row) for row in rows) if rows else "no rows"


def expect_rows(actual, expected, ordered=False, message=None):
    """
    Checks a run's last query, or a list of rows, against the rows it should
    give: in any order, unless the question asks for one with ordered=True.
    """
    why = actual.why() if isinstance(actual, _SQLRan) else ""
    given = actual.rows if isinstance(actual, _SQLRan) else actual
    given = [tuple(row) for row in given]
    wanted = [tuple(row) for row in expected]
    in_place = len(given) == len(wanted) and all(_sql_same_row(a, b) for a, b in zip(given, wanted))
    if in_place:
        return
    anywhere = _sql_same_rows(given, wanted)
    if anywhere and not ordered:
        return
    said = message or ("The rows are right, but not their order" if anywhere else "These are not the rows it should give")
    raise ExpectationFailed(f"With {why}: {said[0].lower()}{said[1:]}" if why else said, _sql_lines(wanted), _sql_lines(given))


def _sql_helpers():
    """What a SQL question's tests may call, besides expect_equal and the rest."""

    def run_on(**tables):
        """Runs the script again with each named table's rows changed, and returns the run."""
        ran = _SQLRan({name.lower(): rows for name, rows in tables.items()})
        try:
            ran.run(_source, show=False)
        except SQLError as error:
            raise AssertionError(f"With {ran.why()}, line {error.line} fails: {error}") from None
        return ran

    def plan(sql=None):
        """The steps of SQLite's plan for a query, or for the script's last statement."""
        asked = _sql_statements(_source)[-1][1] if sql is None else sql
        return [row[3] for row in _sql_ran.query("EXPLAIN QUERY PLAN " + asked)]

    def expect_refused(sql, kind, message=None):
        """Checks that the database the script left refuses a statement, by a constraint of this kind."""
        try:
            _sql_ran.ask(sql)
        except SQLError as error:
            if str(error).startswith(kind):
                return
            raise ExpectationFailed(message or f"Refused, but not by {kind}: {sql}", f"{kind} constraint failed", str(error)) from None
        raise ExpectationFailed(message or f"This should be refused: {sql}", f"{kind} constraint failed", "accepted")

    def expect_accepted(sql, message=None):
        """Checks that the database the script left takes a statement."""
        try:
            _sql_ran.ask(sql)
        except SQLError as error:
            raise ExpectationFailed(message or f"This should be accepted: {sql}", "accepted", str(error)) from None

    return {
        "rows": lambda: _sql_ran.rows,
        "columns": lambda: _sql_ran.columns,
        "table": lambda name: _sql_ran.table(name),
        "query": lambda sql, *values: _sql_ran.query(sql, *values),
        "queries": lambda: [found[1] for found in _sql_ran.results],
        "plan": plan,
        "statements": lambda: [text.strip().rstrip(";") for _, text in _sql_statements(_source)],
        "run_on": run_on,
        "expect_rows": expect_rows,
        "expect_refused": expect_refused,
        "expect_accepted": expect_accepted,
    }
`;
