/**
 * Where to go after signing in: only a path on this site, never another
 * origin ("//evil.example" and "/\\evil.example" are refused).
 */
export function safeNextPath(value: unknown): string {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/";
  if (/[\u0000-\u001f]/u.test(value)) return "/";
  if (value.startsWith("/sign-in") || value.startsWith("/claim")) return "/";
  return value;
}
