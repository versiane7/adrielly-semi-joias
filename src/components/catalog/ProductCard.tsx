"use client";

import { useEffect, useRef, useState } from "react";

import { useCart } from "@/components/cart/CartProvider";
import { ArrowUpRight, PlusIcon } from "@/components/ui/Icons";
import { CATEGORIES, INSTALLMENTS, installment, type Product } from "@/data/products";
import { formatBRL } from "@/data/site";
import { flyToCart } from "@/lib/flyToCart";
import { gsap } from "@/lib/gsap";
import { isFinePointer } from "@/lib/motion";

interface Props {
  product: Product;
  hidden: boolean;
  order: number;
}

/** Seletor de variação: bolinhas de cor ou chips de texto (aro). */
export function VariantPicker({
  product,
  value,
  onChange,
  disabled,
}: {
  product: Product;
  value: number;
  onChange: (i: number) => void;
  disabled?: boolean;
}) {
  if (product.variants.length < 2) return null;
  const chips = !product.variants[0].swatch;
  return (
    <div className={chips ? "pc__sizes" : "pc__swatches"} role="radiogroup" aria-label={product.optionLabel ?? "Opção"}>
      {product.variants.map((v, i) => (
        <button
          key={v.id}
          role="radio"
          aria-checked={i === value}
          aria-label={`${product.optionLabel ?? "Opção"} ${v.label}`}
          title={v.label}
          className={chips ? "pc__size" : "pc__sw"}
          style={v.swatch ? ({ "--sw": v.swatch } as React.CSSProperties) : undefined}
          onClick={() => onChange(i)}
          tabIndex={disabled ? -1 : 0}
        >
          {chips ? v.label : null}
        </button>
      ))}
    </div>
  );
}

export function ProductCard({ product, hidden, order }: Props) {
  const [vi, setVi] = useState(0);
  const media = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const first = useRef(true);
  const { add, getCartTarget, notify, openQuickView } = useCart();
  const variant = product.variants[vi];
  const cat = CATEGORIES.find((c) => c.id === product.category);

  /* troca de variação com imagem diferente: a foto nova desliza para dentro */
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (img.current && product.variants.some((v) => v.image !== product.variants[0].image)) {
      gsap.fromTo(img.current, { xPercent: 8, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.7, ease: "apple" });
    }
  }, [vi, product.variants]);

  /* inclinação 3D + reflexo seguindo o mouse */
  useEffect(() => {
    const el = media.current;
    if (!el || !isFinePointer()) return;
    const inner = el.querySelector<HTMLElement>(".pc__tilt");
    if (!inner) return;
    const rx = gsap.quickTo(inner, "rotationX", { duration: 0.7, ease: "power3.out" });
    const ry = gsap.quickTo(inner, "rotationY", { duration: 0.7, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      ry(x * 8);
      rx(-y * 6);
      el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
      el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const onAdd = () => {
    flyToCart(media.current, getCartTarget(), () => {
      add(product.id, variant.id);
      notify(`${product.name}${product.variants.length > 1 ? ` (${product.optionLabel ?? ""} ${variant.label})` : ""} na sacola`);
    });
  };

  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  return (
    <article className={`pc${hidden ? " is-hidden" : ""}`} style={{ order }} data-flip-id={product.id} aria-hidden={hidden}>
      <div className="pc__media" ref={media} data-cursor="Ver" onClick={() => openQuickView(product.id, media.current)}>
        <div className="pc__tilt">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={img} src={variant.image} alt={`${product.name} — ${product.metal}`} loading="lazy" draggable={false} />
        </div>
        <span className="pc__glare" aria-hidden />
        {(product.badge || discount > 0) && (
          <span className="pc__badges">
            {product.badge && <span className="pc__badge">{product.badge}</span>}
            {discount > 0 && <span className="pc__badge pc__badge--off">-{discount}%</span>}
          </span>
        )}
        <button
          className="pc__quick"
          onClick={(e) => {
            e.stopPropagation();
            openQuickView(product.id, media.current);
          }}
          aria-label={`Ver detalhes de ${product.name}`}
          tabIndex={hidden ? -1 : 0}
        >
          <ArrowUpRight width={16} height={16} />
        </button>
      </div>

      <div className="pc__body">
        <p className="pc__meta">
          {product.metal} <span>·</span> {cat?.short}
        </p>
        <h3 className="pc__name">{product.name}</h3>

        <VariantPicker product={product} value={vi} onChange={setVi} disabled={hidden} />

        <div className="pc__foot">
          <div className="pc__price">
            {product.oldPrice && <s>{formatBRL(product.oldPrice)}</s>}
            <strong>{formatBRL(product.price)}</strong>
            <small>
              ou {INSTALLMENTS}x de {formatBRL(installment(product.price))}
            </small>
          </div>
          <button className="pc__add" onClick={onAdd} aria-label={`Adicionar ${product.name} à sacola`} tabIndex={hidden ? -1 : 0}>
            <PlusIcon width={18} height={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
