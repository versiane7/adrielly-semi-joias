"use client";

import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * "Voo" do produto até o carrinho: clona a imagem do card e a lança num arco
 * (x linear, y sobe e cai — duas eases independentes desenham a parábola),
 * encolhendo e girando até o botão do carrinho, que dá um tranco ao receber.
 */
export function flyToCart(source: HTMLElement | null, target: HTMLElement | null, onArrive: () => void) {
  const img = (source?.querySelector("img") as HTMLElement | null) ?? source;
  if (!img || !target || prefersReducedMotion()) {
    onArrive();
    if (target) bump(target);
    return;
  }

  const r = img.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  const clone = img.cloneNode(true) as HTMLElement;
  clone.removeAttribute("srcset");
  Object.assign(clone.style, {
    position: "fixed",
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    margin: "0",
    objectFit: "cover", borderRadius: "50%",
    zIndex: "9999",
    pointerEvents: "none",
    willChange: "transform",
    filter: "drop-shadow(0 18px 30px rgba(0,0,0,.5))",
  } satisfies Partial<CSSStyleDeclaration>);
  document.body.appendChild(clone);

  const dx = t.left + t.width / 2 - (r.left + r.width / 2);
  const dy = t.top + t.height / 2 - (r.top + r.height / 2);
  const lift = Math.min(180, Math.max(60, r.top * 0.5));
  const D = 0.95;

  gsap
    .timeline({
      onComplete: () => {
        clone.remove();
        onArrive();
        bump(target);
      },
    })
    .to(clone, { x: dx, duration: D, ease: "power1.inOut" }, 0)
    .to(clone, { y: -lift, duration: D * 0.38, ease: "power2.out" }, 0)
    .to(clone, { y: dy, duration: D * 0.62, ease: "power2.in" }, D * 0.38)
    .to(clone, { scale: 0.08, rotation: 18, duration: D, ease: "power2.in" }, 0)
    .to(clone, { opacity: 0.4, duration: 0.2 }, D - 0.2);
}

export function bump(target: HTMLElement) {
  gsap.fromTo(
    target,
    { scale: 1 },
    { scale: 1.16, duration: 0.16, yoyo: true, repeat: 1, ease: "power2.out", overwrite: true },
  );
  const ring = document.createElement("span");
  ring.className = "cart-ripple";
  target.appendChild(ring);
  gsap.fromTo(
    ring,
    { scale: 0.6, opacity: 0.9 },
    { scale: 2.4, opacity: 0, duration: 0.7, ease: "power2.out", onComplete: () => ring.remove() },
  );
}
