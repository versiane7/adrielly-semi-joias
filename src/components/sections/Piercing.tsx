"use client";

import { useRef } from "react";

import { requestCatalogFilter } from "@/components/sections/Collections";
import { ArrowUpRight, LeafShieldIcon, NeedleIcon, Spark, WhatsAppIcon } from "@/components/ui/Icons";
import { waLink } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { DESKTOP_QUERY, MOBILE_QUERY } from "@/lib/motion";

/**
 * Body piercing — porte do "Journey" do template: uma moldura no meio da tela
 * flanqueada pelas duas palavras do título. Rolando, as palavras abrem como
 * cortina, a moldura cresce até virar a tela e a foto faz o zoom contrário.
 */
export function Piercing() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      mm.add(
        { mobile: MOBILE_QUERY, desktop: DESKTOP_QUERY, reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { mobile, reduce } = ctx.conditions as { mobile: boolean; reduce: boolean };
          if (reduce) {
            gsap.set(".bp__card", { clipPath: "inset(0% 0% 0% 0% round 0px)" });
            gsap.set(".bp__content", { autoAlpha: 1 });
            gsap.set(".bp__word", { autoAlpha: 0 });
            return;
          }

          const start = mobile ? "inset(28% 14% 28% 14% round 200px)" : "inset(22% 36% 22% 36% round 400px)";
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.7 },
          });
          tl.to({}, { duration: 1 }, 0)
            .fromTo(".bp__card", { clipPath: start }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.55, ease: "power2.inOut" }, 0.02)
            .fromTo(".bp__img", { scale: 1.45 }, { scale: 1, duration: 0.75, ease: "power1.out" }, 0)
            .to(".bp__word--l", mobile ? { yPercent: -260, duration: 0.45 } : { xPercent: -120, duration: 0.5 }, 0.02)
            .to(".bp__word--r", mobile ? { yPercent: 260, duration: 0.45 } : { xPercent: 120, duration: 0.5 }, 0.02)
            .to(".bp__word", { autoAlpha: 0, duration: 0.15 }, 0.38)
            .fromTo(".bp__scrim", { opacity: 0.05 }, { opacity: 1, duration: 0.25 }, 0.5)
            .fromTo(".bp__content > *", { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.2, stagger: 0.04, ease: "power2.out" }, 0.62);
        },
        el,
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="bp" id="piercing" ref={root} aria-label="Body piercing">
      <div className="bp__pin">
        <div className="bp__card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="bp__img" src="/images/photos/piercing-orelha.webp" alt="Orelha com piercings delicados de zircônia e um brinco de laço" decoding="async" loading="lazy" />
          <div className="bp__scrim" />
        </div>

        <p className="bp__words display" aria-hidden>
          <span className="bp__word bp__word--l">Body</span>
          <span className="bp__word bp__word--r metal">piercing</span>
        </p>

        <div className="bp__content container">
          <p className="eyebrow eyebrow--rose">
            <Spark /> Estúdio Adrielly
          </p>
          <h2 className="bp__title display">
            Brilho em <em>cada detalhe</em>
          </h2>
          <p className="bp__text">
            Perfuração feita com calma, cuidado e joias hipoalergênicas. E quando cicatrizar, você volta para a atualização de joia — com as peças da casa, do ponto de luz ao helix cravejado.
          </p>
          <div className="bp__info">
            <span>
              <NeedleIcon /> Perfuração com hora marcada
            </span>
            <span>
              <LeafShieldIcon /> Atualização de joias na loja
            </span>
          </div>
          <div className="bp__actions">
            <a className="btn btn--metal" href={waLink("Olá, Adrielly! ✨ Quero agendar uma perfuração.")} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon width={16} height={16} /> Agendar perfuração
            </a>
            <button className="btn btn--glass" onClick={() => requestCatalogFilter("piercings")}>
              Ver joias para piercing <ArrowUpRight width={16} height={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
