import { getStore } from "@netlify/blobs";

const STORE_NAME = "rekan-previews";
const KEY_PREFIX = "project:";

function getProjectStore() {
  // Strong consistency ensures newly created/updated/deleted projects
  // are immediately visible on subsequent list() and get() calls.
  return getStore({ name: STORE_NAME, consistency: "strong" });
}

export async function listProjects() {
  const store = getProjectStore();
  const { blobs } = await store.list({ prefix: KEY_PREFIX });
  const items = await Promise.all(
    blobs.map(async (entry) => {
      try {
        return await store.get(entry.key, { type: "json" });
      } catch {
        return null;
      }
    })
  );

  return items
    .filter(Boolean)
    .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());
}

export async function getProjectBySlug(slug) {
  const store = getProjectStore();
  return await store.get(`${KEY_PREFIX}${slug}`, { type: "json" });
}

export async function saveProject(project) {
  const store = getProjectStore();
  await store.setJSON(`${KEY_PREFIX}${project.slug}`, project);
  return project;
}

export async function deleteProjectBySlug(slug) {
  const store = getProjectStore();
  await store.delete(`${KEY_PREFIX}${slug}`);
}

export function toAdminDTO(project) {
  return {
    slug: project.slug,
    projectName: project.projectName,
    clientName: project.clientName,
    description: project.description || "",
    category: project.category || "",
    driveUrl: project.driveUrl,
    fileId: project.fileId,
    driveType: project.driveType || "file",
    allowDownload: Boolean(project.allowDownload),
    hasPassword: Boolean(project.passwordAuth),
    expirationDate: project.expirationDate || "",
    createdAt: project.createdAt,
    updatedAt: project.updatedAt
  };
}
