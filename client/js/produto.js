import { api } from "./api.js";
import { fmtBRL, qs, escapeHtml } from "./ui.js";
import { waLink } from "./site-data.js";

const usp = new URLSearchParams(location.search);
const id = usp.get("id");

const titleEl = qs("#title");
const subEl = qs("#subtitle");
const priceEl = qs("#price");
const catEl = qs("#cat");
const descEl = qs("#desc");
const mainImg = qs("#mainImg");
const thumbs = qs("#thumbs");
const cta = qs("#cta");

const variationsWrap = qs("#variations");
const variationsList = qs("#variationsList");

function thumb(url) {
  const safe = escapeHtml(url);
  return `
    <button class="btn btn-outline" style="padding:0; width:84px; height:58px; overflow:hidden" data-url="${safe}">
      <img src="${safe}" alt="" style="width:100%; height:100%; object-fit:cover">
    </button>
  `;
}

function cheapestVariation(variations) {
  if (!Array.isArray(variations) || !variations.length) return null;
  let min = variations[0];
  for (const v of variations) {
    if (typeof v?.price === "number" && v.price < min.price) min = v;
  }
  return min;
}

function renderVariations(p) {
  const vars = Array.isArray(p.variations) ? p.variations : [];
  if (!vars.length) {
    variationsWrap.style.display = "none";
    return { selected: null };
  }

  variationsWrap.style.display = "block";
  variationsList.innerHTML = vars
    .map(
      (v, idx) =>
        `<button class="pill ${idx === 0 ? "active" : ""}" data-idx="${idx}">${escapeHtml(v.name)} • ${fmtBRL(v.price)}</button>`
    )
    .join("");

  let selected = vars[0];

  variationsList.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-idx]");
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    if (!Number.isFinite(idx) || !vars[idx]) return;
    selected = vars[idx];
    [...variationsList.querySelectorAll(".pill")].forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    // update price and CTA
    priceEl.textContent = fmtBRL(selected.price);
    cta.href = waLink(
      `Olá! Quero consultar o produto: ${p.title} — opção: ${selected.name} (${fmtBRL(selected.price)}).`
    );
  });

  return { selected };
}

async function run() {
  if (!id) {
    titleEl.textContent = "Produto não encontrado";
    return;
  }

  const p = await api.getProduct(id);

  document.title = `Criativa • ${p.title}`;
  titleEl.textContent = p.title;
  subEl.textContent = p.subtitle || "";
  catEl.textContent = p.category;
  descEl.textContent = p.description || "";

  const gallery = (p.gallery?.length ? p.gallery : [p.image_url]).filter(Boolean);
  mainImg.src = gallery[0] || "";
  mainImg.alt = p.title;

  thumbs.innerHTML = gallery.map(thumb).join("");
  thumbs.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-url]");
    if (!btn) return;
    mainImg.src = btn.dataset.url;
  });

  // price logic
  const vars = Array.isArray(p.variations) ? p.variations : [];
  if (vars.length) {
    const min = cheapestVariation(vars);
    priceEl.textContent = min ? fmtBRL(min.price) : fmtBRL(p.price_cents);
  } else {
    priceEl.textContent = fmtBRL(p.price_cents);
  }

  // variations UI + CTA
  const { selected } = renderVariations(p);
  if (selected) {
    cta.href = waLink(
      `Olá! Quero consultar o produto: ${p.title} — opção: ${selected.name} (${fmtBRL(selected.price)}).`
    );
  } else {
    cta.href = waLink(`Olá! Quero consultar o produto: ${p.title} (${fmtBRL(p.price_cents)}).`);
  }
}

run().catch((e) => {
  titleEl.textContent = "Erro ao carregar produto";
  subEl.textContent = e.message;
});
