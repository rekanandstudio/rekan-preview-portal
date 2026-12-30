const DRIVE_PATTERNS = [
  { type: "file", regex: /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/ },
  { type: "file", regex: /drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]{10,})/ },
  { type: "document", regex: /docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]{10,})/ },
  { type: "presentation", regex: /docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]{10,})/ },
  { type: "spreadsheets", regex: /docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]{10,})/ }
];

export function parseGoogleDriveUrl(rawUrl = "") {
  const url = String(rawUrl).trim();
  if (!url) {
    return { valid: false, error: "URL Google Drive wajib diisi." };
  }

  for (const { type, regex } of DRIVE_PATTERNS) {
    const match = url.match(regex);
    if (match && match[1]) {
      const fileId = match[1];
      return {
        valid: true,
        fileId,
        driveType: type,
        embedUrl: buildEmbedUrl(fileId, type),
        downloadUrl: buildDownloadUrl(fileId, type)
      };
    }
  }

  return {
    valid: false,
    error: "Format link Google Drive tidak valid. Gunakan link share seperti https://drive.google.com/file/d/FILE_ID/view"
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
