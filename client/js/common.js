import { injectHeader, injectFooter } from "./partials.js";
import { initTheme } from "./theme.js";

export function boot(activeHref){
  injectHeader(activeHref);

  // AQUI é o Passo B
  initTheme();

  injectFooter();
}