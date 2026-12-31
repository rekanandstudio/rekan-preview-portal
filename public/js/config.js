export const CONFIG = {
  PORTAL_ORIGIN: window.location.origin,
  PUBLIC_DISPLAY_ORIGIN: window.location.hostname === "localhost"
    ? window.location.origin
    : "https://preview.rekanand.id",
  API: {
    LOGIN: "/api/auth/login",
    LOGOUT: "/api/auth/logout",
    SESSION: "/api/auth/session",
    PROJECTS: "/api/projects",
    PREVIEW: "/api/preview"
  },
  RESERVED_SLUGS: ["admin", "api", "css", "js", "assets", "index", "preview"]
};
