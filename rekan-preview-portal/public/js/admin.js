import { AdminAPI } from "./api.js";
import { CONFIG } from "./config.js";
import { validateDriveUrl } from "./drive.js";
import { copyToClipboard, escapeHTML, formatDateID, isExpiredDate, showToast, slugify } from "./utils.js";

const state = {
  projects: [],
  editingSlug: null,
  deletingSlug: null,
  slugManuallyEdited: false,
  isSubmitting: false
};

const els = {
  authScreen: document.getElementById("auth-screen"),
  adminApp: document.getElementById("admin-app"),
  loginForm: document.getElementById("login-form"),
  loginPassword: document.getElementById("admin-password"),
  loginError: document.getElementById("login-error"),
  loginBtn: document.getElementById("login-btn"),
  logoutBtn: document.getElementById("logout-btn"),
  projectCount: document.getElementById("project-count"),

  form: document.getElementById("project-form"),
  formTitle: document.getElementById("form-title"),
  formError: document.getElementById("form-error"),
  submitBtn: document.getElementById("submit-btn"),
  cancelEditBtn: document.getElementById("cancel-edit-btn"),
  projectName: document.getElementById("projectName"),
  clientName: document.getElementById("clientName"),
  slug: document.getElementById("slug"),
  slugPreview: document.getElementById("slug-preview"),
  driveUrl: document.getElementById("driveUrl"),
  driveFeedback: document.getElementById("drive-feedback"),
  category: document.getElementById("category"),
  expirationDate: document.getElementById("expirationDate"),
  description: document.getElementById("description"),
  password: document.getElementById("password"),
  clearPasswordWrap: document.getElementById("clear-password-wrap"),
  clearPassword: document.getElementById("clearPassword"),
  allowDownload: document.getElementById("allowDownload"),

  searchInput: document.getElementById("search-input"),
  refreshBtn: document.getElementById("refresh-btn"),
  listLoader: document.getElementById("list-loader"),
  projectList: document.getElementById("project-list"),

  deleteModal: document.getElementById("delete-modal"),
  deleteModalText: document.getElementById("delete-modal-text"),
  cancelDeleteBtn: document.getElementById("cancel-delete-btn"),
  confirmDeleteBtn: document.getElementById("confirm-delete-btn")
};

function updateSlugPreview() {
  const clean = slugify(els.slug.value);
  els.slugPreview.textContent = `${CONFIG.PUBLIC_DISPLAY_ORIGIN}/${clean || "slug-proyek"}`;
}

function resetForm() {
  state.editingSlug = null;
  state.slugManuallyEdited = false;
  els.form.reset();
  els.formTitle.textContent = "01 / Buat Preview Baru";
  els.submitBtn.textContent = "Simpan & Generate URL";
  els.cancelEditBtn.classList.add("hidden");
  els.clearPasswordWrap.classList.add("hidden");
  els.password.placeholder = "Kosongkan jika publik";
  els.formError.classList.add("hidden");
  els.driveFeedback.className = "field-hint";
  els.driveFeedback.textContent = 'Pastikan file Drive diatur ke "Anyone with the link — Viewer".';
  updateSlugPreview();
}

