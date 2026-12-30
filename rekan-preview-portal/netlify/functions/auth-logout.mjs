import { buildClearSessionCookie } from "./_lib/auth.mjs";
import { json } from "./_lib/http.mjs";

export default async (req) => {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  return json(
    { authenticated: false },
    200,
    { "Set-Cookie": buildClearSessionCookie(req) }
  );
};
