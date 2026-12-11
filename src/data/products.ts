/**
 * Catálogo da loja. Peças reais do Instagram @adrielly_semijoias (pasta
 * /images/pieces) + fotos editoriais do nicho (Unsplash, /images/photos e
 * /images/hero). Preços ILUSTRATIVOS — troque pelos valores reais.
 */

export type CategoryId = "aneis" | "colares" | "brincos" | "pulseiras" | "piercings" | "personalizadas";

export interface Category {
  id: CategoryId;
  label: string;
  short: string;
  blurb: string;
  cover: string;
}

export const CATEGORIES: Category[] = [
  { id: "aneis", label: "Anéis", short: "Anéis", blurb: "Solitários, meia-aliança e pedras que acendem a mão.", cover: "/images/photos/anel-prata.webp" },
  { id: "colares", label: "Colares", short: "Colares", blurb: "Malhas finas e pingentes para usar em camadas.", cover: "/images/photos/busto-colar.webp" },
  { id: "brincos", label: "Brincos", short: "Brincos", blurb: "Do ponto de luz ao statement de festa.", cover: "/images/photos/brinco-gota.webp" },
  { id: "pulseiras", label: "Pulseiras", short: "Pulseiras", blurb: "Braceletes, riviera e conjuntos delicados.", cover: "/images/photos/pulseira-revista.webp" },
  { id: "piercings", label: "Piercings", short: "Piercings", blurb: "Joias de titânio e prata para cada perfuração.", cover: "/images/photos/piercing-orelha.webp" },
  { id: "personalizadas", label: "Personalizadas", short: "Sob medida", blurb: "Iniciais, gravações e alianças com a sua frase.", cover: "/images/pieces/aliancas-gravadas.webp" },
];

export interface Variant {
  id: string;
  label: string;
  /** cor da bolinha; sem swatch a opção vira um chip de texto (ex.: aro). */
  swatch?: string;
  image: string;
}

export interface Spec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  metal: "Prata 925" | "Banho de ouro 18k" | "Titânio";
  tagline: string;
  price: number;
  oldPrice?: number;
  badge?: string;
  /** Destaque curto mostrado no card. */
  quick: string;
  specs: Spec[];
  variants: Variant[];
  /** rótulo do seletor de variações */
  optionLabel?: string;
  featured?: number;
}

const P = "/images/pieces";
const PH = "/images/photos";
const H = "/images/hero";

/** aros mais pedidos — o mesmo modelo, a foto não muda */
const aros = (image: string) => ["12", "14", "16", "18", "20"].map((a) => ({ id: `aro-${a}`, label: a, image }));

