"use client";

import { useSyncExternalStore } from "react";
import { applyTheme, storedTheme, themeListeners } from "@/components/shell/theme-sync";
import { parseTheme, THEME_KEY, type Theme } from "@/lib/theme";

const OPTIONS: { value: Theme; label: string }[] = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "system", label: "Match device" },
];

function subscribe(listener: () => void) {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
}

const current = () => parseTheme(storedTheme());

function choose(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage unavailable (private mode): the choice lasts for this visit.
  }
  applyTheme(theme);
}

/** Dark (the default), light, or whatever the device is set to, saved on this device. As in Axiom. */
export function ThemeSwitch() {
  const theme = useSyncExternalStore(subscribe, current, () => "dark" as Theme);
  return (
    <div className="flex flex-col gap-3">
      <div role="radiogroup" aria-label="Theme" className="inline-flex w-fit flex-wrap border border-hairline">
        {OPTIONS.map((option) => {
          const checked = theme === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={checked}
              onClick={() => choose(option.value)}
              className={`h-10 px-5 text-small focus-visible:-outline-offset-2 ${
                checked ? "bg-active-fill text-active-ink" : "text-ink-secondary hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <p className="text-small text-ink-secondary">
        {theme === "system"
          ? "Bedrock follows your device's light or dark setting, and changes when it does."
          : "Saved on this device."}
      </p>
    </div>
  );
}
