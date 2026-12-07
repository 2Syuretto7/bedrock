"use client";

import { useState } from "react";
import { CART_ORDERS, cartLines, cartRun, type CartMade } from "@/lib/viz/testing";
import { Choice, CodeLines, Printed, Readout, Reading } from "./controls";

const MADE: Record<CartMade, string> = {
  module: "once, at the top",
  fixture: "by a fixture, for each test",
};

const SHORT: Record<string, string> = {
  test_add_pen: "pen",
  test_add_two: "two",
  test_starts_empty: "empty",
};

/**
 * Three tests of a shopping cart, with the cart made once at the top of
 * the file or by a fixture, and the tests written in one of three orders.
 * Each test shows the cart it starts with and ends with, and whether it
 * passes: with one cart for the file, what one test adds is there for the
 * next, and the results change with the order. Built for the lesson on
 * fixtures.
 */
export function CartTests() {
  const [made, setMade] = useState<CartMade>("module");
  const [order, setOrder] = useState(0);
  const run = cartRun(made, order);

  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="The cart is made"
        options={["module", "fixture"] as CartMade[]}
        value={made}
        onChange={setMade}
        render={(m) => MADE[m]}
      />
      <Choice
        label="Tests in the order"
        options={CART_ORDERS.map((_, k) => k)}
        value={order}
        onChange={setOrder}
        render={(k) => CART_ORDERS[k].map((n) => SHORT[n]).join(", ")}
      />
      <CodeLines lines={cartLines(made, order)} label="test_cart.py" />
      <Printed
        label="What each test sees"
        text={run.rows
          .map((r) => `${r.name}: starts with ${r.starts}, ends with ${r.ends}, ${r.passes ? "passed" : "failed"}`)
          .join("\n")}
      />
      <Readout className="flex flex-col gap-1">
        <Reading label="Progress">{run.progress}</Reading>
        <Reading label="Summary">{run.summary}</Reading>
      </Readout>
      <p aria-live="polite" className="text-small text-ink-secondary">
        {made === "fixture"
          ? "pytest calls the fixture again for each test that names cart, so every test starts with an empty list of its own, and the order makes no difference."
          : run.failing.length === 0
            ? "Every test passes in this order, but only by luck of the order: each test after the first starts with what the earlier ones left in the one shared list."
            : `There is one list for the whole file, so each test starts with what the earlier ones left in it: ${run.failing.join(" and ")} ${run.failing.length === 1 ? "fails" : "fail"} for that reason alone.`}
      </p>
    </div>
  );
}
