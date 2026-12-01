"use client";

import { useEffect } from "react";
import { LIGHT_QUERY, resolveTheme, THEME_COLOR, THEME_KEY } from "@/lib/theme";

/** Every listener for a change of theme choice, in this tab. */
export const themeListeners = new Set<() => void>();

export function storedTheme(): string | null {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

/** Shows the theme the stored choice resolves to, and tints the browser's own chrome to match. */
export function applyTheme(choice: string | null = storedTheme()) {
  const light = resolveTheme(choice, matchMedia(LIGHT_QUERY).matches) === "light";
  document.documentElement.classList.toggle("dark", !light);
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute("content", light ? THEME_COLOR.light : THEME_COLOR.dark);
  }
  themeListeners.forEach((listener) => listener());
}

/**
 * Keeps the theme in step after the first paint: with the device while
 * matching it, and with a choice made in another tab.
 */
export function ThemeSync() {
  useEffect(() => {
    applyTheme();
    const device = matchMedia(LIGHT_QUERY);
    const onDevice = () => applyTheme();
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_KEY) applyTheme();
    };
    device.addEventListener("change", onDevice);
    window.addEventListener("storage", onStorage);
    return () => {
      device.removeEventListener("change", onDevice);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return null;
}
