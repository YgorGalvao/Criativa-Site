export const SITE = {
  name: "Criativa",
  tagline: "Papelaria & Presentes",
  whatsapp: "5511954067306",
  phoneDisplay: "(11) 95406-7306",
  address: "R. Virgínia Ferni, 1920 – Conj. Res. José Bonifácio, São Paulo – SP, 08253-001",
  email: "contato@criativapapelaria.com.br",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=R.%20Virg%C3%ADnia%20Ferni,%201920%20-%20S%C3%A3o%20Paulo%20-%20SP",
  openText: "Fechado no momento (abre segunda às 09:00)",
  lgbtq: true
};

export function waLink(message) {
  const text = encodeURIComponent(message);
  return `https://wa.me/${SITE.whatsapp}?text=${text}`;
}
