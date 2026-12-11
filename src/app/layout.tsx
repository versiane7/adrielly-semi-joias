import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Great_Vibes, Jost } from "next/font/google";

import { CartProvider } from "@/components/cart/CartProvider";
import { SmoothScroll } from "@/components/effects/SmoothScroll";

import "./globals.css";

/* Títulos — Cormorant Garamond: serifa de alto contraste, a mesma família
   visual do "TIMELESS ELEGANCE" da referência. Em caixa-alta espaçada vira
   a voz de joalheria. */
const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-cormorant",
});

/* Texto corrido e rótulos — Jost, geométrica e fina como os rótulos da
   referência ("EXPLORE COLLECTION", "SHOP NOW"). */
const jost = Jost({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
  variable: "--font-jost",
});

/* Assinatura — script caligráfico do logo "Adrielly". */
const script = Great_Vibes({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  display: "swap",
  variable: "--font-greatvibes",
});

export const metadata: Metadata = {
  title: "Adrielly Semijoias — Semijoias premium em Prata 925 e Body Piercing",
  description:
    "Semijoias premium em Prata 925 e banho de ouro 18k, hipoalergênicas e com garantia. Anéis, colares, brincos, pulseiras, peças personalizadas e body piercing. Monte seu pedido e finalize pelo WhatsApp.",
  openGraph: {
    title: "Adrielly Semijoias",
    description: "Semijoias Premium · Prata 925 · Joias hipoalergênicas com garantia.",
    images: ["/images/hero/anel-flor.webp"],
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0908",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${cormorant.variable} ${jost.variable} ${script.variable}`}>
      {/* extensões do navegador injetam atributos no body */}
      <body suppressHydrationWarning>
        <SmoothScroll />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
