import type { ReactNode } from "react";
import { Aside } from "./blocks";

function Shortcut({ keys, children }: { keys: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[minmax(132px,auto)_1fr] gap-4 border-b border-hairline py-2 last:border-b-0">
      <span className="font-mono text-mono-label text-ink-secondary uppercase">{keys}</span>
      <span>{children}</span>
    </li>
  );
}

/** The editor's keys, for the first lessons that use it. */
export function RunningYourCode() {
  return (
    <Aside label="Running your code">
      <ul className="text-small">
        <Shortcut keys="Ctrl+Enter">Run the code and see what it prints.</Shortcut>
        <Shortcut keys="Ctrl+Shift+Enter">Run the tests that check your answer.</Shortcut>
        <Shortcut keys="Ctrl+.">Stop a run, even an endless loop.</Shortcut>
      </ul>
      <p className="text-small text-ink-faint">On a Mac, use Cmd in place of Ctrl.</p>
    </Aside>
  );
}
