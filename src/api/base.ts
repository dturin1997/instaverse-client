export function apiBase(origin: string, configured?: string, legacy?: string) {
  // Production uses Vercel rewrites so cookies, preflights and redirects
  // never depend on cross-origin browser access to Railway.
  if (origin === "https://instaverse.djturin.dev") return "/api";
  return (configured?.trim() || legacy?.trim() || "").replace(/\/+$/, "");
}
