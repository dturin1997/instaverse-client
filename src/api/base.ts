export function apiBase(origin: string, configured?: string, legacy?: string) {
  const override = configured?.trim() || legacy?.trim();
  if (override) return override.replace(/\/+$/, "");

  return origin === "https://instaverse.djturin.dev"
    ? "https://instaverse-server-production.up.railway.app"
    : "";
}
