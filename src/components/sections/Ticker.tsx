"use client";

import { useRef } from "react";

import { Spark } from "@/components/ui/Icons";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const ROW_A = ["Prata 925", "Banho de ouro 18k", "Hipoalergênicas", "Com garantia", "Body piercing", "Personalizadas"];
const ROW_B = ["Anéis", "Colares", "Brincos", "Pulseiras", "Alianças", "Pingentes", "Piercings"];

function Row({ items, className }: { items: string[]; className: string }) {
  const content = (
    <>
      {items.map((t) => (
        <span className="tick__item" key={t}>
          {t}
          <Spark className="tick__spark" />
        </span>
      ))}
    </>
  );
  return (
    <div className={`tick__row ${className}`}>
      <div className="tick__track">
        <div className="tick__group">{content}</div>
        <div className="tick__group" aria-hidden>
          {content}
        </div>
      </div>
    </div>
  );
}

/**
 * Duas faixas em sentidos opostos (porte do Ticker do template), em tom de
 * joalheria: serifa itálica em metal e contorno fino. A velocidade da
 * rolagem empurra e inverte as faixas — dosado, sem skew exagerado.
 */
export function Ticker() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;

      const tracks = gsap.utils.toArray<HTMLElement>(".tick__track", el);
      const state = tracks.map((t, i) => ({
        el: t,
        x: 0,
        dir: i === 0 ? -1 : 1,
        width: 0,
        setX: gsap.quickSetter(t, "x", "px"),
      }));

      const measure = () => state.forEach((s) => (s.width = (s.el.firstElementChild as HTMLElement).offsetWidth));
      measure();

      let boost = 0;
      let inView = false;

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (inView = self.isActive),
        onRefresh: measure,
        onUpdate: (self) => {
          const v = self.getVelocity();
          boost = gsap.utils.clamp(-8, 8, v / 220);
          if (Math.abs(v) > 40) {
            const d = v > 0 ? 1 : -1;
            state[0].dir = -d;
            state[1].dir = d;
          }
        },
      });

      const tick = (_t: number, dt: number) => {
        if (!inView) return;
        const f = dt / 16.67;
        boost *= 0.94;
        state.forEach((s) => {
          if (!s.width) return;
          s.x += s.dir * (0.55 + Math.abs(boost)) * f;
          s.x = gsap.utils.wrap(-s.width, 0, s.x);
          s.setX(s.x);
        });
      };
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        st.kill();
      };
    },
    { scope: root },
  );

  return (
    <div className="tick" ref={root} aria-label="O que você encontra na Adrielly Semijoias">
      <Row items={ROW_A} className="tick__row--a" />
      <Row items={ROW_B} className="tick__row--b" />
    </div>
  );
}
