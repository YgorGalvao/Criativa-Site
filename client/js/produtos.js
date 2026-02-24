import { api } from "./api.js";
import { fmtBRL, escapeHtml, qs, qsa } from "./ui.js";
import { waLink } from "./site-data.js";

const input = qs("#q");
const pills = qsa(".pill");

const categoryGrids = {
  Fotografia: qs("#grid-Fotografia"),
  Presentes: qs("#grid-Presentes"),
  Papelaria: qs("#grid-Papelaria"),
  Eletronicos: qs("#grid-Eletronicos"),
};

const categorySections = {
  Fotografia: qs("#sec-Fotografia"),
  Presentes: qs("#sec-Presentes"),
  Papelaria: qs("#sec-Papelaria"),
  Eletronicos: qs("#sec-Eletronicos"),
};

let state = { q: "", category: "Todos" };

function cheapestPrice(p) {
  if (Array.isArray(p?.variations) && p.variations.length) {
    let min = p.variations[0]?.price ?? p.price_cents;
    for (const v of p.variations) {
      if (typeof v?.price === "number" && v.price < min) min = v.price;
    }
    return { cents: min, label: `A partir de ${fmtBRL(min)}` };
  }
  return { cents: p.price_cents, label: fmtBRL(p.price_cents) };
}

function card(p) {
  const priceInfo = cheapestPrice(p);
  const consult = waLink(`Olá! Quero consultar: ${p.title} (${priceInfo.label}). Pode me ajudar?`);
  const href = `produto.html?id=${p.id}`;

  const subtitle = escapeHtml(p.subtitle || "");

  return `
    <article class="card product-card">
      <a href="${href}" class="product-media" aria-label="abrir produto">
        <img alt="${escapeHtml(p.title)}" src="${escapeHtml(p.image_url || "")}">
        <span class="chip">${escapeHtml(p.category)}</span>
      </a>
      <div class="product-body">
        <h3 class="product-title">${escapeHtml(p.title)}</h3>
        <div class="product-sub">${subtitle}</div>
        <div class="product-row">
          <div>
            <div class="mini">${Array.isArray(p?.variations) && p.variations.length ? "Possui opções" : ""}</div>
            <div class="price">${priceInfo.label}</div>
          </div>
          <a class="btn btn-primary" href="${consult}" target="_blank" rel="noreferrer">Consultar</a>
        </div>
      </div>
    </article>
  `;
}

function clearAll() {
  Object.values(categoryGrids).forEach((g) => {
    if (g) g.innerHTML = "";
  });
}

function showOnlyCategory(cat) {
  Object.entries(categorySections).forEach(([k, sec]) => {
    if (!sec) return;
    sec.style.display = cat === "Todos" || cat === k ? "block" : "none";
  });

  if (cat !== "Todos") {
    const sec = categorySections[cat];
    sec?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function renderGrouped(items) {
  const byCat = { Fotografia: [], Presentes: [], Papelaria: [], Eletronicos: [] };

  for (const p of items) {
    if (byCat[p.category]) byCat[p.category].push(p);
  }

  for (const [cat, list] of Object.entries(byCat)) {
    const grid = categoryGrids[cat];
    const sec = categorySections[cat];

    if (!grid || !sec) continue;

    if (!list.length) {
      grid.innerHTML = `<div class="mini">Nenhum produto nesta categoria.</div>`;
    } else {
      grid.innerHTML = list.map(card).join("");
    }
  }
}

async function load() {
  clearAll();
  // busca geral (sem filtrar por categoria no backend) e agrupa no front
  const items = await api.listProducts({ q: state.q, category: "Todos" });

  // filtro de categoria via UI
  const filtered = state.category === "Todos"
    ? items
    : items.filter((p) => p.category === state.category);

  // quando filtrado, ainda renderiza blocos, mas só a seção selecionada fica visível
  renderGrouped(filtered);
  showOnlyCategory(state.category);
}

function showErr(e) {
  clearAll();
  const msg = `<div class="mini">Erro: ${escapeHtml(e.message)}</div>`;
  Object.values(categoryGrids).forEach((g) => {
    if (g) g.innerHTML = msg;
  });
}

input.addEventListener("input", () => {
  state.q = input.value.trim();
  load().catch(showErr);
});

pills.forEach((btn) => {
  btn.addEventListener("click", () => {
    pills.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.category = btn.dataset.cat;
    load().catch(showErr);
  });
});

load().catch(showErr);
