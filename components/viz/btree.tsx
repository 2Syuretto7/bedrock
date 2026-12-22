"use client";

import { useState } from "react";
import { INNER, LEAVES, realPages, ROOT, search, TABLE } from "@/lib/viz/btree";
import { Choice, Label, Reading, Readout, Slider, Steps } from "./controls";

const WAYS = ["through the index", "through the table"] as const;
const COUNT = new Intl.NumberFormat("en-US");

/** A page of the index or of the table: filled when it is the one being read, ruled darker once it has been. */
function Page({ values, state }: { values: number[]; state: "now" | "read" | "unread" }) {
  return (
    <span
      data-state={state}
      className={`border px-2 py-1 font-mono text-small whitespace-nowrap transition-colors duration-150 ease-standard ${
        state === "now"
          ? "border-active-ink bg-active-fill text-active-ink"
          : state === "read"
            ? "border-input text-ink"
            : "border-hairline text-ink-faint"
      }`}
    >
      {values.join("  ")}
      <span className="sr-only">{state === "now" ? ", being read" : state === "read" ? ", read" : ""}</span>
    </span>
  );
}

function Level({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{name}</Label>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

/**
 * Finding one row by its day: down a B-tree a page at a time, or through all
 * of the table. Under it, the same two counts for a table of a real size.
 * Built for the lesson on indexes.
 */
export function BTree() {
  const [day, setDay] = useState(48);
  const [way, setWay] = useState<(typeof WAYS)[number]>("through the index");
  const [step, setStep] = useState(0);
  const [power, setPower] = useState(6);
  const { inner, leaf, found, table } = search(day);
  const byIndex = way === "through the index";
  const count = byIndex ? (found ? 4 : 3) : TABLE.length;
  const at = Math.min(step, count - 1);
  const state = (when: number) => (at === when ? "now" : at > when ? "read" : "unread");
  const real = realPages(10 ** power);
  const first = inner * 3;
  const says = byIndex
    ? [
        `The top page says where each of three pages begins. ${day} goes under ${ROOT[inner]}.`,
        `One level down, ${day} goes under ${INNER[inner][leaf - first]}.`,
        found
          ? `The last level holds every day, in order, and beside each the place of its row. ${day} is here.`
          : `The last level holds every day, in order. ${day} would be on this page and is not, so there is no such row, and the table is never opened.`,
        `One page of the table, and there is the row. Four pages read, where the table has nine.`,
      ][at]
    : at < TABLE.length - 1
      ? `Page ${at + 1} of the table. The rows lie in the order they came, so ${day} may be on any page${
          TABLE.slice(0, at + 1).some((page) => page.includes(day))
            ? ", and there may be another after the one found"
            : ""
        }.`
      : `All nine pages read, ${found ? "to find one row and be sure it is the only one" : "to be sure that there is no such row"}.`;
  return (
    <div className="flex flex-col gap-4">
      <Slider
        label="Find day"
        value={day}
        min={1}
        max={84}
        onChange={(next) => {
          setDay(next);
          setStep(0);
        }}
      />
      <Choice
        label="Look"
        options={WAYS}
        value={way}
        onChange={(next) => {
          setWay(next);
          setStep(0);
        }}
      />
      <Steps step={at} count={count} onStep={setStep} next="Next page" where={`${at + 1} read`} />
      {byIndex ? (
        <>
          <Level name="Top page of the index">
            <Page values={ROOT} state={state(0)} />
          </Level>
          <Level name="Second level">
            {INNER.map((page, i) => (
              <Page key={page[0]} values={page} state={i === inner ? state(1) : "unread"} />
            ))}
          </Level>
          <Level name={at < 1 ? "Last level" : `Last level, the pages under ${ROOT[inner]}`}>
            {LEAVES.slice(first, first + 3).map((page, i) => (
              <Page key={page[0]} values={page} state={first + i === leaf ? state(2) : "unread"} />
            ))}
          </Level>
        </>
      ) : null}
      <Level name="The table">
        {TABLE.map((page, i) => (
          <Page key={page[0]} values={page} state={byIndex ? (i === table ? state(3) : "unread") : state(i)} />
        ))}
      </Level>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {says}
      </p>
      <Slider
        label="Rows in a real table"
        value={power}
        min={3}
        max={9}
        onChange={setPower}
        display={COUNT.format(10 ** power)}
      />
      <Readout className="flex flex-wrap gap-x-6 gap-y-2">
        <Reading label="Pages through the index">{real.index}</Reading>
        <Reading label="Pages in the table">{COUNT.format(real.scan)}</Reading>
      </Readout>
    </div>
  );
}
