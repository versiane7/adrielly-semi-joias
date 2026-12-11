"use client";

import { useRef, useState } from "react";

import { PlusIcon } from "@/components/ui/Icons";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const FAQ = [
  {
    q: "Qual a diferença entre Prata 925 e semijoia folheada?",
    a: "A Prata 925 é prata legítima (92,5% de prata pura) — durável, nobre e pode ser polida a vida inteira. As semijoias folheadas recebem banho de ouro 18k sobre uma base metálica, com brilho de joia e preço mais acessível. Na loja você encontra as duas, sempre com garantia.",
  },
  {
    q: "As peças são mesmo hipoalergênicas?",
    a: "Sim. Trabalhamos com Prata 925 legítima e banhos de qualidade, pensados para quem tem pele sensível. Se você tem alergia a algum metal específico, conte pra gente no WhatsApp que indicamos as peças certas.",
  },
  {
    q: "Como funciona a garantia?",
    a: "Toda peça sai com garantia contra defeitos de fabricação. Guarde a embalagem e fale com a gente pelo WhatsApp se precisar — o atendimento é direto com a loja.",
  },
  {
    q: "Como sei o tamanho do meu aro?",
    a: "Você pode medir um anel que já usa (diâmetro interno) ou passar na loja. Se preferir, a gente te ensina a medir em casa pelo WhatsApp antes de fechar o pedido.",
  },
  {
    q: "Vocês fazem peças personalizadas e gravação?",
    a: "Fazemos! Alianças com frase gravada, anéis com inicial e pingentes sob encomenda. Escolha a peça, escreva o detalhe na observação da sacola e confirmamos prazo e valor no atendimento.",
  },
  {
    q: "Como funciona o pedido pelo site?",
    a: "Monte a sacola com as peças e os aros e toque em “Finalizar pelo WhatsApp”. A mensagem chega pronta para a nossa equipe, que confirma disponibilidade, entrega e forma de pagamento.",
  },
];

/** Perguntas frequentes com abertura em altura animada (porte do template). */
export function Faq() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".fq__item", {
        y: 40,
        autoAlpha: 0,
        stagger: 0.07,
        duration: 1,
        ease: "apple",
        scrollTrigger: { trigger: ".fq__list", start: "top 85%" },
      });
      gsap.from(".fq__wrap header > *", {
        y: 30,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1,
        ease: "apple",
        scrollTrigger: { trigger: ".fq__wrap", start: "top 80%" },
      });
    },
    { scope: root },
  );

  const toggle = (i: number) => {
    const el = root.current;
    if (!el) return;
    const next = open === i ? null : i;
    el.querySelectorAll<HTMLElement>(".fq__a").forEach((a, k) => {
      const show = k === next;
      gsap.to(a, {
        height: show ? "auto" : 0,
        duration: 0.7,
        ease: "apple",
        onComplete: k === i ? () => ScrollTrigger.refresh() : undefined,
      });
    });
    setOpen(next);
  };

  return (
    <section className="fq" id="duvidas" ref={root} aria-label="Perguntas frequentes">
      <div className="container fq__wrap">
        <header>
          <p className="eyebrow eyebrow--rose">Dúvidas</p>
          <h2 className="section-title">
            Antes de <em>escolher</em>
          </h2>
          <p className="lead">Tudo o que perguntam no direct, respondido com carinho.</p>
        </header>
        <ul className="fq__list">
          {FAQ.map((f, i) => (
            <li className={`fq__item${open === i ? " is-open" : ""}`} key={f.q}>
              <button className="fq__q" onClick={() => toggle(i)} aria-expanded={open === i}>
                <span>{f.q}</span>
                <span className="fq__icon">
                  <PlusIcon width={16} height={16} />
                </span>
              </button>
              <div className="fq__a" style={{ height: i === 0 ? "auto" : 0 }}>
                <p>{f.a}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
