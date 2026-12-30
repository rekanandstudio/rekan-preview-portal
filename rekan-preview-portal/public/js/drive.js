const PATTERNS = [
  /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]{10,})/,
  /drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]{10,})/,
  /docs\.google\.com\/(?:document|presentation|spreadsheets)\/d\/([a-zA-Z0-9_-]{10,})/
];

export function validateDriveUrl(url = "") {
  const trimmed = String(url).trim();
  if (!trimmed) {
    return { valid: false, message: "URL Google Drive wajib diisi." };
  }
  for (const regex of PATTERNS) {
    const match = trimmed.match(regex);
    if (match && match[1]) {
      return { valid: true, fileId: match[1], message: `FILE_ID terdeteksi: ${match[1]}` };
    }
  }
  return {
    valid: false,
    message: "Link tidak valid. Contoh: https://drive.google.com/file/d/FILE_ID/view?usp=sharing"
  };
}
