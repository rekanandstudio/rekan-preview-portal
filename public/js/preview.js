import { PublicAPI } from "./api.js";
import { formatDateID } from "./utils.js";

const slug = window.location.pathname.replace(/^\/+|\/+$/g, "").split("/")[0];

const views = {
  loading: document.getElementById("view-loading"),
  password: document.getElementById("view-password"),
  error: document.getElementById("view-error"),
  ready: document.getElementById("view-ready")
};

function showView(name) {
  Object.entries(views).forEach(([k, el]) => {
    el.classList.toggle("hidden", k !== name);
  });
}

function renderError(code, title, desc) {
  document.getElementById("error-code").textContent = code;
  document.getElementById("error-title").textContent = title;
  document.getElementById("error-desc").textContent = desc;
  document.title = `${title} — REKAN&`;
  showView("error");
}

function renderReady(project) {
  document.title = `${project.projectName} — REKAN&`;
  document.getElementById("header-slug").textContent = `/${project.slug}`;
  document.getElementById("meta-client").textContent = project.clientName;
  document.getElementById("project-title").textContent = project.projectName;

  if (project.category) {
    document.getElementById("meta-category").textContent = project.category;
    document.getElementById("row-category").classList.remove("hidden");
  }

  if (project.updatedAt) {
    const isoDate = String(project.updatedAt).slice(0, 10);
    document.getElementById("meta-updated").textContent = formatDateID(isoDate);
    document.getElementById("row-updated").classList.remove("hidden");
  }

  if (project.expirationDate) {
    document.getElementById("meta-expiry").textContent = formatDateID(project.expirationDate);
    document.getElementById("row-expiry").classList.remove("hidden");
  }

  const descEl = document.getElementById("project-desc");
  if (project.description) {
    descEl.textContent = project.description;
    descEl.classList.remove("hidden");
  }

  const dlBtn = document.getElementById("download-btn");
  if (project.allowDownload && project.downloadUrl) {
    dlBtn.href = project.downloadUrl;
    dlBtn.classList.remove("hidden");
  }

  const iframe = document.getElementById("drive-iframe");
  const statusEl = document.getElementById("iframe-status");
  const loaderEl = document.getElementById("iframe-loader");

  iframe.addEventListener("load", () => {
    statusEl.textContent = "READY";
    loaderEl.classList.add("hidden");
  });

  iframe.src = project.embedUrl;
  showView("ready");
}

async function init() {
  document.getElementById("footer-year").textContent = new Date().getFullYear();

  if (!slug) {
    renderError("404 // NOT FOUND", "Halaman tidak ditemukan", "Slug preview tidak valid.");
    return;
  }

  document.getElementById("header-slug").textContent = `/${slug}`;
  const { ok, status, data } = await PublicAPI.getPreview(slug);

  if (status === 404) {
    renderError("404 // NOT FOUND", "Halaman preview tidak ditemukan", "Periksa kembali tautan yang Anda buka atau hubungi tim Rekan& Studio.");
    return;
  }

  if (status === 410 || data.status === "expired") {
    const exp = data.project?.expirationDate ? formatDateID(data.project.expirationDate) : "";
    renderError(
      "410 // EXPIRED",
      data.project?.projectName || "Tautan Preview Kedaluwarsa",
      `Masa akses halaman preview ini telah berakhir${exp ? ` pada ${exp}` : ""}. Silakan hubungi tim Rekan& Studio untuk memperpanjang akses.`
    );
    return;
  }

  if (ok && data.status === "password_required") {
    document.getElementById("pw-meta").textContent = `CLIENT // ${data.project.clientName.toUpperCase()}`;
    document.getElementById("pw-title").textContent = data.project.projectName;
    document.title = `Protected — ${data.project.projectName} — REKAN&`;
    showView("password");

    const form = document.getElementById("pw-form");
    const input = document.getElementById("preview-password");
    const errEl = document.getElementById("pw-error");
    const submitBtn = document.getElementById("pw-submit");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errEl.classList.add("hidden");
      submitBtn.disabled = true;
      submitBtn.textContent = "Memverifikasi...";

      const unlock = await PublicAPI.unlockPreview(slug, input.value);
      submitBtn.disabled = false;
      submitBtn.textContent = "Buka Presentasi →";

      if (!unlock.ok) {
        errEl.textContent = unlock.data.error || "Password salah.";
        errEl.classList.remove("hidden");
        return;
      }

      renderReady(unlock.data.project);
    });
    return;
  }

  if (ok && data.status === "ready") {
    renderReady(data.project);
    return;
  }

  renderError("500 // ERROR", "Gagal memuat preview", data.error || "Terjadi kesalahan saat menghubungi server.");
}

init();
