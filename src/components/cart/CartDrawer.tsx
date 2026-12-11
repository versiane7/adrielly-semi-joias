"use client";

import { useEffect, useRef, useState } from "react";

import { useCart } from "@/components/cart/CartProvider";
import { lockScroll, scrollToTarget } from "@/components/effects/SmoothScroll";
import { CloseIcon, DiamondIcon, MinusIcon, PlusIcon, TrashIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { formatBRL } from "@/data/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { MOBILE_QUERY } from "@/lib/motion";

const DELIVERY = ["Retirar na loja", "Entrega na minha cidade", "Envio pelos Correios"];
const PAYMENT = ["Pix", "Cartão de crédito", "Cartão de débito"];

/** Valor que "rola" até o novo total. */
function AnimatedTotal({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obj = { v: shown.current };
    const t = gsap.to(obj, {
      v: value,
      duration: 0.8,
      ease: "power3.out",
      onUpdate: () => {
        el.textContent = formatBRL(obj.v);
      },
    });
    shown.current = value;
    return () => {
      t.kill();
    };
  }, [value]);
  return <span ref={ref}>{formatBRL(value)}</span>;
}

export function CartDrawer() {
  const { isOpen, close, lines, setQty, remove, subtotal, count, checkoutUrl, clear } = useCart();
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [name, setName] = useState("");
  const [delivery, setDelivery] = useState(DELIVERY[0]);
  const [payment, setPayment] = useState(PAYMENT[0]);
  const [note, setNote] = useState("");

  useGSAP(
    () => {
      const mobile = window.matchMedia(MOBILE_QUERY).matches;
      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: "expo.out" } })
        .set(root.current, { visibility: "visible" })
        .fromTo(".cd__backdrop", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "power2.out" }, 0)
        .fromTo(
          ".cd__panel",
          mobile ? { yPercent: 100, xPercent: 0 } : { xPercent: 100, yPercent: 0 },
          { xPercent: 0, yPercent: 0, duration: 0.8 },
          0,
        )
        .from(".cd__head > *, .cd__body", { y: 24, autoAlpha: 0, stagger: 0.05, duration: 0.6 }, 0.2);
    },
    { scope: root },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (isOpen) {
      lockScroll(true);
      t.timeScale(1).play();
      gsap.from(".cd__line", { x: 40, autoAlpha: 0, stagger: 0.06, duration: 0.6, ease: "apple", delay: 0.25 });
    } else if (t.progress() > 0) {
      t.timeScale(1.8).reverse();
      lockScroll(false);
    }
    const onKey = (e: KeyboardEvent) => isOpen && e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  const removeLine = (key: string, el: HTMLElement | null) => {
    if (!el) return remove(key);
    gsap.to(el, {
      x: 60,
      autoAlpha: 0,
      height: 0,
      paddingTop: 0,
      paddingBottom: 0,
      marginTop: 0,
      duration: 0.45,
      ease: "power3.in",
      onComplete: () => remove(key),
    });
  };

  const url = checkoutUrl({ name: name.trim(), delivery, payment, note: note.trim() });

  return (
    <div className="cd" ref={root} aria-hidden={!isOpen}>
      <div className="cd__backdrop" onClick={close} />
      <aside className="cd__panel" role="dialog" aria-modal="true" aria-label="Sacola">
        <span className="pm__grab" aria-hidden />
        <header className="cd__head">
          <div>
            <p className="eyebrow eyebrow--rose">Seu pedido</p>
            <h2 className="cd__title display">
              Sacola <sup>{String(count).padStart(2, "0")}</sup>
            </h2>
          </div>
          <button className="pm__close cd__close" onClick={close} aria-label="Fechar sacola" tabIndex={isOpen ? 0 : -1}>
            <CloseIcon />
          </button>
        </header>

        <div className="cd__body" data-lenis-prevent>
          {lines.length === 0 ? (
            <div className="cd__empty">
              <DiamondIcon className="cd__empty-ring" />
              <p className="cd__empty-title">Sua sacola está vazia</p>
              <p>Que tal começar pelo Anel Flor Cravejado, o mais desejado da casa?</p>
              <button
                className="btn btn--metal"
                tabIndex={isOpen ? 0 : -1}
                onClick={() => {
                  close();
                  window.setTimeout(() => scrollToTarget("#catalogo"), 400);
                }}
              >
                Explorar coleção
              </button>
            </div>
          ) : (
            <>
              <ul className="cd__lines">
                {lines.map((l) => (
                  <li className="cd__line" key={l.key} id={`line-${l.key.replace(":", "-")}`}>
                    <span className="cd__thumb">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.variant.image} alt="" loading="lazy" />
                    </span>
                    <div className="cd__info">
                      <p className="cd__name">{l.product.name}</p>
                      <p className="cd__var">
                        {l.product.metal}
                        {l.product.variants.length > 1 && ` · ${l.product.optionLabel ?? "Opção"} ${l.variant.label}`}
                      </p>
                      <div className="cd__row">
                        <div className="qty qty--sm">
                          <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Diminuir">
                            <MinusIcon width={14} height={14} />
                          </button>
                          <span>{l.qty}</span>
                          <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Aumentar">
                            <PlusIcon width={14} height={14} />
                          </button>
                        </div>
                        <strong>{formatBRL(l.total)}</strong>
                      </div>
                    </div>
                    <button
                      className="cd__remove"
                      aria-label={`Remover ${l.product.name}`}
                      onClick={(e) => removeLine(l.key, (e.currentTarget as HTMLElement).closest("li"))}
                    >
                      <TrashIcon width={16} height={16} />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="cd__form">
                <label>
                  <span>Seu nome</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Como podemos te chamar?" autoComplete="given-name" />
                </label>
                <div className="cd__two">
                  <label>
                    <span>Entrega</span>
                    <select value={delivery} onChange={(e) => setDelivery(e.target.value)}>
                      {DELIVERY.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Pagamento</span>
                    <select value={payment} onChange={(e) => setPayment(e.target.value)}>
                      {PAYMENT.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  <span>Observação</span>
                  <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex.: inicial “M”, frase para gravação, presente…" />
                </label>
              </div>
            </>
          )}
        </div>

        {lines.length > 0 && (
          <footer className="cd__foot">
            <div className="cd__total">
              <span>Total estimado</span>
              <strong>
                <AnimatedTotal value={subtotal} />
              </strong>
            </div>
            <a className="btn btn--wa btn--block cd__checkout" href={url} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> Finalizar pelo WhatsApp
            </a>
            <button className="cd__clear" onClick={clear}>
              Esvaziar sacola
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}
