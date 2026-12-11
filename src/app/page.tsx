import { CartDrawer } from "@/components/cart/CartDrawer";
import { Catalog } from "@/components/catalog/Catalog";
import { ProductModal } from "@/components/catalog/ProductModal";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ButtonFx, Cursor, MobileDock, Toast } from "@/components/layout/Overlays";
import { Atelier } from "@/components/sections/Atelier";
import { Collections } from "@/components/sections/Collections";
import { Craft } from "@/components/sections/Craft";
import { Faq } from "@/components/sections/Faq";
import { Featured } from "@/components/sections/Featured";
import { Hero } from "@/components/sections/Hero";
import { Piercing } from "@/components/sections/Piercing";
import { Ticker } from "@/components/sections/Ticker";

export default function HomePage() {
  return (
    <>
      <Header />

      <main>
        {/* a imagem do Hero desce pela Craft e pousa no círculo da Featured */}
        <Hero />
        <Craft />
        <Featured />
        <Ticker />
        <Atelier />
        <Collections />
        <Catalog />
        <Piercing />
        <Faq />
      </main>

      <Footer />

      <CartDrawer />
      <ProductModal />
      <Toast />
      <MobileDock />
      <Cursor />
      <ButtonFx />
    </>
  );
}
