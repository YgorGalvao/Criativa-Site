import { API_BASE } from "./config.js";

const $ = (s) => document.querySelector(s);

const state = {
  token: localStorage.getItem("token") || "",
  editingId: null,
};

function authHeaders() {
  return state.token ? { Authorization: `Bearer ${state.token}` } : {};
}

async function api(url, opts = {}) {
  const r = await fetch(url, opts);
  let data = null;
  const ct = r.headers.get("content-type") || "";
  if (ct.includes("application/json")) data = await r.json();
  else data = await r.text();
  if (!r.ok) {
    const msg = typeof data === "string" ? data : JSON.stringify(data);
    throw new Error(msg || `HTTP ${r.status}`);
  }
  return data;
}

function setStatus(msg, isErr = false) {
  const el = $("#status");
  if (!el) return;
  el.textContent = msg;
  el.style.color = isErr ? "#dc2626" : "";
}

function bindPreview() {
  const file = $("#pImageFile");
  const url = $("#pImageUrl");
  const img = $("#pImagePreview");

  const setSrc = (src) => {
    if (!img) return;
    img.src = src || "";
    img.style.display = src ? "block" : "none";
  };

  if (file) {
    file.addEventListener("change", () => {
      const f = file.files?.[0];
      if (!f) return;
      const blobUrl = URL.createObjectURL(f);
      setSrc(blobUrl);
    });
  }

  if (url) {
    url.addEventListener("input", () => {
      const v = url.value.trim();
      if (v.startsWith("http")) setSrc(v);
    });
  }
}

async function login(user, pass) {
  const data = await api(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user, pass }),
  });
  state.token = data.token;
  localStorage.setItem("token", state.token);
}

async function listProductsAdmin() {
  return api(`${API_BASE}/products/admin/all`, { headers: authHeaders() });
}

function moneyToCents(v) {
  const n = Number(String(v).replace(",", "."));
  if (Number.isNaN(n)) return NaN;
  return Math.round(n * 100);
}

function centsToMoney(cents) {
  const n = Number(cents || 0) / 100;
  return n.toFixed(2);
}

function parseVariationsJson() {
  const raw = $("#pVariations")?.value?.trim() || "";
  if (!raw) return [];
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("JSON de variações inválido.");
  }
  if (!Array.isArray(parsed)) throw new Error("Variações devem ser um array JSON.");
  // sanitize
  return parsed
    .map((v) => ({
      name: String(v?.name ?? "").trim(),
      price: Number(v?.price ?? NaN),
    }))
    .filter((v) => v.name && Number.isFinite(v.price));
}

async function uploadFileIfAny() {
  const fileInput = $("#pImageFile");
  const f = fileInput?.files?.[0];
  if (!f) return null;

  const fd = new FormData();
  fd.append("image", f);

  const data = await api(`${API_BASE}/upload/file`, {
    method: "POST",
    headers: { ...authHeaders() },
    body: fd,
  });

  return data.url;
}