export const PRODUCTS: Product[] = [
  {
    id: "anel-flor-cravejado",
    name: "Anel Flor Cravejado",
    category: "aneis",
    metal: "Prata 925",
    tagline: "Duas flores de zircônias que se cruzam no dedo: a peça mais pedida da casa.",
    price: 289,
    oldPrice: 339,
    badge: "Mais desejado",
    quick: "Prata 925 · zircônias",
    featured: 1,
    optionLabel: "Aro",
    specs: [
      { label: "Metal", value: "Prata 925 legítima" },
      { label: "Pedras", value: "Zircônias cravejadas" },
      { label: "Acabamento", value: "Ródio, brilho espelhado" },
      { label: "Garantia", value: "Contra defeitos de fabricação" },
    ],
    variants: aros(`${H}/anel-flor.webp`),
  },
  {
    id: "anel-solitario-halo",
    name: "Anel Solitário Halo",
    category: "aneis",
    metal: "Prata 925",
    tagline: "A pedra central abraçada por um halo de pontos de luz.",
    price: 249,
    quick: "Prata 925 · halo",
    featured: 2,
    optionLabel: "Aro",
    specs: [
      { label: "Metal", value: "Prata 925 legítima" },
      { label: "Pedra", value: "Zircônia lapidação almofada" },
      { label: "Aro", value: "Duplo, cravejado" },
      { label: "Ideal para", value: "Pedido, noivado, presente" },
    ],
    variants: aros(`${H}/anel-solitario.webp`),
  },
  {
    id: "anel-baguete",
    name: "Anel Baguete Dourado",
    category: "aneis",
    metal: "Banho de ouro 18k",
    tagline: "Zircônia retangular com trios de brilhantes nas laterais.",
    price: 159,
    badge: "Novo",
    quick: "Ouro 18k · baguete",
    featured: 4,
    optionLabel: "Aro",
    specs: [
      { label: "Banho", value: "Ouro 18k reforçado" },
      { label: "Pedra", value: "Zircônia baguete" },
      { label: "Detalhes", value: "Microzircônias laterais" },
      { label: "Hipoalergênico", value: "Sim" },
    ],
    variants: aros(`${P}/anel-retangular.webp`),
  },
  {
    id: "anel-meia-alianca",
    name: "Anel Meia Aliança",
    category: "aneis",
    metal: "Prata 925",
    tagline: "Fileira de zircônias para o “sim” ou para usar todo dia.",
    price: 179,
    quick: "Prata 925 · cravejado",
    featured: 6,
    optionLabel: "Aro",
    specs: [
      { label: "Metal", value: "Prata 925 legítima" },
      { label: "Pedras", value: "Zircônias em trilho" },
      { label: "Embalagem", value: "Caixa Adrielly para presente" },
      { label: "Garantia", value: "Contra defeitos de fabricação" },
    ],
    variants: aros(`${P}/pedido-adrielly.webp`),
  },
  {
    id: "colar-trevo",
    name: "Colar Trevo Madrepérola",
    category: "colares",
    metal: "Prata 925",
    tagline: "Um trevo de madrepérola e outro cravejado na corrente veneziana.",
    price: 219,
    badge: "Favorito",
    quick: "Prata 925 · 45 cm",
    featured: 3,
    specs: [
      { label: "Metal", value: "Prata 925 legítima" },
      { label: "Pingentes", value: "Madrepérola + zircônias" },
      { label: "Corrente", value: "Veneziana, 45 cm" },
      { label: "Fecho", value: "Lagosta" },
    ],
    variants: [{ id: "unico", label: "Único", image: `${P}/colar-trevo.webp` }],
  },
  {
    id: "colar-fita",
    name: "Colar Malha Fita",
    category: "colares",
    metal: "Banho de ouro 18k",
    tagline: "A malha lisa que reflete a luz como seda líquida.",
    price: 189,
    quick: "Ouro 18k · 42 cm",
    featured: 8,
    specs: [
      { label: "Banho", value: "Ouro 18k reforçado" },
      { label: "Malha", value: "Fita / herringbone" },
      { label: "Comprimento", value: "42 cm + extensor" },
      { label: "Hipoalergênico", value: "Sim" },
    ],
    variants: [{ id: "unico", label: "Único", image: `${PH}/colar-blazer.webp` }],
  },
  {
    id: "braceletes-trio",
    name: "Trio de Braceletes",
    category: "pulseiras",
    metal: "Banho de ouro 18k",
    tagline: "Três aros polidos que tilintam juntos — o clássico do verão.",
    price: 199,
    quick: "Ouro 18k · trio",
    featured: 5,
    specs: [
      { label: "Banho", value: "Ouro 18k reforçado" },
      { label: "Peças", value: "3 braceletes" },
      { label: "Acabamento", value: "Polido" },
      { label: "Hipoalergênico", value: "Sim" },
    ],
    variants: [{ id: "unico", label: "Único", image: `${P}/braceletes-dourados.webp` }],
  },
  {
    id: "conjunto-borboletas",
    name: "Conjunto Borboletas",
    category: "pulseiras",
    metal: "Banho de ouro 18k",
    tagline: "Pulseira e argolinhas com borboletas esmaltadas. Encanta as pequenas.",
    price: 169,
    quick: "Pulseira + brinco",
    featured: 9,
    specs: [
      { label: "Banho", value: "Ouro 18k" },
      { label: "Detalhes", value: "Borboletas esmaltadas" },
      { label: "Inclui", value: "Pulseira + par de brincos" },
      { label: "Hipoalergênico", value: "Sim, ideal para crianças" },
    ],
    variants: [{ id: "unico", label: "Único", image: `${P}/conjunto-borboletas.webp` }],
  },
  {
    id: "brinco-ponto-luz",
    name: "Brinco Ponto de Luz Halo",
    category: "brincos",
    metal: "Prata 925",
    tagline: "Brilho de festa que vai do jantar ao casamento.",
    price: 129,
    quick: "Prata 925 · halo",
    featured: 7,
    specs: [
      { label: "Metal", value: "Prata 925 legítima" },
      { label: "Pedras", value: "Zircônias cravejadas" },
      { label: "Fecho", value: "Tarraxa" },
      { label: "Hipoalergênico", value: "Sim" },
    ],
    variants: [{ id: "unico", label: "Único", image: `${PH}/brincos-reflexo.webp` }],
  },
  {
    id: "brinco-gota",
    name: "Brinco Gota Polida",
    category: "brincos",
    metal: "Banho de ouro 18k",
    tagline: "Volume leve e contorno escultural.",
    price: 119,
    quick: "Ouro 18k · gota",
    featured: 10,
    specs: [
      { label: "Banho", value: "Ouro 18k reforçado" },
      { label: "Formato", value: "Gota oca, leve" },
      { label: "Fecho", value: "Tarraxa" },
      { label: "Hipoalergênico", value: "Sim" },
    ],
    variants: [{ id: "unico", label: "Único", image: `${PH}/brinco-gota.webp` }],
  },
  {
    id: "piercing-helix",
    name: "Piercing Helix Cravejado",
    category: "piercings",
    metal: "Titânio",
    tagline: "Para a atualização de joia depois da perfuração.",
    price: 89,
    quick: "Titânio · zircônia",
    featured: 11,
    specs: [
      { label: "Material", value: "Titânio grau implante" },
      { label: "Pedra", value: "Zircônia" },
      { label: "Uso", value: "Helix, tragus, lóbulo" },
      { label: "Troca", value: "Feita no estúdio" },
    ],
    variants: [{ id: "unico", label: "Único", image: `${PH}/piercing-orelha.webp` }],
  },
  {
    id: "aliancas-gravadas",
    name: "Alianças com Frase Gravada",
    category: "personalizadas",
    metal: "Prata 925",
    tagline: "“Eu vejo você longe… Quero você perto.” A sua frase por dentro do aro.",
    price: 389,
    badge: "Sob medida",
    quick: "Par · gravação inclusa",
    featured: 2.5,
    specs: [
      { label: "Metal", value: "Prata 925 legítima" },
      { label: "Peças", value: "Par de alianças" },
      { label: "Gravação", value: "Frase interna inclusa" },
      { label: "Acabamento", value: "Polido + diamantado" },
    ],
    variants: [{ id: "par", label: "Par", image: `${P}/aliancas-gravadas.webp` }],
  },
  {
    id: "anel-inicial",
    name: "Anel Inicial",
    category: "personalizadas",
    metal: "Prata 925",
    tagline: "A letra de quem você ama, em caligrafia, entre dois aros.",
    price: 139,
    quick: "Prata 925 · letra à escolha",
    featured: 12,
    optionLabel: "Aro",
    specs: [
      { label: "Metal", value: "Prata 925 legítima" },
      { label: "Letra", value: "Qualquer inicial (informe no pedido)" },
      { label: "Aro", value: "Duplo, vazado" },
      { label: "Prazo", value: "Confirmado no WhatsApp" },
    ],
    variants: aros(`${P}/anel-inicial.webp`),
  },
  {
    id: "pingente-escudo",
    name: "Pingente Escudo do Time",
    category: "personalizadas",
    metal: "Prata 925",
    tagline: "O escudo do seu time recortado em prata. Paixão para levar no peito.",
    price: 199,
    quick: "Prata 925 · recorte",
    featured: 13,
    specs: [
      { label: "Metal", value: "Prata 925 legítima" },
      { label: "Feito", value: "Sob encomenda, com o seu escudo" },
      { label: "Tamanho", value: "≈ 3 cm" },
      { label: "Corrente", value: "Vendida à parte" },
    ],
    variants: [{ id: "unico", label: "Único", image: `${P}/pingente-galo.webp` }],
  },
];

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);

export const countByCategory = (id: CategoryId) => PRODUCTS.filter((p) => p.category === id).length;

/** Parcela sem juros (ilustrativo). */
export const installment = (price: number, n = 6) => price / n;
export const INSTALLMENTS = 6;
