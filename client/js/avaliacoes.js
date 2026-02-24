import { api } from "./api.js";
import { escapeHtml, qs, setLoading } from "./ui.js";

const box = qs("#reviews");
const openBtn = qs("#openReview");
const dlg = qs("#dlg");

const rName = qs("#rName");
const rRating = qs("#rRating");
const rText = qs("#rText");
const rSend = qs("#rSend");
const rMsg = qs("#rMsg");

function stars(n){
  return "★".repeat(n) + "☆".repeat(5-n);
}

function card(r){
  return `
    <div class="card" style="padding:16px">
      <div style="display:flex; justify-content:space-between; gap:12px; align-items:center">
        <b>${escapeHtml(r.name)}</b>
        <span class="tag">${stars(Number(r.rating||0))}</span>
      </div>
      <p style="margin:10px 0 0; color:rgba(15,23,42,.72); font-weight:650; line-height:1.65">
        ${escapeHtml(r.text)}
      </p>
      <div class="mini" style="margin-top:10px">${new Date(r.created_at).toLocaleDateString("pt-BR")}</div>
    </div>
  `;
}

async function load(){
  box.innerHTML = `<div class="mini">Carregando avaliações...</div>`;
  const items = await api.listReviews();
  box.innerHTML = items.map(card).join("") || `<div class="mini">Ainda não há avaliações.</div>`;
}

openBtn?.addEventListener("click", ()=> dlg.showModal());

rSend?.addEventListener("click", async ()=>{
  rMsg.textContent = "";
  setLoading(rSend, true, "Enviando...");
  try{
    await api.sendReview({
      name: rName.value.trim(),
      rating: Number(rRating.value),
      text: rText.value.trim()
    });
    rMsg.textContent = "Enviado! Sua avaliação ficará pendente até aprovação.";
    rName.value=""; rText.value=""; rRating.value=5;
  }catch(e){
    rMsg.textContent = `Erro: ${e.message}`;
  }finally{
    setLoading(rSend, false);
  }
});

load().catch(e => box.innerHTML = `<div class="mini">Erro: ${escapeHtml(e.message)}</div>`);
