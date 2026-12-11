/** Dados institucionais da Adrielly Semijoias (extraídos do Instagram @adrielly_semijoias). */
export const SITE = {
  name: "Adrielly Semijoias",
  short: "Adrielly",
  tagline: "Semijoias Premium · Prata 925",
  slogan: "Joias hipoalergênicas com garantia, escolhidas a dedo para contar a sua história",
  signature: "Acessórios · by Fio de Amor",
  whatsapp: "5538997407507",
  phoneLabel: "(38) 99740-7507",
  instagram: "https://www.instagram.com/adrielly_semijoias/",
  handle: "@adrielly_semijoias",
  followers: 7194,
  years: 5,
} as const;

export const NAV = [
  { href: "#inicio", label: "Início" },
  { href: "#colecoes", label: "Coleções" },
  { href: "#catalogo", label: "Catálogo" },
  { href: "#piercing", label: "Body piercing" },
  { href: "#duvidas", label: "Dúvidas" },
  { href: "#contato", label: "Contato" },
] as const;

/** Link do WhatsApp com mensagem pronta. */
export function waLink(text?: string) {
  const base = `https://wa.me/${SITE.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const HELLO = "Olá, Adrielly! Vim pelo site ✨";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const formatBRL = (value: number) => brl.format(value);
