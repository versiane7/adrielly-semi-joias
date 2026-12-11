"use client";

import { useRef } from "react";

import { BadgeIcon, DiamondIcon, LeafShieldIcon } from "@/components/ui/Icons";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/** Palavras entre *asteriscos* acendem em rosé. */
const TEXT =
  "Há *cinco* *anos* escolhemos cada peça como se fosse para nós: *Prata* *925* legítima, banho de ouro reforçado e zircônias que acendem com a luz. Joias *hipoalergênicas*, com garantia, para usar todos os dias — e guardar para sempre.";

const WORDS = TEXT.split(" ").map((w) => ({ word: w.replace(/\*/g, ""), hot: w.startsWith("*") }));

const PILLARS = [
  { icon: DiamondIcon, title: "Curadoria de joalheria", text: "Acabamento, cravação e brilho conferidos peça por peça." },
  { icon: LeafShieldIcon, title: "Hipoalergênicas", text: "Prata 925 legítima: conforto até para peles sensíveis." },
  { icon: BadgeIcon, title: "Garantia de verdade", text: "Toda peça sai com garantia e atendimento pelo WhatsApp." },
];

/**
 * "A arte da semijoia fina" — o bloco central da referência. O texto acende
 * palavra a palavra (porte do Manifesto do template) enquanto a joia do hero
 * passa por trás, descendo para a peça em destaque. Nas laterais, as pedras e
 * o prisma de vidro fazem parallax em sentidos opostos.
 */
export function Craft() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;

      gsap.from(".cr__head > *", {
        y: 40,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 1.2,
        ease: "apple",
        scrollTrigger: { trigger: ".cr__head", start: "top 82%" },
      });

      gsap.fromTo(
        ".cr__word",
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: ".cr__text", start: "top 80%", end: "bottom 50%", scrub: 0.8 },
        },
      );
      gsap.fromTo(
        ".cr__word.is-hot",
        { color: "#f6f0ea" },
        {
          color: "#e7c2a8",
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: ".cr__text", start: "top 70%", end: "bottom 50%", scrub: 0.8 },
        },
      );

      gsap.from(".cr__pillar", {
        y: 50,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 1.1,
        ease: "apple",
        scrollTrigger: { trigger: ".cr__pillars", start: "top 88%" },
      });
      gsap.from(".cr__sep", {
        scaleY: 0,
        stagger: 0.12,
        duration: 1.2,
        ease: "apple",
        scrollTrigger: { trigger: ".cr__pillars", start: "top 85%" },
      });

      gsap
        .timeline({
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
          defaults: { ease: "none" },
        })
        .fromTo(".cr__rock", { yPercent: 18, rotation: -4 }, { yPercent: -22, rotation: 3 }, 0)
        .fromTo(".cr__prism", { yPercent: -10, rotation: 8 }, { yPercent: 30, rotation: -6 }, 0);
    },
    { scope: root },
  );

  return (
    <section className="cr" id="colecoes" ref={root} aria-label="A arte da semijoia fina">
      <div className="cr__rock" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/photos/aliancas-pedras.webp" alt="" loading="lazy" />
      </div>
      <div className="cr__prism glass" aria-hidden />

      <div className="container cr__inner">
        <header className="cr__head">
          <span className="cr__gem" aria-hidden>
            <DiamondIcon width={30} height={30} />
          </span>
          <p className="eyebrow eyebrow--rose">A arte da</p>
          <h2 className="section-title">
            Semijoia <em>fina</em>
          </h2>
        </header>

        <p className="cr__text">
          {WORDS.map((w, i) => (
            <span key={i} className={`cr__word${w.hot ? " is-hot" : ""}`}>
              {w.word}{" "}
            </span>
          ))}
        </p>

        <ul className="cr__pillars">
          {PILLARS.map((p, i) => (
            <li className="cr__pillar" key={p.title}>
              {i > 0 && <span className="cr__sep" aria-hidden />}
              <span className="cr__icon">
                <p.icon width={30} height={30} />
              </span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
