"use client";

import { useState } from "react";

/**
 * A row of bits to switch on and off, with the place value under each and
 * the number they make, in decimal and hexadecimal. Built for the lesson on
 * place value; each bit is a toggle button, so it works from the keyboard.
 */
export function BitToggles({ bits = 8, initial = 0 }: { bits?: number; initial?: number }) {
  const [value, setValue] = useState(initial);
  const places = Array.from({ length: bits }, (_, index) => bits - 1 - index);
  const binary = value.toString(2).padStart(bits, "0");
  const hex = value
    .toString(16)
    .toUpperCase()
    .padStart(Math.ceil(bits / 4), "0");

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label={`${bits} bits`}
        className="grid border-t border-l border-hairline"
        style={{ gridTemplateColumns: `repeat(${bits}, minmax(0, 1fr))` }}
      >
        {places.map((place) => {
          const on = (value >> place) & 1;
          const worth = 2 ** place;
          return (
            // The bit shows over its worth, but its name gives the worth
            // first, then the bit (with a space between, so they read as two
            // words), so what is on screen is in the name, in the same order:
            // "Bit worth 128, 1".
            <button
              key={place}
              type="button"
              aria-pressed={on === 1}
              aria-label={`Bit worth ${worth}, ${on}`}
              onClick={() => setValue((current) => current ^ worth)}
              className={`flex flex-col-reverse items-center gap-1 border-r border-b border-hairline py-2 transition-colors duration-150 ease-standard ${
                on ? "bg-active-fill text-active-ink" : "text-ink-secondary hover:bg-raised"
              }`}
            >
              <span className="font-mono text-mono-label text-ink-faint">{worth}</span>{" "}
              <span className="font-mono text-h5">{on}</span>
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-small text-ink">
        <span>
          <span className="text-ink-faint uppercase">Binary </span>
          {binary}
        </span>
        <span>
          <span className="text-ink-faint uppercase">Decimal </span>
          {value}
        </span>
        <span>
          <span className="text-ink-faint uppercase">Hex </span>
          {hex}
        </span>
      </p>
    </div>
  );
}
