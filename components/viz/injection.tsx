"use client";

import { useState } from "react";
import { OUTCOMES, PYTHON, sentSql, type Typed, TYPED, type Way, WAYS, WRONG_CODE } from "@/lib/viz/injection";
import { Choice, CodeLines } from "./controls";
import { DataRows } from "./data-rows";

/**
 * A login query with the typed name glued into it, and with the name as a
 * parameter: what the database is asked, and who gets in. Built for the
 * lesson on SQL from Python.
 */
export function Injection() {
  const [way, setWay] = useState<Way>("glued together");
  const [name, setName] = useState<Typed>("Asha");
  const { rows, error, says } = OUTCOMES[way][name];
  return (
    <div className="flex flex-col gap-4">
      <Choice label="The query is made with the text" options={WAYS} value={way} onChange={setWay} />
      <Choice label="Typed as the name" options={TYPED} value={name} onChange={setName} />
      <CodeLines lines={PYTHON[way].split("\n")} label="In Python" />
      <CodeLines
        lines={[
          ...sentSql(way, name).split("\n"),
          ...(way === "as parameters" ? [`-- 1: ${name}`, `-- 2: ${WRONG_CODE}`] : []),
        ]}
        label="What the database is sent"
      />
      <DataRows
        name="Let in as"
        columns={["name"]}
        rows={rows.map((row) => ({ key: row, cells: [row], state: "in" }))}
        empty={error ? `Error: ${error}` : "Nobody"}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {says}
      </p>
    </div>
  );
}
