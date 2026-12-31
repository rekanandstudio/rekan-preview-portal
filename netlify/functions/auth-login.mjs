import { buildSessionCookie, createSessionToken, verifyAdminPassword } from "./_lib/auth.mjs";
import { json, parseBody } from "./_lib/http.mjs";

export default async (req) => {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  const body = await parseBody(req);
  if (!body || !body.password) {
    return json({ error: "Password wajib diisi." }, 400);
  }

  try {
    const valid = verifyAdminPassword(body.password);
    if (!valid) {
      return json({ error: "Password admin tidak valid." }, 401);
    }

    const token = createSessionToken();
    return json(
      { authenticated: true },
      200,
      { "Set-Cookie": buildSessionCookie(req, token) }
    );
  } catch (err) {
    return json({ error: err.message || "Konfigurasi server belum lengkap." }, 500);
  }
};
