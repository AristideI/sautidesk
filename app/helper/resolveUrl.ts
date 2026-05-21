import { BACKEND_URL } from "~/config";

export function resolveUrl(url: string | null | undefined): string | null {
  if (url == null || !String(url).trim()) return null;
  const u = String(url).trim();
  if (u.startsWith("http://") || u.startsWith("https://")) return u;
  const base = (BACKEND_URL ?? "").replace(/\/$/, "");
  if (!base) return u.startsWith("/") ? u : `/${u}`;
  return u.startsWith("/") ? `${base}${u}` : `${base}/${u}`;
}
