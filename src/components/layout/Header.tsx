"use client";

import { useEffect, useRef, useState } from "react";

import { Logo } from "@/components/brand/Logo";
import { useCart } from "@/components/cart/CartProvider";
import { lockScroll, scrollToTarget } from "@/components/effects/SmoothScroll";
import { BagIcon, CloseIcon, DiamondIcon, InstagramIcon, MenuIcon, Spark, WhatsAppIcon } from "@/components/ui/Icons";
import { HELLO, NAV, SITE, waLink } from "@/data/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden>{children}</span>
    </span>
  );
}

/** Contador da sacola com dígitos que rolam ao mudar. */
function CartCount({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || prev.current === value) return;
    const dir = value > prev.current ? 1 : -1;
    prev.current = value;
    gsap.fromTo(el, { yPercent: 70 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: "back.out(2)" });
  }, [value]);
  return (
    <span className="cart-pill__count" ref={ref}>
      {String(value).padStart(2, "0")}
    </span>
  );
}

export function Header() {
  const root = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [current, setCurrent] = useState<string>(NAV[0].href);
  const { count, open, registerCartTarget } = useCart();

  /* Esconde ao descer, volta ao subir; vira vidro depois do topo. */
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const y = self.scroll();
          el.classList.toggle("is-scrolled", y > 40);
          const hidden = self.direction === 1 && y > 520;
          el.classList.toggle("is-hidden", hidden);
          document.documentElement.classList.toggle("hdr-hidden", hidden);
        },
      });
      /* scroll spy: o sublinhado rosé acompanha a seção visível */
      NAV.forEach((n) => {
        const target = document.querySelector(n.href);
        if (!target) return;
        ScrollTrigger.create({
          trigger: target,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setCurrent(n.href),
        });
      });

      gsap.from(".hdr__bar > *, .hdr__top", {
        y: -24,
        autoAlpha: 0,
        duration: 1.1,
        stagger: 0.08,
        ease: "apple",
        delay: 0.2,
      });
    },
    { scope: root },
  );

  /* Menu em tela cheia: painel desce como uma cortina e os links sobem. */
  useGSAP(
    () => {
      const m = menuRef.current;
      if (!m) return;
      menuTl.current = gsap
        .timeline({ paused: true, defaults: { ease: "expo.inOut" } })
        .set(m, { visibility: "visible" })
        .fromTo(m, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9 })
        .from(".menu__link .roll", { yPercent: 120, duration: 0.9, stagger: 0.05, ease: "apple" }, 0.35)
        .from(".menu__idx", { autoAlpha: 0, x: -10, duration: 0.5, stagger: 0.05 }, 0.5)
        .from(".menu__foot > *", { autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.06, ease: "apple" }, 0.6)
        .from(".menu__gem", { rotation: -30, scale: 0.7, autoAlpha: 0, duration: 1.4, ease: "apple" }, 0.2);
    },
    { scope: menuRef },
  );

  useEffect(() => {
    const tl = menuTl.current;
    if (!tl) return;
    if (menuOpen) {
      lockScroll(true);
      tl.timeScale(1).play();
    } else {
      tl.timeScale(1.6).reverse();
      lockScroll(false);
    }
  }, [menuOpen]);

  const go = (href: string) => {
    setMenuOpen(false);
    window.setTimeout(() => scrollToTarget(href), menuOpen ? 450 : 0);
  };

  return (
    <>
      <header className="hdr" ref={root}>
        <div className="hdr__top">
          <div className="hdr__top-inner">
            <span>Coleção exclusiva</span>
            <Spark className="hdr__spark" />
            <span>Prata 925</span>
            <span className="hdr__top-hide">
              <Spark className="hdr__spark" />
            </span>
            <span className="hdr__top-hide">Hipoalergênicas com garantia</span>
            <span className="hdr__top-right">
              <a className="hdr__top-hide" href={SITE.instagram} target="_blank" rel="noopener noreferrer">
                {SITE.handle}
              </a>
              <a className="hdr__appt" href={waLink(`${HELLO} Quero agendar um horário.`)} target="_blank" rel="noopener noreferrer">
                Agendar horário
              </a>
            </span>
          </div>
        </div>

        <div className="hdr__bar">
          <div className="hdr__left">
            <button className="hdr__menu" onClick={() => setMenuOpen(true)} aria-label="Abrir menu" aria-expanded={menuOpen}>
              <MenuIcon width={24} height={24} />
            </button>
            <a
              className="hdr__logo"
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                go("#inicio");
              }}
              aria-label="Adrielly Semijoias — início"
            >
              <Logo />
            </a>
          </div>

          <nav className="hdr__nav" aria-label="Principal">
            {NAV.slice(0, 6).map((n) => (
              <a
                key={n.href}
                href={n.href}
                className={current === n.href ? "is-active" : undefined}
                aria-current={current === n.href ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(n.href);
                }}
              >
                <Roll>{n.label}</Roll>
              </a>
            ))}
          </nav>

          <div className="hdr__right">
            <a className="hdr__icon" href={waLink(HELLO)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <WhatsAppIcon width={19} height={19} />
            </a>
            <a className="hdr__icon hdr__icon--ig" href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <InstagramIcon width={19} height={19} />
            </a>
            <button className="cart-pill" ref={registerCartTarget} onClick={open} aria-label={`Abrir sacola, ${count} itens`}>
              <BagIcon width={19} height={19} />
              <span className="cart-pill__mask">
                <CartCount value={count} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="menu" ref={menuRef} role="dialog" aria-modal="true" aria-label="Menu" aria-hidden={!menuOpen}>
        <div className="menu__gem" aria-hidden>
          <DiamondIcon />
        </div>
        <div className="menu__head">
          <Logo className="menu__logo" />
          <button className="menu__close" onClick={() => setMenuOpen(false)} aria-label="Fechar menu" tabIndex={menuOpen ? 0 : -1}>
            <CloseIcon width={24} height={24} />
          </button>
        </div>
        <nav className="menu__nav" aria-label="Menu">
          {NAV.map((n, i) => (
            <a
              key={n.href}
              href={n.href}
              className="menu__link"
              tabIndex={menuOpen ? 0 : -1}
              onClick={(e) => {
                e.preventDefault();
                go(n.href);
              }}
            >
              <span className="menu__idx">0{i + 1}</span>
              <Roll>{n.label}</Roll>
            </a>
          ))}
        </nav>
        <div className="menu__foot">
          <a className="btn btn--wa" href={waLink(HELLO)} target="_blank" rel="noopener noreferrer" tabIndex={menuOpen ? 0 : -1}>
            <WhatsAppIcon /> {SITE.phoneLabel}
          </a>
          <a className="menu__ig" href={SITE.instagram} target="_blank" rel="noopener noreferrer" tabIndex={menuOpen ? 0 : -1}>
            <InstagramIcon /> {SITE.handle}
          </a>
          <p>{SITE.tagline}</p>
        </div>
      </div>
    </>
  );
}
