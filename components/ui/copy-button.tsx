"use client";

import { useEffect, useState } from "react";
import { Button } from "./button";
import { CheckIcon } from "./icons";

/** A secondary button that copies a value and says "Copied", with a tick, for two seconds, as in Axiom. */
export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <Button variant="secondary" onClick={copy} disabled={!value} icon={copied ? <CheckIcon /> : undefined}>
        {copied ? "Copied" : label}
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
}
