import { CONFIG } from "./config.js";

async function request(url, options = {}) {
  const res = await fetch(url, {
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export const AdminAPI = {
  checkSession: () => request(CONFIG.API.SESSION),
  login: (password) =>
    request(CONFIG.API.LOGIN, { method: "POST", body: JSON.stringify({ password }) }),
  logout: () => request(CONFIG.API.LOGOUT, { method: "POST" }),
  listProjects: () => request(CONFIG.API.PROJECTS),
  createProject: (payload) =>
    request(CONFIG.API.PROJECTS, { method: "POST", body: JSON.stringify(payload) }),
  updateProject: (slug, payload) =>
    request(`${CONFIG.API.PROJECTS}/${encodeURIComponent(slug)}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  deleteProject: (slug) =>
    request(`${CONFIG.API.PROJECTS}/${encodeURIComponent(slug)}`, { method: "DELETE" })
};

export const PublicAPI = {
  getPreview: (slug) => request(`${CONFIG.API.PREVIEW}/${encodeURIComponent(slug)}`),
  unlockPreview: (slug, password) =>
    request(`${CONFIG.API.PREVIEW}/${encodeURIComponent(slug)}`, {
      method: "POST",
      body: JSON.stringify({ password })
    })
};
