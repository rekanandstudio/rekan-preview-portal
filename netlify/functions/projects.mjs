import { hashPreviewPassword, isAdminAuthenticated } from "./_lib/auth.mjs";
import { parseGoogleDriveUrl } from "./_lib/drive.mjs";
import { isValidSlug, json, normalizeSlug, parseBody } from "./_lib/http.mjs";
import {
  deleteProjectBySlug,
  getProjectBySlug,
  listProjects,
  saveProject,
  toAdminDTO
} from "./_lib/store.mjs";

function extractSlugFromPath(req) {
  const url = new URL(req.url);
  const parts = url.pathname.replace(/^\/api\/projects\/?/, "").split("/").filter(Boolean);
  return parts[0] ? normalizeSlug(decodeURIComponent(parts[0])) : null;
}

export default async (req) => {
  if (!isAdminAuthenticated(req)) {
    return json({ error: "Unauthorized. Silakan login kembali." }, 401);
  }

  const targetSlug = extractSlugFromPath(req);

  try {
    if (req.method === "GET") {
      const projects = await listProjects();
      return json({ projects: projects.map(toAdminDTO) }, 200);
    }

    if (req.method === "POST") {
      const body = await parseBody(req);
      if (!body) return json({ error: "Payload tidak valid." }, 400);

      const projectName = String(body.projectName || "").trim();
      const clientName = String(body.clientName || "").trim();
      const slug = normalizeSlug(body.slug || projectName);

      if (!projectName || !clientName) {
        return json({ error: "Project Name dan Client Name wajib diisi." }, 400);
      }
      if (!isValidSlug(slug)) {
        return json({ error: "Slug tidak valid atau menggunakan kata yang dipesan sistem." }, 400);
      }

      const existing = await getProjectBySlug(slug);
      if (existing) {
        return json({ error: `Slug "/${slug}" sudah digunakan. Pilih slug lain.` }, 409);
      }

      const parsedDrive = parseGoogleDriveUrl(body.driveUrl);
      if (!parsedDrive.valid) {
        return json({ error: parsedDrive.error }, 400);
      }

      const now = new Date().toISOString();
      const password = String(body.password || "").trim();

      const newProject = {
        slug,
        projectName,
        clientName,
        description: String(body.description || "").trim(),
        category: String(body.category || "").trim(),
        driveUrl: String(body.driveUrl).trim(),
        fileId: parsedDrive.fileId,
        driveType: parsedDrive.driveType,
        allowDownload: Boolean(body.allowDownload),
        passwordAuth: password ? hashPreviewPassword(password) : null,
        expirationDate: String(body.expirationDate || "").trim(),
        createdAt: now,
        updatedAt: now
      };

      await saveProject(newProject);
      return json({ project: toAdminDTO(newProject) }, 201);
    }

    if (req.method === "PUT") {
      if (!targetSlug) return json({ error: "Slug proyek diperlukan." }, 400);

      const existing = await getProjectBySlug(targetSlug);
      if (!existing) return json({ error: "Proyek tidak ditemukan." }, 404);

      const body = await parseBody(req);
      if (!body) return json({ error: "Payload tidak valid." }, 400);

      const projectName = String(body.projectName || "").trim();
      const clientName = String(body.clientName || "").trim();
      const nextSlug = normalizeSlug(body.slug || targetSlug);

      if (!projectName || !clientName) {
        return json({ error: "Project Name dan Client Name wajib diisi." }, 400);
      }
      if (!isValidSlug(nextSlug)) {
        return json({ error: "Slug tidak valid atau menggunakan kata yang dipesan sistem." }, 400);
      }

      if (nextSlug !== targetSlug) {
        const collision = await getProjectBySlug(nextSlug);
        if (collision) {
          return json({ error: `Slug "/${nextSlug}" sudah digunakan proyek lain.` }, 409);
        }
      }

      const parsedDrive = parseGoogleDriveUrl(body.driveUrl);
      if (!parsedDrive.valid) {
        return json({ error: parsedDrive.error }, 400);
      }

      let passwordAuth = existing.passwordAuth || null;
      const newPassword = String(body.password || "").trim();
      if (body.clearPassword) {
        passwordAuth = null;
      } else if (newPassword) {
        passwordAuth = hashPreviewPassword(newPassword);
      }

      const updated = {
        ...existing,
        slug: nextSlug,
        projectName,
        clientName,
        description: String(body.description || "").trim(),
        category: String(body.category || "").trim(),
        driveUrl: String(body.driveUrl).trim(),
        fileId: parsedDrive.fileId,
        driveType: parsedDrive.driveType,
        allowDownload: Boolean(body.allowDownload),
        passwordAuth,
        expirationDate: String(body.expirationDate || "").trim(),
        updatedAt: new Date().toISOString()
      };

      await saveProject(updated);
      if (nextSlug !== targetSlug) {
        await deleteProjectBySlug(targetSlug);
      }

      return json({ project: toAdminDTO(updated) }, 200);
    }

    if (req.method === "DELETE") {
      if (!targetSlug) return json({ error: "Slug proyek diperlukan." }, 400);
      const existing = await getProjectBySlug(targetSlug);
      if (!existing) return json({ error: "Proyek tidak ditemukan." }, 404);

      await deleteProjectBySlug(targetSlug);
      return json({ deleted: true, slug: targetSlug }, 200);
    }

    return json({ error: "Method not allowed." }, 405);
  } catch (err) {
    return json({ error: err.message || "Terjadi kesalahan pada server." }, 500);
  }
};
