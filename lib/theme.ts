/**
 * Theme, as in Axiom. Bedrock is dark by default; Settings offers light, or
 * matching the device. The choice lives in localStorage and an inline script
 * applies it before the first paint, so the page never flashes the wrong
 * theme. While matching the device, components/shell/theme-sync.tsx follows
 * the device as it changes.
 */
export const THEME_KEY = "bedrock:theme";

export type Theme = "dark" | "light" | "system";

export const LIGHT_QUERY = "(prefers-color-scheme: light)";

/** The browser's own chrome follows the canvas. Mirrors --color-gray-900 and white in app/globals.css. */
export const THEME_COLOR = { dark: "#0d0d0d", light: "#ffffff" } as const;

/** The theme to show for a stored choice, given whether the device prefers light. */
export function resolveTheme(choice: string | null, deviceLight: boolean): "dark" | "light" {
  return choice === "light" || (choice === "system" && deviceLight) ? "light" : "dark";
}

export function parseTheme(value: string | null): Theme {
  return value === "light" || value === "system" ? value : "dark";
}

export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||(t==="system"&&matchMedia("${LIGHT_QUERY}").matches)){document.documentElement.classList.remove("dark")}}catch(e){}})()`;
