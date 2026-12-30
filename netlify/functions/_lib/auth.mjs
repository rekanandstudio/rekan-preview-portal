import crypto from "node:crypto";

const COOKIE_NAME = "rekan_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 jam

function getSecrets() {
  const adminPassword = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.SESSION_SECRET;
  if (!adminPassword || !sessionSecret) {
    throw new Error("Environment variables ADMIN_PASSWORD dan SESSION_SECRET belum dikonfigurasi.");
  }
  return { adminPassword, sessionSecret };
}

function sha256Buffer(value) {
  return crypto.createHash("sha256").update(String(value)).digest();
}

export function verifyAdminPassword(inputPassword) {
  const { adminPassword } = getSecrets();
  return crypto.timingSafeEqual(sha256Buffer(inputPassword || ""), sha256Buffer(adminPassword));
}

export function createSessionToken() {
  const { sessionSecret } = getSecrets();
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
    })
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", sessionSecret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

export function buildSessionCookie(req, token) {
  const isHttps = req.url.startsWith("https://");
  const secureFlag = isHttps ? "; Secure" : "";
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
}

export function buildClearSessionCookie(req) {
  const isHttps = req.url.startsWith("https://");
  const secureFlag = isHttps ? "; Secure" : "";
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secureFlag}`;
}

function parseCookies(req) {
  const header = req.headers.get("cookie") || "";
  const map = {};
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k) map[k] = decodeURIComponent(v.join("="));
  }
  return map;
}

export function isAdminAuthenticated(req) {
  try {
    const { sessionSecret } = getSecrets();
    const cookies = parseCookies(req);
    const token = cookies[COOKIE_NAME];
    if (!token || !token.includes(".")) return false;

    const [payload, signature] = token.split(".");
    const expectedSig = crypto
      .createHmac("sha256", sessionSecret)
      .update(payload)
      .digest("base64url");

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return false;
    }

    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return decoded.role === "admin" && typeof decoded.exp === "number" && decoded.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function hashPreviewPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(plainPassword), salt, 64).toString("hex");
  return { salt, hash };
}

export function verifyPreviewPassword(plainPassword, stored) {
  if (!stored || !stored.salt || !stored.hash) return false;
  const derived = crypto.scryptSync(String(plainPassword || ""), stored.salt, 64);
  const storedBuf = Buffer.from(stored.hash, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}
