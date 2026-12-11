"use client";

import { useRef, useState } from "react";

import { scrollToTarget } from "@/components/effects/SmoothScroll";
import { ArrowRight, Spark } from "@/components/ui/Icons";
import { gsap, Observer, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { isFinePointer, prefersReducedMotion } from "@/lib/motion";

/* ────────────────────────────────────────────────────────────
   Ajustes do hero
   ──────────────────────────────────────────────────────────── */
const AUTOPLAY = 6.5; // s por slide
/** seletor do destino da imagem: a moldura da peça em destaque */
export const TRAVEL_TARGET = "[data-travel-target]";

interface Slide {
  id: string;
  eyebrow: string;
  title: [string, string];
  sub: string;
  image: string;
  alt: string;
  /** enquadramento da foto em tela cheia (desktop / celular) */
  pos: string;
  posMobile: string;
}

const SLIDES: Slide[] = [
  {
    id: "flor",
    eyebrow: "Coleção exclusiva",
    title: ["Elegância", "Atemporal"],
    sub: "Semijoias premium em Prata 925, hipoalergênicas e com garantia. Cada peça escolhida a dedo para contar a sua história.",
    image: "/images/hero/anel-flor.webp",
    alt: "Anel de prata cravejado de zircônias em formato de flor sobre fundo preto",
    pos: "58% 50%",
    posMobile: "60% 50%",
  },
  {
    id: "solitario",
    eyebrow: "Para o grande sim",
    title: ["Um brilho", "Eterno"],
    sub: "Solitários e meia-alianças para pedidos inesquecíveis — entregues na caixa Adrielly, prontos para emocionar.",
    image: "/images/hero/anel-solitario.webp",
    alt: "Anel solitário com halo de zircônias refletindo sobre superfície preta",
    pos: "50% 58%",
    posMobile: "50% 58%",
  },
  {
    id: "filigrana",
    eyebrow: "Banho de ouro 18k",
    title: ["Ouro que", "Encanta"],
    sub: "Brilho dourado reforçado, acabamento de joalheria e o conforto de quem pode usar o dia inteiro.",
    image: "/images/hero/filigrana.webp",
    alt: "Anel dourado em filigrana apoiado sobre pedras escuras",
    pos: "56% 50%",
    posMobile: "56% 50%",
  },
  {
    id: "aliancas",
    eyebrow: "Personalizadas",
    title: ["Feitas para", "Vocês"],
    sub: "Alianças com frase gravada, iniciais e pingentes sob medida. A sua história, lapidada em prata.",
    image: "/images/hero/aliancas-brasa.webp",
    alt: "Par de alianças cravejadas sobre brasas com faíscas",
    pos: "60% 50%",
    posMobile: "64% 50%",
  },
];

const N = SLIDES.length;
const mod = (i: number) => ((i % N) + N) % N;
const pad = (i: number) => String(i + 1).padStart(2, "0");

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const index = useRef(0);
  const goRef = useRef<(dir: number, to?: number) => void>(() => {});

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const reduce = prefersReducedMotion();

      const media = q<HTMLElement>(".hero__media")[0];
      const shots = q<HTMLElement>(".hero__shot");
      const texts = q<HTMLElement>(".hero__text");
      const bar = q<HTMLElement>(".hero__progress-fill")[0];

      const parts = (i: number) => ({
        shot: shots[i],
        img: shots[i].querySelector<HTMLElement>("img")!,
        lines: texts[i].querySelectorAll<HTMLElement>(".hero__line > span"),
        fades: texts[i].querySelectorAll<HTMLElement>(".hero__fade"),
      });

      shots.forEach((s, i) => gsap.set(s, { autoAlpha: i === 0 ? 1 : 0 }));
      texts.forEach((t, i) => gsap.set(t, { autoAlpha: i === 0 ? 1 : 0 }));

      if (reduce) {
        document.documentElement.classList.add("no-travel");
        goRef.current = (dir, to) => {
          const target = to ?? mod(index.current + dir);
          [shots, texts].forEach((g) => g.forEach((n, i) => gsap.set(n, { autoAlpha: i === target ? 1 : 0 })));
          index.current = target;
          setActive(target);
        };
        return () => document.documentElement.classList.remove("no-travel");
      }

      /* ── troca de slide: a foto nova "acende" por cima com um leve zoom,
         o texto sai subindo e o novo nasce de baixo da máscara ── */
      const show = (i: number, tl: gsap.core.Timeline, at: number) => {
        const p = parts(i);
        tl.set(p.shot, { zIndex: 2 }, at)
          .fromTo(p.shot, { autoAlpha: 0, clipPath: "inset(0 0 0 100%)" }, { autoAlpha: 1, clipPath: "inset(0 0 0 0%)", duration: 1.4, ease: "expo.inOut" }, at)
          .fromTo(p.img, { scale: 1.18, xPercent: 4 }, { scale: 1.04, xPercent: 0, duration: 2.2, ease: "apple" }, at)
          .set(texts[i], { autoAlpha: 1 }, at + 0.35)
          .fromTo(p.lines, { yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: 0.1, ease: "apple" }, at + 0.4)
          .fromTo(p.fades, { autoAlpha: 0, y: 16, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.9, stagger: 0.08 }, at + 0.6);
      };

      const hide = (i: number, tl: gsap.core.Timeline) => {
        const p = parts(i);
        tl.set(p.shot, { zIndex: 1 }, 0)
          .to(p.img, { scale: 1.1, xPercent: -3, duration: 1.4, ease: "expo.inOut" }, 0)
          .to(p.lines, { yPercent: -115, duration: 0.6, stagger: 0.05, ease: "power3.in" }, 0)
          .to(p.fades, { autoAlpha: 0, y: -10, duration: 0.4 }, 0)
          .set(texts[i], { autoAlpha: 0 }, 0.7)
          .set(p.shot, { autoAlpha: 0 }, 1.45);
      };

      let current: gsap.core.Timeline | null = null;
      let timer: gsap.core.Tween | null = null;
      let visible = true;
      let parked = false; // a imagem já desceu para a seção de baixo

      const startTimer = () => {
        timer?.kill();
        timer = gsap.fromTo(bar, { scaleY: 0 }, { scaleY: 1, duration: AUTOPLAY, ease: "none", onComplete: () => goRef.current(1) });
        if (!visible || parked || document.hidden) timer.pause();
      };

      goRef.current = (dir: number, to?: number) => {
        const from = index.current;
        const target = to ?? mod(from + dir);
        if (target === from) return;
        current?.progress(1);
        index.current = target;
        setActive(target);
        const tl = gsap.timeline();
        current = tl;
        hide(from, tl);
        show(target, tl, 0);
        startTimer();
      };

      /* ── entrada ── */
      const ui = q<HTMLElement>(".hero__ui");
      gsap.set(ui, { autoAlpha: 0, y: 20 });
      {
        const p = parts(0);
        gsap.set(p.lines, { yPercent: 115 });
        gsap.set(p.fades, { autoAlpha: 0 });
        const tl = gsap.timeline({ delay: 0.15 });
        tl.fromTo(media, { clipPath: "inset(12% 0% 12% 38%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "expo.inOut" }, 0)
          .fromTo(p.img, { scale: 1.35 }, { scale: 1.04, duration: 2.6, ease: "apple" }, 0)
          .fromTo(p.lines, { yPercent: 115 }, { yPercent: 0, duration: 1.3, stagger: 0.12, ease: "apple" }, 0.9)
          .fromTo(p.fades, { autoAlpha: 0, y: 16, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1, stagger: 0.1 }, 1.1)
          .to(ui, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.07, ease: "apple" }, 1.3)
          .set(media, { clearProps: "clipPath" })
          .add(startTimer, 1.8);
      }

      /* ── a imagem do hero desce acompanhando a página ──
         A moldura é posicionada pelo CENTRO (xPercent/yPercent -50). O centro
         anda em linha reta do meio do hero até o meio da moldura de destino,
         com a mesma distância que a página rola — então, na tela, a joia fica
         parada no centro enquanto as seções passam, encolhe até o tamanho da
         moldura e "pousa" nela no fim. */
      const target = document.querySelector<HTMLElement>(TRAVEL_TARGET);
      if (target) {
        const box = () => {
          const h = el.getBoundingClientRect();
          const t = target.getBoundingClientRect();
          return {
            w: el.offsetWidth,
            h: el.offsetHeight,
            tx: t.left - h.left + t.width / 2,
            ty: t.top - h.top + t.height / 2,
            tw: t.width,
            th: t.height,
          };
        };
        let b = box();
        gsap.set(media, { xPercent: -50, yPercent: -50 });

        const travel = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            endTrigger: target,
            end: "center center",
            scrub: 0.9,
            invalidateOnRefresh: true,
            onRefresh: () => (b = box()),
            onUpdate: (self) => {
              const p = self.progress;
              /* ao descer, volta para a primeira joia (a peça em destaque) */
              if (p > 0.18 && !parked) {
                parked = true;
                timer?.pause();
                if (index.current !== 0) goRef.current(1, 0);
                timer?.pause();
              } else if (p < 0.04 && parked) {
                parked = false;
                startTimer();
              }
              el.classList.toggle("is-traveling", p > 0.02 && p < 0.995);
              el.classList.toggle("is-parked", p >= 0.995);
            },
          },
        });

        travel
          .fromTo(media, { x: () => b.w / 2, y: () => b.h / 2 }, { x: () => b.tx, y: () => b.ty, duration: 1 }, 0)
          .fromTo(
            media,
            { width: () => b.w, height: () => b.h, borderRadius: 0 },
            { width: () => b.tw, height: () => b.th, borderRadius: () => Math.max(b.tw, b.th) / 2, duration: 0.62, ease: "power2.inOut" },
            0,
          )
          .fromTo(".hero__veil", { opacity: 1 }, { opacity: 0, duration: 0.3 }, 0)
          .fromTo(".hero__halo", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5 }, 0.25)
          /* enquanto o texto da seção de baixo passa por cima, a joia escurece um pouco */
          .fromTo(".hero__dim", { opacity: 0 }, { opacity: 0.62, duration: 0.25 }, 0.12)
          .to(".hero__dim", { opacity: 0, duration: 0.14 }, 0.84)
          .fromTo(".hero__shots", { scale: 1 }, { scale: 1.12, duration: 0.6, ease: "power1.inOut" }, 0)
          .to(".hero__shots", { scale: 1, duration: 0.4, ease: "power1.out" }, 0.6);
      }

      /* ── o texto e os controles recuam ao rolar ── */
      gsap
        .timeline({
          scrollTrigger: { trigger: el, start: "top top", end: "60% top", scrub: 0.6 },
          defaults: { ease: "none" },
        })
        .to(".hero__copy", { y: -110, autoAlpha: 0 }, 0)
        .to(".hero__pager, .hero__story, .hero__hint", { y: 40, autoAlpha: 0 }, 0);

      /* ── pausa quando sai da tela ou a aba esconde ── */
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          visible = self.isActive;
          if (visible && !parked && !document.hidden) timer?.resume();
          else timer?.pause();
        },
      });
      const onVis = () => (document.hidden ? timer?.pause() : visible && !parked && timer?.resume());
      document.addEventListener("visibilitychange", onVis);

      /* ── arrastar / swipe para trocar ── */
      const obs = Observer.create({
        target: q(".hero__hit")[0],
        type: "touch,pointer",
        dragMinimum: 6,
        tolerance: 36,
        lockAxis: true,
        onLeft: () => !parked && goRef.current(1),
        onRight: () => !parked && goRef.current(-1),
      });

      /* ── parallax do ponteiro (só mouse) ── */
      let onMove: ((e: PointerEvent) => void) | undefined;
      if (isFinePointer()) {
        const px = gsap.quickTo(q(".hero__par")[0], "x", { duration: 1.4, ease: "power3.out" });
        const py = gsap.quickTo(q(".hero__par")[0], "y", { duration: 1.4, ease: "power3.out" });
        onMove = (e: PointerEvent) => {
          if (parked) return;
          px((e.clientX / window.innerWidth - 0.5) * -22);
          py((e.clientY / window.innerHeight - 0.5) * -14);
        };
        el.addEventListener("pointermove", onMove);
      }

      return () => {
        obs.kill();
        timer?.kill();
        document.removeEventListener("visibilitychange", onVis);
        if (onMove) el.removeEventListener("pointermove", onMove);
      };
    },
    { scope: root },
  );

  return (
    <section className="hero" id="inicio" ref={root} aria-roledescription="carrossel" aria-label="Destaques da Adrielly Semijoias">
      <h1 className="sr-only">Adrielly Semijoias — semijoias premium em Prata 925 e banho de ouro 18k, hipoalergênicas e com garantia</h1>

      {/* a moldura que viaja até a peça em destaque */}
      <div className="hero__media" aria-hidden>
        <span className="hero__halo" />
        <div className="hero__clip">
        <div className="hero__par">
          <div className="hero__shots">
            {SLIDES.map((s, i) => (
              <div className="hero__shot" key={s.id} style={{ "--pos": s.pos, "--pos-m": s.posMobile } as React.CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.image}
                  alt=""
                  width={2000}
                  height={1333}
                  fetchPriority={i === 0 ? "high" : "low"}
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>
        <span className="hero__veil" />
        <span className="hero__dim" />
        </div>
      </div>

      <div className="hero__hit" />

      <div className="hero__copy container">
        {SLIDES.map((s, i) => (
          <div className="hero__text" key={s.id} aria-hidden={i !== active}>
            <p className="hero__eyebrow hero__fade">{s.eyebrow}</p>
            <p className="hero__title display">
              <span className="hero__line">
                <span>{s.title[0]}</span>
              </span>
              <span className="hero__line">
                <span className="metal">{s.title[1]}</span>
              </span>
            </p>
            <span className="rule hero__fade" aria-hidden>
              <Spark />
            </span>
            <p className="hero__sub hero__fade">{s.sub}</p>
          </div>
        ))}
        <div className="hero__cta hero__ui">
          <button className="btn" onClick={() => scrollToTarget("#catalogo")}>
            Explorar coleção
          </button>
          <span className="sr-only">{SLIDES[active].alt}</span>
        </div>
      </div>

      <div className="hero__pager hero__ui" role="tablist" aria-label="Escolher destaque">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={i === active}
            aria-label={`${s.eyebrow}: ${s.title.join(" ")}`}
            className={`hero__dot${i === active ? " is-active" : ""}`}
            onClick={() => goRef.current(i > active ? 1 : -1, i)}
          >
            <span>{pad(i)}</span>
            <i />
          </button>
        ))}
        <span className="hero__progress" aria-hidden>
          <span className="hero__progress-fill" />
        </span>
      </div>

      <button className="hero__story hero__ui" onClick={() => scrollToTarget("#colecoes")} data-cursor="Ver">
        <span className="icon-btn" aria-hidden>
          <ArrowRight width={16} height={16} />
        </span>
        <span>Nossa história</span>
      </button>

      <p className="hero__hint hero__ui" aria-hidden>
        <i />
        <span>Role</span>
      </p>
    </section>
  );
}
