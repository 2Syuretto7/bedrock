"use client";

import { Button } from "@/components/ui/button";

/** Opens the browser's print dialogue, where the Portfolio can also be saved as a PDF, as in Axiom. */
export function PrintButton() {
  return (
    <Button type="button" variant="secondary" className="print:hidden" onClick={() => window.print()}>
      Print or save as PDF
    </Button>
  );
}