function populateEditForm(project) {
  state.editingSlug = project.slug;
  state.slugManuallyEdited = true;

  els.formTitle.textContent = `Edit / ${project.slug}`;
  els.submitBtn.textContent = "Simpan Perubahan";
  els.cancelEditBtn.classList.remove("hidden");

  els.projectName.value = project.projectName;
  els.clientName.value = project.clientName;
  els.slug.value = project.slug;
  els.driveUrl.value = project.driveUrl;
  els.category.value = project.category || "";
  els.expirationDate.value = project.expirationDate || "";
  els.description.value = project.description || "";
  els.allowDownload.checked = Boolean(project.allowDownload);
  els.password.value = "";
  els.clearPassword.checked = false;

  if (project.hasPassword) {
    els.password.placeholder = "Biarkan kosong untuk mempertahankan password lama";
    els.clearPasswordWrap.classList.remove("hidden");
  } else {
    els.password.placeholder = "Kosongkan jika publik";
    els.clearPasswordWrap.classList.add("hidden");
  }

  validateDriveField();
  updateSlugPreview();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function validateDriveField() {
  const res = validateDriveUrl(els.driveUrl.value);
  if (!els.driveUrl.value.trim()) {
    els.driveFeedback.className = "field-hint";
    els.driveFeedback.textContent = 'Pastikan file Drive diatur ke "Anyone with the link — Viewer".';
    return false;
  }
  els.driveFeedback.className = res.valid ? "field-valid" : "field-error";
  els.driveFeedback.textContent = res.message;
  return res.valid;
}

function renderProjects() {
  const q = els.searchInput.value.trim().toLowerCase();
  const filtered = state.projects.filter((p) => {
    if (!q) return true;
    return [p.projectName, p.clientName, p.slug, p.category]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  els.projectCount.textContent = `${state.projects.length} PROJECT${state.projects.length === 1 ? "" : "S"}`;

  if (filtered.length === 0) {
    els.projectList.innerHTML = `
      <div class="empty-state">
        <span class="micro-label">${state.projects.length === 0 ? "BELUM ADA PROYEK" : "TIDAK ADA HASIL"}</span>
        <p>${state.projects.length === 0
          ? "Buat halaman preview klien pertama Anda melalui form di sebelah kiri."
          : "Tidak ada proyek yang cocok dengan kata kunci pencarian."}</p>
      </div>`;
    return;
  }

  els.projectList.innerHTML = filtered
    .map((p, idx) => {
      const expired = isExpiredDate(p.expirationDate);
      const previewUrl = `${CONFIG.PUBLIC_DISPLAY_ORIGIN}/${p.slug}`;
      const num = String(idx + 1).padStart(2, "0");
      return `
        <article class="project-row" data-slug="${escapeHTML(p.slug)}">
          <div class="row-index">${num}</div>
          <div>
            <div class="project-meta">
              <span class="badge ${expired ? "expired" : "active"}">
                <span class="status-dot ${expired ? "expired" : "active"}" style="margin-right:5px;"></span>
                ${expired ? "EXPIRED" : "ACTIVE"}
              </span>
              <span class="micro-label">${escapeHTML(p.clientName)}</span>
              ${p.category ? `<span class="badge">${escapeHTML(p.category)}</span>` : ""}
              ${p.hasPassword ? `<span class="badge">PROTECTED</span>` : ""}
              ${p.expirationDate ? `<span class="micro-label">EXP: ${escapeHTML(formatDateID(p.expirationDate))}</span>` : ""}
            </div>
            <div class="project-title">${escapeHTML(p.projectName)}</div>
            <div class="project-url">${escapeHTML(previewUrl)}</div>
          </div>
          <div class="project-actions">
            <button class="btn btn-sm" data-action="copy" data-slug="${escapeHTML(p.slug)}">Copy URL</button>
            <a class="btn btn-sm" href="/${encodeURIComponent(p.slug)}" target="_blank" rel="noopener noreferrer">Open</a>
            <button class="btn btn-sm" data-action="edit" data-slug="${escapeHTML(p.slug)}">Edit</button>
            <button class="btn btn-sm btn-danger" data-action="delete" data-slug="${escapeHTML(p.slug)}">Delete</button>
          </div>
        </article>`;
    })
    .join("");
}

async function loadProjects() {
  els.listLoader.classList.remove("hidden");
  const { ok, status, data } = await AdminAPI.listProjects();
  els.listLoader.classList.add("hidden");

  if (status === 401) {
    showAuthScreen();
    return;
  }
  if (!ok) {
    showToast(data.error || "Gagal memuat daftar proyek.", "error");
    return;
  }
  state.projects = data.projects || [];
  renderProjects();
}

function showAuthScreen() {
  els.authScreen.classList.remove("hidden");
  els.adminApp.classList.add("hidden");
}

function showAdminApp() {
  els.authScreen.classList.add("hidden");
  els.adminApp.classList.remove("hidden");
  updateSlugPreview();
  loadProjects();
}

els.loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  els.loginError.classList.add("hidden");
  els.loginBtn.disabled = true;
  els.loginBtn.textContent = "Memverifikasi...";

  const { ok, data } = await AdminAPI.login(els.loginPassword.value);
  els.loginBtn.disabled = false;
  els.loginBtn.textContent = "Masuk ke Portal";

  if (!ok) {
    els.loginError.textContent = data.error || "Login gagal.";
    els.loginError.classList.remove("hidden");
    return;
  }

  els.loginPassword.value = "";
  showAdminApp();
});

els.logoutBtn.addEventListener("click", async () => {
  await AdminAPI.logout();
  resetForm();
  showAuthScreen();
  showToast("Sesi berakhir.");
});

els.projectName.addEventListener("input", () => {
  if (!state.slugManuallyEdited) {
    els.slug.value = slugify(els.projectName.value);
    updateSlugPreview();
  }
});

els.slug.addEventListener("input", () => {
  state.slugManuallyEdited = true;
  updateSlugPreview();
});

els.driveUrl.addEventListener("input", validateDriveField);
els.cancelEditBtn.addEventListener("click", resetForm);
els.refreshBtn.addEventListener("click", loadProjects);
els.searchInput.addEventListener("input", renderProjects);

els.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (state.isSubmitting) return;
  els.formError.classList.add("hidden");

  const slug = slugify(els.slug.value);
  const driveCheck = validateDriveUrl(els.driveUrl.value);

  if (!els.projectName.value.trim() || !els.clientName.value.trim()) {
    els.formError.textContent = "Project Name dan Client Name wajib diisi.";
    els.formError.classList.remove("hidden");
    return;
  }
  if (!slug || CONFIG.RESERVED_SLUGS.includes(slug)) {
    els.formError.textContent = "Slug tidak valid atau menggunakan kata yang dipesan sistem.";
    els.formError.classList.remove("hidden");
    return;
  }
  if (!driveCheck.valid) {
    els.formError.textContent = driveCheck.message;
    els.formError.classList.remove("hidden");
    return;
  }

  const payload = {
    projectName: els.projectName.value.trim(),
    clientName: els.clientName.value.trim(),
    slug,
    driveUrl: els.driveUrl.value.trim(),
    category: els.category.value.trim(),
    expirationDate: els.expirationDate.value,
    description: els.description.value.trim(),
    password: els.password.value.trim(),
    clearPassword: els.clearPassword.checked,
    allowDownload: els.allowDownload.checked
  };

  state.isSubmitting = true;
  els.submitBtn.disabled = true;
  els.submitBtn.textContent = "Menyimpan...";

  const previousSlug = state.editingSlug;
  let res;
  try {
    res = previousSlug
      ? await AdminAPI.updateProject(previousSlug, payload)
      : await AdminAPI.createProject(payload);
  } catch (error) {
    els.formError.textContent = "Koneksi bermasalah. Periksa jaringan lalu coba lagi.";
    els.formError.classList.remove("hidden");
    return;
  } finally {
    state.isSubmitting = false;
    els.submitBtn.disabled = false;
    els.submitBtn.textContent = state.editingSlug ? "Simpan Perubahan" : "Simpan & Generate URL";
  }

  if (!res.ok) {
    els.formError.textContent = res.data.error || "Gagal menyimpan proyek.";
    els.formError.classList.remove("hidden");
    return;
  }

  // Merge server-confirmed project immediately into state, then reconcile with strong-consistency list
  const savedProject = res.data.project;
  if (savedProject) {
    state.projects = [
      savedProject,
      ...state.projects.filter((p) => p.slug !== savedProject.slug && p.slug !== previousSlug)
    ];
    renderProjects();
  }

  showToast(previousSlug ? "Proyek diperbarui." : `Preview /${savedProject.slug} berhasil dibuat.`);
  resetForm();
  await loadProjects();
});

