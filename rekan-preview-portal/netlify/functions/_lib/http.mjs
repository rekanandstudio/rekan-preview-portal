export const RESERVED_SLUGS = new Set([
  "admin", "api", "css", "js", "assets", "index", "preview", "favicon.ico", "robots.txt"
]);

export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders
    }
  });
}

export async function parseBody(req) {
  try { return await req.json(); } catch { return null; }
}

export function normalizeSlug(input = "") {
  return String(input).toLowerCase().trim()
    .replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

export function isValidSlug(slug) {
  if (!slug || slug.length < 2 || slug.length > 80) return false;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return false;
  return !RESERVED_SLUGS.has(slug);
}

export function isExpired(expirationDate) {
  if (!expirationDate) return false;
  // Expiration date is interpreted as end-of-day in Pontianak (WIB/WITA-style UTC+7).
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expirationDate)) return true;
  const endOfDay = Date.parse(`${expirationDate}T23:59:59.999+07:00`);
  if (!Number.isFinite(endOfDay)) return true;
  return Date.now() > endOfDay;
}
