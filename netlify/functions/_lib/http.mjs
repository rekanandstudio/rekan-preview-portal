export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "css",
  "js",
  "assets",
  "index",
  "preview",
  "favicon.ico",
  "robots.txt"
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
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export function normalizeSlug(input = "") {
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function isValidSlug(slug) {
  if (!slug || slug.length < 2 || slug.length > 80) return false;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return false;
  if (RESERVED_SLUGS.has(slug)) return false;
  return true;
}

export function isExpired(expirationDate) {
  if (!expirationDate) return false;
  const endOfDay = new Date(`${expirationDate}T23:59:59.999Z`);
  if (Number.isNaN(endOfDay.getTime())) return false;
  return Date.now() > endOfDay.getTime();
}
