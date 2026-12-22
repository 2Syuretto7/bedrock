"use client";

import { useState } from "react";
import { type Ask, ASKS, entries, indexSql, type Order, ORDERS, planOf, querySql } from "@/lib/viz/composite-index";
import { Choice, CodeLines } from "./controls";
import { DataRows } from "./data-rows";

/**
 * An index on two columns in either order: the entries lie sorted, and a
 * query can use it when the ones it wants lie side by side. Built for the
 * lesson on indexes.
 */
export function CompositeIndex() {
  const [order, setOrder] = useState<Order>("model, day");
  const [ask, setAsk] = useState<Ask>("model = 'base' AND day > 3");
  const all = entries(order, ask);
  const read = all.filter((e) => e.read).length;
  const wanted = all.filter((e) => e.wanted).length;
  const says =
    read === 0
      ? `The ${wanted} entries wanted are scattered through the index, with others between them. There is no one place to go to, so all ten rows of the table are read instead.`
      : read === wanted
        ? `The ${wanted === 1 ? "one entry wanted is" : `${wanted} entries wanted lie`} in one place. ${wanted === 1 ? "It is" : "They are"} read and nothing else is.`
        : `The search can use only the first column, since a range of days has every model in it. It reads ${read} entries and drops ${read - wanted} of them.`;
  const columns = order.split(", ") as ("model" | "day")[];
  return (
    <div className="flex flex-col gap-4">
      <Choice label="Index on" options={ORDERS} value={order} onChange={setOrder} />
      <Choice label="Find runs where" options={ASKS} value={ask} onChange={setAsk} />
      <CodeLines
        lines={`${indexSql(order)}\n${querySql(ask)};\n-- ${planOf(order, ask).replace(" runs_by", "\n--   runs_by")}`.split(
          "\n",
        )}
        label="The query and its plan"
      />
      <DataRows
        name="The index, in its order"
        columns={[...columns, "row"]}
        noteLabel="for this query"
        rows={all.map((e) => ({
          key: String(e.id),
          cells: [...columns.map((c) => e[c]), e.id],
          state: e.read ? "in" : undefined,
          note: e.read ? (e.wanted ? "read, wanted" : "read, dropped") : e.wanted ? "wanted" : "",
        }))}
      />
      <p aria-live="polite" className="text-small text-ink-secondary">
        {says}
      </p>
    </div>
  );
}
