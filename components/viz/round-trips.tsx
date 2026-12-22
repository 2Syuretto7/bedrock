"use client";

import { useState } from "react";
import { PLANS, queries, time } from "@/lib/viz/round-trips";
import { Label, Slider } from "./controls";

const ROWS = [10, 50, 100, 200, 500, 1000];
const TRIPS = [0.2, 0.5, 1, 5, 20, 80];
const WHERE = [
  "on the same machine",
  "in the same building",
  "in the same city",
  "in a city nearby",
  "across the country",
  "on another continent",
];
const COUNT = new Intl.NumberFormat("en-US");
const shown = (ms: number) =>
  ms < 1000 ? `${Number(ms.toPrecision(3))} ms` : `${Number((ms / 1000).toPrecision(3))} s`;

/**
 * The time a page takes to get its rows and what belongs to them, asked in
 * three ways, as the database is moved further off. Built for the lesson on
 * SQL from Python.
 */
export function RoundTrips() {
  const [rows, setRows] = useState(3);
  const [trip, setTrip] = useState(2);
  const times = PLANS.map((plan) => time(plan, ROWS[rows], TRIPS[trip]));
  const most = Math.max(...times);
  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="Runs on the page"
        value={rows}
        min={0}
        max={5}
        onChange={setRows}
        display={COUNT.format(ROWS[rows])}
      />
      <Slider
        label="The database is"
        value={trip}
        min={0}
        max={5}
        onChange={setTrip}
        display={`${WHERE[trip]}, ${TRIPS[trip]} ms there and back`}
      />
      <dl aria-live="polite" className="flex flex-col gap-4">
        {PLANS.map((plan, i) => (
          <div key={plan} className="flex flex-col gap-1.5">
            <dt>
              <Label>{plan}</Label>
            </dt>
            <dd className="flex flex-col gap-1.5 font-mono text-small text-ink">
              <span aria-hidden="true" className="block h-2 w-full border border-hairline">
                <span
                  className="block h-full bg-active-ink transition-[width] duration-150 ease-standard"
                  style={{ width: `${Math.max(0.5, (times[i] / most) * 100)}%` }}
                />
              </span>
              <span>
                {queries(plan, ROWS[rows]) === 1 ? "1 query" : `${COUNT.format(queries(plan, ROWS[rows]))} queries`},{" "}
                {shown(times[i])}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-small text-ink-secondary">
        The database does the same work each time, 0.02 ms a row. All the rest is waiting for messages to go and come
        back.
      </p>
    </div>
  );
}
