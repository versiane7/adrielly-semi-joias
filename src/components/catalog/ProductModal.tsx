"use client";

import { useEffect, useRef, useState } from "react";

import { useCart } from "@/components/cart/CartProvider";
import { lockScroll } from "@/components/effects/SmoothScroll";
import { VariantPicker } from "@/components/catalog/ProductCard";
import { CloseIcon, GiftIcon, LeafShieldIcon, MinusIcon, PlusIcon, ShieldIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { CATEGORIES, INSTALLMENTS, installment, productById } from "@/data/products";
import { formatBRL, waLink } from "@/data/site";
import { flyToCart } from "@/lib/flyToCart";
import { Flip, gsap } from "@/lib/gsap";
import { MOBILE_QUERY, prefersReducedMotion } from "@/lib/motion";

/**
 * Detalhe do produto. A imagem "sai" do card e voa até o modal (Flip.fit
 * com getVars: a mídia nasce encaixada no retângulo do card e se expande
 * até o lugar dela). No celular o painel vira uma folha que sobe do rodapé.
 */
export function ProductModal() {
  const { quickView, closeQuickView, add, getCartTarget, notify } = useCart();
  const product = quickView ? productById(quickView.productId) : undefined;

  if (!product || !quickView) return null;
  return (
    <ModalInner
      key={product.id}
      productId={product.id}
      source={quickView.source}
      onClose={closeQuickView}
      add={add}
      getCartTarget={getCartTarget}
      notify={notify}
    />
  );
}

interface InnerProps {
  productId: string;
  source: HTMLElement | null;
  onClose: () => void;
  add: (p: string, v: string, q?: number) => void;
  getCartTarget: () => HTMLElement | null;
  notify: (t: string) => void;
}

function ModalInner({ productId, source, onClose, add, getCartTarget, notify }: InnerProps) {
  const product = productById(productId)!;
  const [vi, setVi] = useState(0);
  const [qty, setQty] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const closeRef = useRef<() => void>(() => {});
  const variant = product.variants[vi];
  const cat = CATEGORIES.find((c) => c.id === product.category);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const m = media.current;
    const mobile = window.matchMedia(MOBILE_QUERY).matches;
    const tl = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete: () => {
        if (source) gsap.set(source, { autoAlpha: 1 });
        onClose();
      },
    });
    tl.to(".pm__info > *, .pm__close", { autoAlpha: 0, y: 12, duration: 0.25, stagger: 0.015 }, 0);
    if (m && source?.isConnected && !prefersReducedMotion()) {
      // a mídia volta para dentro do card e o painel se dissolve
      tl.add(Flip.fit(m, source, { scale: true, duration: 0.7, ease: "expo.inOut" }) as gsap.core.Tween, 0.05);
      tl.to(".pm__sheet", { autoAlpha: 0, duration: 0.4 }, 0.1);
    } else if (mobile) {
      tl.to(".pm__panel", { yPercent: 100, duration: 0.6 }, 0.1);
    } else {
      tl.to(".pm__panel", { autoAlpha: 0, duration: 0.45 }, 0.25);
    }
    tl.to(".pm__backdrop", { autoAlpha: 0, duration: 0.4 }, 0.3);
  };

  useEffect(() => {
    const el = root.current;
    const m = media.current;
    if (!el || !m) return;
    lockScroll(true);
    const reduce = prefersReducedMotion();
    const mobile = window.matchMedia(MOBILE_QUERY).matches;

    // contexto próprio: no StrictMode (dev) o efeito roda duas vezes e o
    // revert devolve tudo ao estado original antes da segunda montagem
    const ctx = gsap.context(() => {}, el);
    ctx.add(() => {
      /* mede o encaixe no card ANTES de mexer no painel */
      const fly = source && !reduce && source.isConnected;
      const fit = fly ? (Flip.fit(m, source, { scale: true, getVars: true }) as gsap.TweenVars) : null;

      const tl = gsap.timeline({ defaults: { ease: "apple" } });
      tl.fromTo(".pm__backdrop", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0);
      if (fit && source) {
        // no voo a mídia sai do card; o painel só aparece por trás dela
        tl.from(m, { ...fit, duration: 0.95, ease: "expo.inOut" }, 0);
        tl.fromTo(".pm__sheet", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.55, ease: "power2.out" }, 0.2);
        tl.fromTo(".pm__close", { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.5 }, 0.5);
        gsap.set(source, { autoAlpha: 0 });
      } else if (mobile) {
        tl.fromTo(".pm__panel", { yPercent: 100 }, { yPercent: 0, duration: 0.8 }, 0);
      } else {
        tl.fromTo(".pm__panel", { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.7 }, 0);
      }
      tl.from(".pm__info > *", { y: 26, autoAlpha: 0, stagger: 0.05, duration: 0.8 }, 0.3);
    });

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", onKey);
    (el.querySelector(".pm__close") as HTMLElement | null)?.focus({ preventScroll: true });

    return () => {
      ctx.revert();
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      if (source) gsap.set(source, { autoAlpha: 1 });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    closeRef.current = close;
  });

  const onAdd = () => {
    flyToCart(media.current, getCartTarget(), () => {
      add(product.id, variant.id, qty);
      notify(`${qty}x ${product.name} na sacola`);
    });
  };

  const buyNow = waLink(
    `Olá, Adrielly! ✨ Tenho interesse no(a) *${product.name}* (${product.metal}${product.variants.length > 1 ? ` · ${product.optionLabel ?? "Opção"} ${variant.label}` : ""}) — ${qty} un. Pode me passar disponibilidade e condições?`,
  );

  return (
    <div className="pm" ref={root} role="dialog" aria-modal="true" aria-label={product.name}>
      <div className="pm__backdrop" onClick={close} />
      <div className="pm__panel" data-lenis-prevent>
        <span className="pm__sheet" aria-hidden />
        <button className="pm__close" onClick={close} aria-label="Fechar">
          <CloseIcon />
        </button>
        <span className="pm__grab" aria-hidden />

        <div className="pm__media" ref={media}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={variant.id} src={variant.image} alt={`${product.name} ${variant.label}`} />
        </div>

        <div className="pm__info">
          <p className="pm__meta">
            {product.metal} · {cat?.label}
          </p>
          <h3 className="pm__name">{product.name}</h3>
          <p className="pm__tag">{product.tagline}</p>

          <div className="pm__price">
            {product.oldPrice && <s>{formatBRL(product.oldPrice)}</s>}
            <strong>{formatBRL(product.price)}</strong>
            <span>
              ou {INSTALLMENTS}x de {formatBRL(installment(product.price))} sem juros*
            </span>
          </div>

          {product.variants.length > 1 && (
            <div className="pm__colors">
              <span>
                {product.optionLabel ?? "Opção"}: <b>{variant.label}</b>
                {product.optionLabel === "Aro" && <small> · não sabe o seu? A gente te ajuda a medir.</small>}
              </span>
              <VariantPicker product={product} value={vi} onChange={setVi} />
            </div>
          )}

          <dl className="pm__specs">
            {product.specs.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>

          <div className="pm__buy">
            <div className="qty" aria-label="Quantidade">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Diminuir">
                <MinusIcon width={16} height={16} />
              </button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Aumentar">
                <PlusIcon width={16} height={16} />
              </button>
            </div>
            <button className="btn btn--metal pm__add" onClick={onAdd}>
              <PlusIcon width={18} height={18} /> Adicionar à sacola
            </button>
          </div>
          <a className="btn btn--wa btn--block" href={buyNow} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon /> Comprar agora pelo WhatsApp
          </a>

          <ul className="pm__perks">
            <li>
              <ShieldIcon width={18} height={18} /> Garantia em todas as peças
            </li>
            <li>
              <LeafShieldIcon width={18} height={18} /> Hipoalergênica
            </li>
            <li>
              <GiftIcon width={18} height={18} /> Embalagem para presente
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