async function downloadUrlIfAny() {
  const urlInput = $("#pImageUrl");
  const u = urlInput?.value?.trim();
  if (!u) return null;

  const data = await api(`${API_BASE}/upload/from-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ url: u }),
  });

  return data.url;
}

async function resolveImageUrl() {
  // prioridade: arquivo > url externa (baixar e salvar) > vazio
  const uploaded = await uploadFileIfAny();
  if (uploaded) return uploaded;

  const downloaded = await downloadUrlIfAny();
  if (downloaded) return downloaded;

  return "";
}

function getPayload() {
  const title = $("#pTitle").value.trim();
  const subtitle = $("#pSubtitle").value.trim();
  const category = $("#pCategory").value.trim();
  const price_cents = moneyToCents($("#pPrice").value);
  const variations = parseVariationsJson();
  const description = $("#pDesc").value.trim();
  const is_active = $("#pActive").checked;

  const galleryRaw = ($("#pGallery")?.value || "").trim();
  const gallery = galleryRaw
    ? galleryRaw.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  if (!title || !category || Number.isNaN(price_cents)) {
    throw new Error("Preencha Título, Categoria e Preço (ex: 89.90). Para preço 0, use 0.00.");
  }

  return { title, subtitle, category, price_cents, variations, description, is_active, gallery };
}

function fillForm(p) {
  state.editingId = p?.id ?? null;
  $("#pTitle").value = p?.title ?? "";
  $("#pSubtitle").value = p?.subtitle ?? "";
  $("#pCategory").value = p?.category ?? "";
  $("#pPrice").value = centsToMoney(p?.price_cents ?? 0);

  // variations
  const variations = Array.isArray(p?.variations) ? p.variations : [];
  const vEl = $("#pVariations");
  if (vEl) vEl.value = variations.length ? JSON.stringify(variations) : "";

  $("#pDesc").value = p?.description ?? "";
  $("#pActive").checked = p?.is_active ?? true;

  if ($("#pGallery")) $("#pGallery").value = (p?.gallery || []).join(", ");

  const imgUrl = p?.image_url || "";
  if ($("#pImageUrl")) $("#pImageUrl").value = imgUrl;

  const img = $("#pImagePreview");
  if (img) {
    img.src = imgUrl;
    img.style.display = imgUrl ? "block" : "none";
  }

  const file = $("#pImageFile");
  if (file) file.value = "";
}

function clearForm() {
  fillForm({
    id: null,
    title: "",
    subtitle: "",
    category: "",
    price_cents: 0,
    variations: [],
    description: "",
    is_active: true,
    gallery: [],
    image_url: "",
  });
  state.editingId = null;
}

function renderTable(items) {
  const tbody = $("#tbody");
  tbody.innerHTML = "";

  for (const p of items) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.id}</td>
      <td><b>${escapeHtml(p.title)}</b><div class="mini">${escapeHtml(p.category || "")}</div></td>
      <td>R$ ${(p.price_cents / 100).toFixed(2)}</td>
      <td>${p.is_active ? `<span class="tag">Ativo</span>` : `<span class="tag">Inativo</span>`}</td>
      <td style="display:flex; gap:8px; justify-content:flex-end">
        <button class="btn btn-outline" data-edit="${p.id}">Editar</button>
        <button class="btn btn-gradient" data-del="${p.id}">Excluir</button>
      </td>
    `;
    tbody.appendChild(tr);
  }

  tbody.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-edit"));
      const p = items.find((x) => x.id === id);
      fillForm(p);
      setStatus(`Editando #${id}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  tbody.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = Number(btn.getAttribute("data-del"));
      if (!confirm(`Excluir produto #${id}?`)) return;
      await api(`${API_BASE}/products/${id}`, { method: "DELETE", headers: authHeaders() });
      setStatus(`Excluído #${id}`);
      await refresh();
    });
  });
}

function escapeHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function saveProduct() {
  const payload = getPayload();
  setStatus("Processando imagem...");

  const image_url = await resolveImageUrl();
  if (image_url) payload.image_url = image_url;

  setStatus("Salvando...");

  if (state.editingId) {
    await api(`${API_BASE}/products/${state.editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(payload),
    });
    setStatus(`Atualizado #${state.editingId}`);
  } else {
    const created = await api(`${API_BASE}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(payload),
    });
    setStatus(`Criado #${created.id}`);
  }

  clearForm();
  await refresh();
}

async function refresh() {
  const items = await listProductsAdmin();
  renderTable(items);
}

async function boot() {
  bindPreview();

  const loginForm = $("#loginForm");
  const adminPanel = $("#adminPanel");

  const showLogged = (yes) => {
    if (loginForm) loginForm.style.display = yes ? "none" : "block";
    if (adminPanel) adminPanel.style.display = yes ? "block" : "none";
  };

  if (state.token) {
    try {
      showLogged(true);
      await refresh();
    } catch {
      state.token = "";
      localStorage.removeItem("token");
      showLogged(false);
    }
  } else {
    showLogged(false);
  }

  $("#btnLogin")?.addEventListener("click", async (e) => {
    e.preventDefault();
    try {
      setStatus("");
      await login($("#user").value.trim(), $("#pass").value);
      showLogged(true);
      setStatus("Logado.");
      await refresh();
    } catch (err) {
      setStatus(`Erro login: ${err.message}`, true);
    }
  });

  $("#btnLogout")?.addEventListener("click", () => {
    state.token = "";
    localStorage.removeItem("token");
    location.reload();
  });

  $("#btnSave")?.addEventListener("click", async (e) => {
    e.preventDefault();
    try {
      await saveProduct();
    } catch (err) {
      setStatus(`Erro: ${err.message}`, true);
    }
  });

  $("#btnClear")?.addEventListener("click", (e) => {
    e.preventDefault();
    clearForm();
    setStatus("Form limpo.");
  });
}

document.addEventListener("DOMContentLoaded", boot);
