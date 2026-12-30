export function validateDriveUrl(rawUrl = "") {
  const value = String(rawUrl).trim();
  if (!value) return { valid: false, message: "URL Google Drive wajib diisi." };

  let url;
  try { url = new URL(value); } catch {
    return { valid: false, message: "Masukkan URL Google Drive yang valid." };
  }

  if (url.protocol !== "https:" || url.username || url.password) {
    return { valid: false, message: "Link harus menggunakan HTTPS dan berasal langsung dari Google Drive." };
  }

  const patterns = [
    { host: "drive.google.com", regex: /^\/file\/d\/([a-zA-Z0-9_-]{10,})(?:\/|$)/ },
    { host: "docs.google.com", regex: /^\/document\/d\/([a-zA-Z0-9_-]{10,})(?:\/|$)/ },
    { host: "docs.google.com", regex: /^\/presentation\/d\/([a-zA-Z0-9_-]{10,})(?:\/|$)/ },
    { host: "docs.google.com", regex: /^\/spreadsheets\/d\/([a-zA-Z0-9_-]{10,})(?:\/|$)/ }
  ];

  for (const pattern of patterns) {
    if (url.hostname !== pattern.host) continue;
    const match = url.pathname.match(pattern.regex);
    if (match?.[1]) return { valid: true, fileId: match[1], message: `FILE_ID terdeteksi: ${match[1]}` };
  }

  if (url.hostname === "drive.google.com" && ["/open", "/uc"].includes(url.pathname)) {
    const fileId = url.searchParams.get("id") || "";
    if (/^[a-zA-Z0-9_-]{10,}$/.test(fileId)) {
      return { valid: true, fileId, message: `FILE_ID terdeteksi: ${fileId}` };
    }
  }

  return {
    valid: false,
    message: "Link tidak valid. Gunakan link share resmi dari drive.google.com atau docs.google.com."
  };
}
