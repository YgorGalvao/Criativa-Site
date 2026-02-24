export function fmtBRL(cents){
  const v = (Number(cents||0)/100);
  return v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
}

export function qs(sel, root=document){ return root.querySelector(sel); }
export function qsa(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }

export function setLoading(el, isLoading, text="Carregando..."){
  if(!el) return;
  el.dataset.prev = el.innerHTML;
  el.innerHTML = isLoading ? text : (el.dataset.prev || el.innerHTML);
  el.disabled = !!isLoading;
}

export function escapeHtml(s=""){
  return String(s)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}
