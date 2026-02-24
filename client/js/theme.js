// client/js/theme.js
const root = document.documentElement;
const mql = window.matchMedia("(prefers-color-scheme: dark)");

function getSystemTheme() {
  return mql.matches ? "dark" : "light";
}

function applyTheme(theme) {
  const btn = document.getElementById("themeToggle");

  if (theme === "dark") {
    root.classList.add("dark");
    if (btn) btn.textContent = "☀️";
  } else {
    root.classList.remove("dark");
    if (btn) btn.textContent = "🌙";
  }
}

/**
 * Regras:
 * - Se existir localStorage.theme = "dark" | "light" => usuário forçou, não segue o sistema.
 * - Se NÃO existir localStorage.theme => segue o sistema e reage a mudanças.
 */
export function initTheme() {
  const saved = localStorage.getItem("theme"); // "dark" | "light" | null
  const initial = saved || getSystemTheme();

  applyTheme(initial);

  // Clique: alterna e salva preferência do usuário
  const btn = document.getElementById("themeToggle");
  if (btn) {
    btn.onclick = () => {
      const isDark = root.classList.contains("dark");
      const next = isDark ? "light" : "dark";
      localStorage.setItem("theme", next);
      applyTheme(next);
    };
  }

  // Mudança do sistema: só aplica se usuário NÃO tiver escolhido manualmente
  mql.onchange = (e) => {
    const forced = localStorage.getItem("theme");
    if (forced) return; // usuário forçou tema manualmente

    applyTheme(e.matches ? "dark" : "light");
  };
}