els.projectList.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const { action, slug } = btn.dataset;
  const project = state.projects.find((p) => p.slug === slug);
  if (!project) return;

  if (action === "copy") {
    const url = `${CONFIG.PUBLIC_DISPLAY_ORIGIN}/${project.slug}`;
    await copyToClipboard(url);
    const original = btn.textContent;
    btn.textContent = "Copied ✓";
    setTimeout(() => (btn.textContent = original), 1600);
    showToast(`URL disalin: ${url}`);
  } else if (action === "edit") {
    populateEditForm(project);
  } else if (action === "delete") {
    state.deletingSlug = slug;
    els.deleteModalText.textContent = `Hapus halaman preview "${project.projectName}" (/${project.slug})? File asli di Google Drive tidak akan terhapus.`;
    els.deleteModal.classList.remove("hidden");
  }
});

els.cancelDeleteBtn.addEventListener("click", () => {
  state.deletingSlug = null;
  els.deleteModal.classList.add("hidden");
});

els.confirmDeleteBtn.addEventListener("click", async () => {
  if (!state.deletingSlug) return;
  els.confirmDeleteBtn.disabled = true;
  const { ok, data } = await AdminAPI.deleteProject(state.deletingSlug);
  els.confirmDeleteBtn.disabled = false;
  els.deleteModal.classList.add("hidden");

  if (!ok) {
    showToast(data.error || "Gagal menghapus proyek.", "error");
    return;
  }
  if (state.editingSlug === state.deletingSlug) resetForm();
  showToast(`Proyek /${state.deletingSlug} dihapus.`);
  state.deletingSlug = null;
  await loadProjects();
});

(async function init() {
  const { ok, data } = await AdminAPI.checkSession();
  if (ok && data.authenticated) {
    showAdminApp();
  } else {
    showAuthScreen();
  }
})();
