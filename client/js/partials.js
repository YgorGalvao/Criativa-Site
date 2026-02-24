import { SITE } from "./site-data.js";

export function injectHeader(active) {
  const el = document.getElementById("site-header");
  if (!el) return;

  el.innerHTML = `
    <header>
      <div class="container">
        <div class="navbar">
          <a class="brand" href="index.html">
            <div class="logo">C</div>
            <div>
              <div class="name">${SITE.name}</div>
              <div class="sub">${SITE.tagline}</div>
            </div>
          </a>
          
          <nav class="nav" aria-label="menu">
            ${link("index.html", "Home", active)}
            ${link("servicos.html", "Serviços", active)}
            ${link("produtos.html", "Produtos", active)}
            ${link("retirada-entrega.html", "Retirada & Entrega", active)}
            ${link("avaliacoes.html", "Avaliações", active)}
            ${link("sobre.html", "Sobre", active)}
            ${link("contato.html", "Contato", active)}
          </nav>

          <button id="themeToggle" class="btn btn-outline" style="border-radius:14px">
            🌙
          </button>

          <a class="phone-pill" href="tel:${SITE.phoneDisplay.replace(/\D/g,'')}">
            ${phoneIcon()} ${SITE.phoneDisplay}
          </a>
        </div>
      </div>
    </header>
  `;
}

export function injectFooter() {
  const el = document.getElementById("site-footer");
  if (!el) return;

  el.innerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="brand" style="margin-bottom:10px">
              <div class="logo">C</div>
              <div>
                <div class="name">${SITE.name}</div>
                <div class="sub" style="color:rgba(255,255,255,.7)">${SITE.tagline}</div>
              </div>
            </div>
            <p>Papelaria com atendimento acolhedor.<br/>Compras na loja, retirada na porta e entrega.</p>
            ${SITE.lgbtq ? `<p class="muted">❤️ LGBT+ Friendly</p>` : ""}
          </div>

          <div>
            <h4>Links Rápidos</h4>
            <div style="display:grid;gap:8px">
              <a href="index.html">Home</a>
              <a href="servicos.html">Serviços</a>
              <a href="produtos.html">Produtos</a>
              <a href="retirada-entrega.html">Retirada & Entrega</a>
              <a href="avaliacoes.html">Avaliações</a>
              <a href="sobre.html">Sobre</a>
              <a href="contato.html">Contato</a>
            </div>
          </div>

          <div>
            <h4>Contato</h4>
            <p>📍 ${SITE.address}</p>
            <p>📞 ${SITE.phoneDisplay}</p>
            <p>✉️ ${SITE.email}</p>
          </div>

          <div>
            <h4>Horário</h4>
            <p>🕒 ${SITE.openText}</p>
            <a class="btn btn-primary" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noreferrer">
              Falar no WhatsApp
            </a>
          </div>
        </div>

        <div class="bottom">
          <div>© ${new Date().getFullYear()} ${SITE.name}. Todos os direitos reservados.</div>
          <div>Ambiente acolhedor e respeitoso para todos.</div>
        </div>
      </div>
    </footer>
  `;
}

function link(href, label, active) {
  const isActive = active === href;
  return `<a href="${href}" class="${isActive ? "active" : ""}">${label}</a>`;
}

function phoneIcon() {
  return `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 4h2l2 5-2 1c1.1 2.2 2.9 4 5.1 5.1l1-2 5 2v2c0 1.1-.9 2-2 2-8.3 0-15-6.7-15-15 0-1.1.9-2 2-2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}
