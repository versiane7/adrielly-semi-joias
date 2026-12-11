"use client";

import { useRef } from "react";

import { useCart } from "@/components/cart/CartProvider";
import { ArrowLeft, ArrowRight, DragIcon } from "@/components/ui/Icons";
import { SITE } from "@/data/site";
import { Draggable, gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { isFinePointer, prefersReducedMotion } from "@/lib/motion";

/** As peças reais da loja (pasta referencias → /images/pieces). */
const PIECES = [
  { src: "/images/pieces/anel-inicial.webp", w: 880, h: 1100, name: "Anel Inicial", meta: "Prata 925 · personalizado", productId: "anel-inicial" },
  { src: "/images/pieces/aliancas-gravadas.webp", w: 1574, h: 1100, name: "Alianças com frase", meta: "Prata 925 · gravação interna", productId: "aliancas-gravadas" },
  { src: "/images/pieces/colar-trevo.webp", w: 1115, h: 1100, name: "Colar Trevo", meta: "Prata 925 · madrepérola", productId: "colar-trevo" },
  { src: "/images/pieces/braceletes-dourados.webp", w: 1086, h: 1100, name: "Trio de braceletes", meta: "Banho de ouro 18k", productId: "braceletes-trio" },
  { src: "/images/pieces/anel-retangular.webp", w: 1040, h: 1100, name: "Anel Baguete", meta: "Banho de ouro 18k", productId: "anel-baguete" },
  { src: "/images/pieces/pedido-adrielly.webp", w: 1159, h: 1100, name: "O pedido", meta: "Meia aliança · caixa Adrielly", productId: "anel-meia-alianca" },
  { src: "/images/pieces/conjunto-borboletas.webp", w: 1109, h: 1100, name: "Conjunto Borboletas", meta: "Infantil · ouro 18k", productId: "conjunto-borboletas" },
  { src: "/images/pieces/pingente-galo.webp", w: 879, h: 1100, name: "Pingente Escudo", meta: "Prata 925 · sob encomenda", productId: "pingente-escudo" },
];

/**
 * Ateliê — as peças da loja num trilho que você ARRASTA (mouse ou dedo),
 * com inércia. Enquanto anda, as molduras entortam levemente com a
 * velocidade e as fotos deslizam por dentro em sentido contrário; ao soltar,
 * tudo assenta. Clicar (sem arrastar) abre o detalhe da peça.
 */
export function Atelier() {
  const root = useRef<HTMLElement>(null);
  const moved = useRef(false);
  const { openQuickView } = useCart();

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const reduce = prefersReducedMotion();
      const viewport = el.querySelector<HTMLElement>(".at__viewport")!;
      const track = el.querySelector<HTMLElement>(".at__track")!;
      const frames = gsap.utils.toArray<HTMLElement>(".at__frame", el);
      const imgs = gsap.utils.toArray<HTMLElement>(".at__img img", el);
      const bar = el.querySelector<HTMLElement>(".at__bar-fill")!;
      const counter = el.querySelector<HTMLElement>(".at__count b")!;

      const maxX = () => Math.min(0, viewport.clientWidth - track.scrollWidth);

      const skewTo = gsap.quickTo(frames, "skewX", { duration: 0.6, ease: "power3.out" });
      const settle = gsap.delayedCall(0.12, () => skewTo(0)).pause();
      let lastX = 0;

      const update = () => {
        const x = Number(gsap.getProperty(track, "x")) || 0;
        const min = maxX();
        const p = min === 0 ? 0 : gsap.utils.clamp(0, 1, x / min);
        gsap.set(bar, { scaleX: 0.08 + p * 0.92 });
        counter.textContent = String(Math.min(frames.length, Math.round(p * (frames.length - 1)) + 1)).padStart(2, "0");
        if (!reduce) {
          const v = x - lastX;
          skewTo(gsap.utils.clamp(-6, 6, v * -0.35));
          settle.restart(true);
          /* parallax interno: cada foto anda ao contrário da sua posição na tela */
          const vw = viewport.clientWidth;
          frames.forEach((f, i) => {
            const r = f.getBoundingClientRect();
            const c = (r.left + r.width / 2) / vw - 0.5;
            gsap.set(imgs[i], { xPercent: c * -10 });
          });
        }
        lastX = x;
      };

      const [drag] = Draggable.create(track, {
        type: "x",
        inertia: true,
        bounds: { minX: maxX(), maxX: 0 },
        edgeResistance: 0.82,
        dragClickables: true,
        allowNativeTouchScrolling: true,
        zIndexBoost: false,
        cursor: "grab",
        activeCursor: "grabbing",
        onPress: () => {
          moved.current = false;
        },
        onDragStart: () => {
          moved.current = true;
          el.classList.add("is-dragging");
        },
        onDrag: update,
        onThrowUpdate: update,
        onRelease: () => el.classList.remove("is-dragging"),
        onThrowComplete: update,
      });

      const refreshBounds = () => {
        drag.applyBounds({ minX: maxX(), maxX: 0 });
        update();
      };
      window.addEventListener("resize", refreshBounds);
      /* as imagens carregam depois — a largura do trilho muda */
      imgs.forEach((im) => (im as HTMLImageElement).complete || im.addEventListener("load", refreshBounds, { once: true }));
      update();

      /* setas do teclado / botões */
      const nudge = (dir: number) => {
        const x = Number(gsap.getProperty(track, "x")) || 0;
        const step = viewport.clientWidth * 0.6;
        gsap.to(track, {
          x: gsap.utils.clamp(maxX(), 0, x - dir * step),
          duration: 1,
          ease: "apple",
          onUpdate: update,
          onComplete: () => drag.update(),
        });
      };
      el.querySelectorAll<HTMLElement>("[data-nudge]").forEach((b) =>
        b.addEventListener("click", () => nudge(Number(b.dataset.nudge))),
      );

      if (!reduce) {
        gsap.from(".at__head > *", {
          y: 40,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 1.1,
          ease: "apple",
          scrollTrigger: { trigger: el, start: "top 78%" },
        });
        gsap.from(frames, {
          xPercent: 40,
          autoAlpha: 0,
          clipPath: "inset(0% 0% 0% 100%)",
          stagger: 0.08,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: viewport, start: "top 85%" },
        });
        /* dica: o trilho dá uma "puxadinha" para mostrar que arrasta */
        ScrollTrigger.create({
          trigger: viewport,
          start: "top 60%",
          once: true,
          onEnter: () =>
            gsap.fromTo(
              track,
              { x: 0 },
              { x: -Math.min(90, -maxX()), duration: 0.9, ease: "power2.inOut", yoyo: true, repeat: 1, delay: 1.2, onUpdate: update, onComplete: () => drag.update() },
            ),
        });
      }

      /* cursor "Arraste" só no mouse */
      if (isFinePointer()) viewport.dataset.cursor = "Arraste";

      return () => {
        drag.kill();
        window.removeEventListener("resize", refreshBounds);
      };
    },
    { scope: root },
  );

  return (
    <section className="at" ref={root} aria-label="Peças do ateliê">
      <div className="container at__head">
        <div>
          <p className="eyebrow eyebrow--rose">Direto do ateliê · {SITE.handle}</p>
          <h2 className="section-title">
            Peças que já <em>contam histórias</em>
          </h2>
        </div>
        <div className="at__meta">
          <p className="at__hint">
            <DragIcon width={18} height={18} /> Arraste para o lado
          </p>
          <div className="at__nav">
            <span className="at__count">
              <b>01</b> / {String(PIECES.length).padStart(2, "0")}
            </span>
            <span className="at__bar">
              <span className="at__bar-fill" />
            </span>
            <button className="icon-btn" data-nudge="-1" aria-label="Peças anteriores">
              <ArrowLeft width={16} height={16} />
            </button>
            <button className="icon-btn" data-nudge="1" aria-label="Próximas peças">
              <ArrowRight width={16} height={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="at__viewport">
        <ul className="at__track">
          {PIECES.map((p, i) => (
            <li key={p.src} className="at__frame" style={{ "--ar": `${p.w} / ${p.h}` } as React.CSSProperties}>
              <button
                className="at__btn"
                aria-label={`Ver ${p.name}`}
                onClick={(e) => {
                  if (moved.current) return;
                  const media = (e.currentTarget as HTMLElement).querySelector<HTMLElement>(".at__img");
                  openQuickView(p.productId, media);
                }}
              >
                <span className="at__img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.src} alt={`${p.name} — ${p.meta}`} width={p.w} height={p.h} loading="lazy" draggable={false} />
                </span>
                <span className="at__cap glass">
                  <span className="at__num">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <b>{p.name}</b>
                    <small>{p.meta}</small>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
