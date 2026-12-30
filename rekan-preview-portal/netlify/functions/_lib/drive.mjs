const DRIVE_PATTERNS = [
  { host: "drive.google.com", type: "file", regex: /^\/file\/d\/([a-zA-Z0-9_-]{10,})(?:\/|$)/ },
  { host: "drive.google.com", type: "file", regex: /^\/(?:open|uc)$/ },
  { host: "docs.google.com", type: "document", regex: /^\/document\/d\/([a-zA-Z0-9_-]{10,})(?:\/|$)/ },
  { host: "docs.google.com", type: "presentation", regex: /^\/presentation\/d\/([a-zA-Z0-9_-]{10,})(?:\/|$)/ },
  { host: "docs.google.com", type: "spreadsheets", regex: /^\/spreadsheets\/d\/([a-zA-Z0-9_-]{10,})(?:\/|$)/ }
];

export function parseGoogleDriveUrl(rawUrl = "") {
  let url;
  try {
    url = new URL(String(rawUrl).trim());
  } catch {
    return { valid: false, error: "Masukkan URL Google Drive yang valid." };
  }

  if (url.protocol !== "https:" || url.username || url.password) {
    return { valid: false, error: "Link harus menggunakan HTTPS dan berasal langsung dari Google Drive." };
  }

  for (const pattern of DRIVE_PATTERNS) {
    if (url.hostname !== pattern.host) continue;
    const match = url.pathname.match(pattern.regex);
    let fileId = match?.[1] || "";

    if (!fileId && pattern.host === "drive.google.com" && (url.pathname === "/open" || url.pathname === "/uc")) {
      fileId = url.searchParams.get("id") || "";
    }

    if (fileId && /^[a-zA-Z0-9_-]{10,}$/.test(fileId)) {
      return {
        valid: true,
        fileId,
        driveType: pattern.type,
        embedUrl: buildEmbedUrl(fileId, pattern.type),
        downloadUrl: buildDownloadUrl(fileId, pattern.type)
      };
    }
  }

  return {
    valid: false,
    error: "Format link Google Drive tidak valid. Gunakan link share resmi dari drive.google.com atau docs.google.com."
  };
}

export function buildEmbedUrl(fileId, type = "file") {
  if (type === "document") return `https://docs.google.com/document/d/${fileId}/preview`;
  if (type === "presentation") return `https://docs.google.com/presentation/d/${fileId}/embed?start=false&loop=false`;
  if (type === "spreadsheets") return `https://docs.google.com/spreadsheets/d/${fileId}/preview`;
  return `https://drive.google.com/file/d/${fileId}/preview`;
}

export function buildDownloadUrl(fileId, type = "file") {
  if (type === "document") return `https://docs.google.com/document/d/${fileId}/export?format=pdf`;
  if (type === "presentation") return `https://docs.google.com/presentation/d/${fileId}/export/pdf`;
  if (type === "spreadsheets") return `https://docs.google.com/spreadsheets/d/${fileId}/export?format=xlsx`;
  return `https://drive.google.com/uc?export=download&id=${fileId}`;
}

export function buildOpenUrl(fileId, type = "file") {
  if (type === "document") return `https://docs.google.com/document/d/${fileId}/view`;
  if (type === "presentation") return `https://docs.google.com/presentation/d/${fileId}/present`;
  if (type === "spreadsheets") return `https://docs.google.com/spreadsheets/d/${fileId}/view`;
  return `https://drive.google.com/file/d/${fileId}/view`;
}
