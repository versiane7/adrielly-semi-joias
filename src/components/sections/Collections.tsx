"use client";

import { useRef } from "react";

import { scrollToTarget } from "@/components/effects/SmoothScroll";
import { ArrowUpRight } from "@/components/ui/Icons";
import { CATEGORIES, countByCategory, type CategoryId } from "@/data/products";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

export const FILTER_EVENT = "catalog:filter";

export function requestCatalogFilter(id: CategoryId | "todas") {
  window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: id }));
  scrollToTarget("#catalogo", -70);
}

/**
 * "Compre por categoria" — a fileira de seis molduras da referência. No
 * desktop vira um acordeão: a moldura sob o cursor se abre e revela a foto
 * inteira; no celular, grade 2 × 3. Clicar filtra o catálogo logo abaixo.
 */
export function Collections() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".cl__head > *", {
        y: 36,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1.1,
        ease: "apple",
        scrollTrigger: { trigger: ".cl__head", start: "top 85%" },
      });
      gsap.from(".cl__tile", {
        clipPath: "inset(100% 0% 0% 0%)",
        y: 60,
        stagger: 0.08,
        duration: 1.4,
        ease: "expo.out",
        scrollTrigger: { trigger: ".cl__row", start: "top 85%" },
      });
      gsap.fromTo(
        ".cl__tile img",
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: { trigger: ".cl__row", start: "top bottom", end: "bottom top", scrub: 0.6 },
        },
      );
    },
    { scope: root },
  );

  return (
    <section className="cl" ref={root} aria-label="Compre por categoria">
      <div className="container">
        <header className="cl__head">
          <p className="eyebrow eyebrow--rose">Compre por categoria</p>
          <h2 className="section-title">
            Para cada <em>momento</em>
          </h2>
        </header>

        <div className="cl__row">
          {CATEGORIES.map((c, i) => {
            const n = countByCategory(c.id);
            return (
              <button key={c.id} className="cl__tile" onClick={() => requestCatalogFilter(c.id)} data-cursor="Ver">
                <span className="cl__media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.cover} alt="" loading="lazy" />
                </span>
                <span className="cl__shade" />
                <span className="cl__num">{String(i + 1).padStart(2, "0")}</span>
                <span className="cl__body">
                  <span className="cl__name">{c.label}</span>
                  <span className="cl__blurb">{c.blurb}</span>
                  <span className="cl__go">
                    {n} {n === 1 ? "peça" : "peças"} <ArrowUpRight width={14} height={14} />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
