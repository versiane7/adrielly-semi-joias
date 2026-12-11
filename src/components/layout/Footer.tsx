"use client";

import { useRef, useState } from "react";

import { Logo } from "@/components/brand/Logo";
import { scrollToTarget } from "@/components/effects/SmoothScroll";
import { requestCatalogFilter } from "@/components/sections/Collections";
import { ArrowRight, ArrowUp, InstagramIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { CATEGORIES } from "@/data/products";
import { HELLO, SITE, waLink } from "@/data/site";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { isFinePointer, prefersReducedMotion } from "@/lib/motion";

const CARE = [
  { label: "Dúvidas frequentes", href: "#duvidas" },
  { label: "Como medir o aro", wa: "Olá, Adrielly! Pode me ensinar a medir o meu aro?" },
  { label: "Garantia", wa: "Olá, Adrielly! Tenho uma dúvida sobre a garantia." },
  { label: "Cuidados com a prata", wa: "Olá, Adrielly! Como cuidar das minhas peças de prata?" },
];

const SERVICES = [
  { label: "Peças personalizadas", wa: "Olá, Adrielly! Quero uma peça personalizada ✨" },
  { label: "Gravação de alianças", wa: "Olá, Adrielly! Quero gravar uma frase nas alianças 💍" },
  { label: "Body piercing", href: "#piercing" },
  { label: "Atualização de joias", wa: "Olá, Adrielly! Quero atualizar a joia do meu piercing." },
];

/**
 * Fechamento: faixa com o selo do WhatsApp (texto circular girando e atração
 * magnética), o rodapé de quatro colunas da referência e a assinatura
 * "Adrielly" gigante que se escreve com a rolagem no fim da página.
 */
export function Footer() {
  const root = useRef<HTMLElement>(null);
  const [vip, setVip] = useState("");

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const reduce = prefersReducedMotion();

      if (!reduce) {
        /* a assinatura se "escreve" da esquerda para a direita com a rolagem */
        gsap.fromTo(
          ".ft__giant",
          { clipPath: "inset(0% 100% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: ".ft__giant", start: "top bottom", end: "bottom bottom", scrub: 0.6 },
          },
        );

        const cta = SplitText.create(".fc__title", { type: "lines,words", mask: "lines", linesClass: "split-line" });
        gsap.from(cta.words, {
          yPercent: 110,
          stagger: 0.04,
          duration: 1.2,
          ease: "apple",
          scrollTrigger: { trigger: ".fc", start: "top 70%" },
        });
        gsap.from(".fc__seal", {
          scale: 0.4,
          rotation: -120,
          autoAlpha: 0,
          duration: 1.6,
          ease: "apple",
          scrollTrigger: { trigger: ".fc", start: "top 65%" },
        });
        gsap.from(".ft__grid > *", {
          y: 30,
          autoAlpha: 0,
          stagger: 0.07,
          duration: 1,
          ease: "apple",
          scrollTrigger: { trigger: ".ft__grid", start: "top 88%" },
        });
      }

      const seal = el.querySelector<HTMLElement>(".fc__seal");
      if (seal && isFinePointer() && !reduce) {
        const x = gsap.quickTo(seal, "x", { duration: 0.6, ease: "power3.out" });
        const y = gsap.quickTo(seal, "y", { duration: 0.6, ease: "power3.out" });
        const zone = el.querySelector<HTMLElement>(".fc")!;
        const move = (e: PointerEvent) => {
          const r = seal.getBoundingClientRect();
          const cx = r.left + r.width / 2 - (Number(gsap.getProperty(seal, "x")) || 0);
          const cy = r.top + r.height / 2 - (Number(gsap.getProperty(seal, "y")) || 0);
          const dx = e.clientX - cx;
          const dy = e.clientY - cy;
          const near = Math.hypot(dx, dy) < r.width;
          x(near ? dx * 0.35 : 0);
          y(near ? dy * 0.35 : 0);
        };
        const leave = () => {
          x(0);
          y(0);
        };
        zone.addEventListener("pointermove", move);
        zone.addEventListener("pointerleave", leave);
        return () => {
          zone.removeEventListener("pointermove", move);
          zone.removeEventListener("pointerleave", leave);
        };
      }
    },
    { scope: root },
  );

  const link = (item: { label: string; href?: string; wa?: string }) =>
    item.href ? (
      <a
        key={item.label}
        href={item.href}
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget(item.href!);
        }}
      >
        {item.label}
      </a>
    ) : (
      <a key={item.label} href={waLink(item.wa)} target="_blank" rel="noopener noreferrer">
        {item.label}
      </a>
    );

  return (
    <footer className="ft" id="contato" ref={root}>
      <div className="fc">
        <div className="container fc__inner">
          <h2 className="fc__title display">
            Sua próxima joia está a <em>uma mensagem</em> de distância
          </h2>
          <a className="fc__seal" href={waLink(`${HELLO} Quero ajuda para escolher uma joia.`)} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp">
            <svg viewBox="0 0 200 200" className="fc__seal-text" aria-hidden>
              <defs>
                <path id="seal-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
              </defs>
              <text>
                <textPath href="#seal-circle" textLength="486" lengthAdjust="spacing">
                  FALE COM A GENTE ✦ WHATSAPP ✦ ADRIELLY ✦
                </textPath>
              </text>
            </svg>
            <span className="fc__seal-core">
              <WhatsAppIcon width={30} height={30} />
            </span>
          </a>
        </div>
      </div>

      <div className="ft__main">
        <div className="container ft__grid">
          <div className="ft__brand">
            <Logo className="ft__logo" />
            <p>{SITE.slogan}.</p>
            <div className="ft__social">
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <InstagramIcon width={17} height={17} />
              </a>
              <a href={waLink(HELLO)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                <WhatsAppIcon width={17} height={17} />
              </a>
            </div>
          </div>

          <nav className="ft__col" aria-label="Coleções">
            <h3>Coleções</h3>
            {CATEGORIES.map((c) => (
              <a
                key={c.id}
                href="#catalogo"
                onClick={(e) => {
                  e.preventDefault();
                  requestCatalogFilter(c.id);
                }}
              >
                {c.label}
              </a>
            ))}
          </nav>

          <nav className="ft__col" aria-label="Atendimento">
            <h3>Atendimento</h3>
            {CARE.map(link)}
          </nav>

          <nav className="ft__col" aria-label="Serviços">
            <h3>Serviços</h3>
            {SERVICES.map(link)}
          </nav>

          <div className="ft__col ft__vip">
            <h3>Lista VIP</h3>
            <p>Receba lançamentos e peças exclusivas primeiro, direto no seu WhatsApp.</p>
            <form
              className="ft__form"
              onSubmit={(e) => {
                e.preventDefault();
                const name = vip.trim();
                window.open(
                  waLink(`Olá, Adrielly! ✨ Quero entrar na Lista VIP${name ? `. Meu nome é ${name}` : ""}.`),
                  "_blank",
                  "noopener,noreferrer",
                );
              }}
            >
              <input value={vip} onChange={(e) => setVip(e.target.value)} placeholder="Seu nome" aria-label="Seu nome" autoComplete="given-name" />
              <button type="submit" aria-label="Entrar na Lista VIP pelo WhatsApp">
                <ArrowRight width={16} height={16} />
              </button>
            </form>
            <a className="ft__phone" href={waLink(HELLO)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon width={15} height={15} /> {SITE.phoneLabel}
            </a>
          </div>
        </div>

        <p className="ft__giant" aria-hidden>
          Adrielly
        </p>

        <div className="container ft__bottom">
          <span>© 2026 {SITE.name} · {SITE.signature}</span>
          <span>Preços ilustrativos · Pedidos confirmados pelo WhatsApp</span>
          <button className="ft__top" onClick={() => scrollToTarget("#inicio", 0)}>
            <ArrowUp width={14} height={14} /> Voltar ao topo
          </button>
        </div>
      </div>
    </footer>
  );
}
