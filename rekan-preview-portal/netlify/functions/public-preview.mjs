import { verifyPreviewPassword } from "./_lib/auth.mjs";
import { buildDownloadUrl, buildEmbedUrl, buildOpenUrl } from "./_lib/drive.mjs";
import { isExpired, json, normalizeSlug, parseBody } from "./_lib/http.mjs";
import { getProjectBySlug } from "./_lib/store.mjs";

function extractSlug(req) {
  const url = new URL(req.url);
  const raw = url.pathname.replace(/^\/api\/preview\/?/, "").split("/")[0];
  return normalizeSlug(decodeURIComponent(raw || ""));
}

function buildPublicPayload(project) {
  return {
    slug: project.slug,
    projectName: project.projectName,
    clientName: project.clientName,
    description: project.description || "",
    category: project.category || "",
    embedUrl: buildEmbedUrl(project.fileId, project.driveType),
    openUrl: buildOpenUrl(project.fileId, project.driveType),
    allowDownload: Boolean(project.allowDownload),
    downloadUrl: project.allowDownload
      ? buildDownloadUrl(project.fileId, project.driveType)
      : null,
    expirationDate: project.expirationDate || "",
    updatedAt: project.updatedAt
  };
}

export default async (req) => {
  if (req.method !== "GET" && req.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  const slug = extractSlug(req);
  if (!slug) return json({ error: "Slug tidak valid." }, 400);

  const project = await getProjectBySlug(slug);
  if (!project) {
    return json({ status: "not_found", error: "Halaman preview tidak ditemukan." }, 404);
  }

  if (isExpired(project.expirationDate)) {
    return json(
      {
        status: "expired",
        project: {
          projectName: project.projectName,
          clientName: project.clientName,
          expirationDate: project.expirationDate
        }
      },
      410
    );
  }

  if (project.passwordAuth) {
    if (req.method === "GET") {
      return json(
        {
          status: "password_required",
          project: {
            projectName: project.projectName,
            clientName: project.clientName,
            category: project.category || ""
          }
        },
        200
      );
    }

    const body = await parseBody(req);
    const inputPassword = body?.password || "";
    const valid = verifyPreviewPassword(inputPassword, project.passwordAuth);
    if (!valid) {
      return json({ status: "invalid_password", error: "Password akses salah." }, 401);
    }

    return json({ status: "ready", project: buildPublicPayload(project) }, 200);
  }

  return json({ status: "ready", project: buildPublicPayload(project) }, 200);
};
