import { isAdminAuthenticated } from "./_lib/auth.mjs";
import { json } from "./_lib/http.mjs";

export default async (req) => {
  if (req.method !== "GET") {
    return json({ error: "Method not allowed." }, 405);
  }
  return json({ authenticated: isAdminAuthenticated(req) }, 200);
};
