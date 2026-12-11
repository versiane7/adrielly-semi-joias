"use client";

import { useEffect, useRef } from "react";

import { useCart } from "@/components/cart/CartProvider";
import { scrollToTarget } from "@/components/effects/SmoothScroll";
import { BagIcon, GridIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { HELLO, waLink } from "@/data/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { isFinePointer } from "@/lib/motion";

/** Aviso "adicionado" — sobe com mola e oferece abrir a sacola. */
export function Toast() {
  const { toast, open } = useCart();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !toast) return;
    gsap.fromTo(el, { y: 40, autoAlpha: 0, scale: 0.9 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(1.8)" });
    const t = gsap.to(el, { y: 30, autoAlpha: 0, duration: 0.4, delay: 2.7, ease: "power2.in" });
    return () => {
      t.kill();
    };
  }, [toast]);

  return (
    <div className="toast" ref={ref} role="status" aria-live="polite" style={{ visibility: "hidden" }}>
      <span className="toast__dot" />
      <span>{toast?.text}</span>
      <button onClick={open}>Ver sacola</button>
    </div>
  );
}

/**
 * Barra de ações do celular (estilo app): aparece depois do hero e some
 * enquanto você desce rápido, para não brigar com o conteúdo.
 */
export function MobileDock() {
  const ref = useRef<HTMLDivElement>(null);
  const { count, open, registerCartTarget } = useCart();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      gsap.set(el, { yPercent: 160 });
      ScrollTrigger.create({
        trigger: document.getElementById("inicio"),
        start: "bottom 70%",
        /* "max" junto com trigger vira um número relativo ao hero (≈ 1 tela):
           o dock sumia logo depois do hero. Vai até o fim real da página. */
        endTrigger: document.documentElement,
        end: "bottom bottom",
        onToggle: (self) => gsap.to(el, { yPercent: self.isActive ? 0 : 160, duration: 0.6, ease: self.isActive ? "back.out(1.4)" : "power3.in" }),
      });
    },
    { scope: ref },
  );

  return (
    <nav className="dock" ref={ref} aria-label="Ações rápidas">
      <button className="dock__btn" onClick={() => scrollToTarget("#catalogo")}>
        <GridIcon width={20} height={20} />
        <span>Coleção</span>
      </button>
      <a className="dock__btn dock__btn--wa" href={waLink(HELLO)} target="_blank" rel="noopener noreferrer">
        <WhatsAppIcon width={22} height={22} />
        <span>WhatsApp</span>
      </a>
      <button className="dock__btn dock__btn--cart" ref={registerCartTarget} onClick={open} aria-label={`Sacola, ${count} itens`}>
        <span className="dock__bag">
          <BagIcon width={20} height={20} />
          {count > 0 && <b key={count}>{count}</b>}
        </span>
        <span>Sacola</span>
      </button>
    </nav>
  );
}

/** Cursor: ponto + anel com inércia; mostra rótulos via data-cursor. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !isFinePointer()) return;
    const dot = el.querySelector<HTMLElement>(".cursor__dot")!;
    const ring = el.querySelector<HTMLElement>(".cursor__ring")!;
    const label = ring.querySelector("span")!;
    const dx = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
    const dy = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });
    const rx = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3.out" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3.out" });

    // só aparece no primeiro movimento (antes disso ficaria preso no canto 0,0)
    gsap.set(el, { autoAlpha: 0 });
    let shown = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        shown = true;
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
        gsap.to(el, { autoAlpha: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const t = e.target as HTMLElement | null;
      const labeled = t?.closest<HTMLElement>("[data-cursor]");
      const link = t?.closest("a, button, select, label, input");
      el.classList.toggle("has-label", !!labeled);
      el.classList.toggle("is-link", !labeled && !!link);
      if (labeled) label.textContent = labeled.dataset.cursor ?? "";
    };
    const leave = () => gsap.to(el, { autoAlpha: 0, duration: 0.2 });
    const enter = () => shown && gsap.to(el, { autoAlpha: 1, duration: 0.2 });
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerenter", enter);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("pointerenter", enter);
    };
  }, []);

  return (
    <div className="cursor" ref={ref} aria-hidden>
      <span className="cursor__dot" />
      <span className="cursor__ring">
        <span />
      </span>
    </div>
  );
}

/** Botões ganham o ponto de origem do preenchimento (--mx/--my) no hover. */
export function ButtonFx() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const b = (e.target as HTMLElement | null)?.closest<HTMLElement>(".btn");
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", `${e.clientX - r.left}px`);
      b.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointerover", onMove);
    return () => document.removeEventListener("pointerover", onMove);
  }, []);
  return null;
}
