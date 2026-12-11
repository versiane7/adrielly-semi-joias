"use client";

import { useRef } from "react";

import { useCart } from "@/components/cart/CartProvider";
import { BadgeIcon, CardIcon, DiamondIcon, GiftIcon, LeafShieldIcon, PlusIcon, ShieldIcon, Spark, WhatsAppIcon } from "@/components/ui/Icons";
import { productById } from "@/data/products";
import { formatBRL, waLink } from "@/data/site";
import { flyToCart } from "@/lib/flyToCart";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const PRODUCT_ID = "anel-flor-cravejado";

const DETAILS = [
  { icon: DiamondIcon, text: "Zircônias cravejadas à mão" },
  { icon: BadgeIcon, text: "Prata 925 legítima" },
  { icon: ShieldIcon, text: "Certificado de garantia" },
  { icon: GiftIcon, text: "Caixa Adrielly para presente" },
];

const PERKS = [
  { icon: LeafShieldIcon, title: "Hipoalergênicas", text: "Conforto para peles sensíveis" },
  { icon: ShieldIcon, title: "Garantia", text: "Em todas as peças" },
  { icon: DiamondIcon, title: "Prata 925", text: "Legítima, com acabamento em ródio" },
  { icon: CardIcon, title: "Pix e cartão", text: "Pedido fechado pelo WhatsApp" },
];

/* faíscas do bokeh em volta da joia — posições fixas (SSR estável) */
const SPARKS = Array.from({ length: 22 }, (_, i) => {
  const a = (i * 137.5 * Math.PI) / 180;
  const r = 34 + ((i * 29) % 22);
  return {
    left: `${50 + Math.cos(a) * r}%`,
    top: `${50 + Math.sin(a) * r}%`,
    size: 2 + ((i * 7) % 4),
    delay: `${(i * 0.37) % 4}s`,
  };
});

/**
 * Peça em destaque — o painel "DIAMOND PENDANT" da referência, em vidro com
 * fio rosé duplo. O círculo do meio é o destino da imagem do hero: ela desce
 * acompanhando a página e pousa aqui (data-travel-target).
 */
export function Featured() {
  const root = useRef<HTMLElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const { add, getCartTarget, notify, openQuickView } = useCart();
  const product = productById(PRODUCT_ID)!;

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;

      gsap.from(".fx__frame", {
        clipPath: "inset(50% 50% 50% 50%)",
        duration: 1.6,
        ease: "expo.inOut",
        scrollTrigger: { trigger: ".fx__panel", start: "top 80%" },
      });
      gsap.from(".fx__info > *, .fx__side > *", {
        y: 36,
        autoAlpha: 0,
        stagger: 0.07,
        duration: 1.1,
        ease: "apple",
        scrollTrigger: { trigger: ".fx__panel", start: "top 60%" },
      });
      gsap.from(".fx__ring", {
        scale: 0.7,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 1.6,
        ease: "apple",
        scrollTrigger: { trigger: ".fx__panel", start: "top 55%" },
      });

      gsap.from(".pk__item", {
        y: 30,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1,
        ease: "apple",
        scrollTrigger: { trigger: ".pk", start: "top 90%" },
      });
    },
    { scope: root },
  );

  const variant = product.variants[2] ?? product.variants[0];
  const addToBag = () =>
    flyToCart(target.current, getCartTarget(), () => {
      add(product.id, variant.id);
      notify(`${product.name} (aro ${variant.label}) na sacola`);
    });

  return (
    <section className="fx" ref={root} aria-label="Peça em destaque">
      <div className="container">
        <div className="fx__panel glass">
          <span className="fx__frame" aria-hidden />

          <div className="fx__info">
            <p className="eyebrow eyebrow--rose">Coleção exclusiva</p>
            <h2 className="fx__name display">
              Anel flor
              <br />
              cravejado
            </h2>
            <p className="fx__price">
              {product.oldPrice && <s>{formatBRL(product.oldPrice)}</s>}
              <strong className="metal">{formatBRL(product.price)}</strong>
            </p>
            <p className="fx__desc">Prata 925 com zircônias cravejadas em duas flores que se cruzam.</p>
            <button className="btn btn--sm" onClick={() => openQuickView(product.id, target.current)}>
              Ver detalhes
            </button>
          </div>

          <div className="fx__stage">
            <span className="fx__glow" aria-hidden />
            <span className="fx__sparks" aria-hidden>
              {SPARKS.map((s, i) => (
                <i key={i} style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }} />
              ))}
            </span>
            <span className="fx__ring fx__ring--a" aria-hidden />
            <span className="fx__ring fx__ring--b" aria-hidden />
            <div className="fx__target" ref={target} data-travel-target data-cursor="Ver" onClick={() => openQuickView(product.id, target.current)}>
              {/* usada quando o movimento está reduzido (a imagem não viaja) */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="fx__fallback" src="/images/hero/anel-flor.webp" alt="Anel Flor Cravejado em Prata 925" loading="lazy" />
            </div>
          </div>

          <div className="fx__side">
            <ul className="fx__details">
              {DETAILS.map((d) => (
                <li key={d.text}>
                  <d.icon width={17} height={17} />
                  {d.text}
                </li>
              ))}
            </ul>
            <button className="btn btn--metal btn--sm" onClick={addToBag}>
              <PlusIcon width={16} height={16} /> Adicionar à sacola
            </button>
            <a
              className="fx__custom"
              href={waLink(`Olá, Adrielly! ✨ Quero personalizar o ${product.name}.`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon width={15} height={15} /> Personalizar esta peça
            </a>
          </div>
        </div>

        <ul className="pk glass" aria-label="Por que comprar com a Adrielly">
          {PERKS.map((p, i) => (
            <li className="pk__item" key={p.title}>
              {i > 0 && <Spark className="pk__spark" aria-hidden />}
              <p.icon width={26} height={26} />
              <span>
                <b>{p.title}</b>
                <small>{p.text}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
