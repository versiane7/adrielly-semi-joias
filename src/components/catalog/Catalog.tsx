"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { ProductCard } from "@/components/catalog/ProductCard";
import { FILTER_EVENT } from "@/components/sections/Collections";
import { CloseIcon, SearchIcon } from "@/components/ui/Icons";
import { CATEGORIES, PRODUCTS, type CategoryId } from "@/data/products";
import { Flip, gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

type Filter = CategoryId | "todas";
type Sort = "destaque" | "menor" | "maior";

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export function Catalog() {
  const root = useRef<HTMLElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const [filter, setFilter] = useState<Filter>("todas");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("destaque");

  /** captura as posições ANTES do React mexer no layout */
  const capture = useCallback(() => {
    const cards = root.current?.querySelectorAll(".pc");
    if (cards?.length && !prefersReducedMotion()) flipState.current = Flip.getState(cards);
  }, []);

  const change = useCallback(
    (fn: () => void) => {
      capture();
      fn();
    },
    [capture],
  );

  useEffect(() => {
    const onFilter = (e: Event) => {
      const id = (e as CustomEvent<Filter>).detail;
      change(() => {
        setFilter(id);
        setQuery("");
      });
    };
    window.addEventListener(FILTER_EVENT, onFilter);
    return () => window.removeEventListener(FILTER_EVENT, onFilter);
  }, [change]);

  const order = useMemo(() => {
    const list = [...PRODUCTS];
    if (sort === "menor") list.sort((a, b) => a.price - b.price);
    else if (sort === "maior") list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => (a.featured ?? 99) - (b.featured ?? 99));
    return new Map(list.map((p, i) => [p.id, i]));
  }, [sort]);

  const visible = useMemo(() => {
    const q = norm(query.trim());
    return new Set(
      PRODUCTS.filter((p) => {
        if (filter !== "todas" && p.category !== filter) return false;
        if (!q) return true;
        const cat = CATEGORIES.find((c) => c.id === p.category)?.label ?? "";
        return norm(`${p.name} ${p.metal} ${cat} ${p.quick}`).includes(q);
      }).map((p) => p.id),
    );
  }, [filter, query]);

  /* Flip: cada card vai da posição antiga para a nova; os que somem
     encolhem, os que chegam crescem. Depois, recalcula os ScrollTriggers
     das seções de baixo — a altura do catálogo mudou. */
  useLayoutEffect(() => {
    const state = flipState.current;
    flipState.current = null;
    if (!state) return;
    Flip.from(state, {
      duration: 0.75,
      ease: "apple",
      absolute: true,
      stagger: 0.025,
      scale: false,
      simple: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.86, y: 30 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.7, ease: "apple", delay: 0.1 }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.86, duration: 0.4, ease: "power2.in" }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [visible, order]);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;

      const split = SplitText.create(".cat__title", { type: "chars", charsClass: "cat__char" });
      gsap.from(split.chars, {
        yPercent: 100,
        rotateX: -80,
        autoAlpha: 0,
        stagger: 0.05,
        duration: 1.3,
        ease: "apple",
        transformOrigin: "50% 100%",
        scrollTrigger: { trigger: ".cat__head", start: "top 80%" },
      });
      gsap.from(".cat__tools > *", {
        y: 30,
        autoAlpha: 0,
        stagger: 0.06,
        duration: 0.9,
        ease: "apple",
        scrollTrigger: { trigger: ".cat__head", start: "top 70%" },
      });

      const cards = gsap.utils.toArray<HTMLElement>(".pc", el);
      gsap.set(cards, { y: 70, autoAlpha: 0 });
      ScrollTrigger.batch(cards, {
        start: "top 92%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, stagger: 0.08, duration: 1, ease: "apple", overwrite: true }),
      });
    },
    { scope: root },
  );

  const counts = useMemo(() => {
    const m = new Map<Filter, number>([["todas", PRODUCTS.length]]);
    CATEGORIES.forEach((c) => m.set(c.id, PRODUCTS.filter((p) => p.category === c.id).length));
    return m;
  }, []);

  return (
    <section className="cat" id="catalogo" ref={root} aria-label="Catálogo de produtos">
      <div className="container">
        <header className="cat__head">
          <div className="cat__titles">
            <p className="eyebrow eyebrow--rose">Catálogo online · preços ilustrativos</p>
            <h2 className="cat__title display">Catálogo</h2>
          </div>
          <p className="cat__lead lead">
            Escolha a peça, o aro e adicione à sacola. No fim, a gente fecha tudo com você pelo WhatsApp: disponibilidade, personalização, entrega e pagamento.
          </p>
        </header>

        <div className="cat__tools">
          <div className="cat__chips" role="toolbar" aria-label="Filtrar por categoria">
            {(["todas", ...CATEGORIES.map((c) => c.id)] as Filter[]).map((id) => (
              <button
                key={id}
                className="chip"
                aria-pressed={filter === id}
                onClick={() => filter !== id && change(() => setFilter(id))}
              >
                {id === "todas" ? "Todas" : CATEGORIES.find((c) => c.id === id)?.short}
                <small>{counts.get(id)}</small>
              </button>
            ))}
          </div>

          <div className="cat__row">
            <label className="cat__search">
              <SearchIcon width={18} height={18} />
              <input
                type="search"
                placeholder="Buscar anel, prata, dourado…"
                value={query}
                onChange={(e) => {
                  const v = e.target.value;
                  change(() => setQuery(v));
                }}
                aria-label="Buscar no catálogo"
              />
              {query && (
                <button onClick={() => change(() => setQuery(""))} aria-label="Limpar busca">
                  <CloseIcon width={16} height={16} />
                </button>
              )}
            </label>
            <label className="cat__sort">
              <span>Ordenar</span>
              <select value={sort} onChange={(e) => change(() => setSort(e.target.value as Sort))}>
                <option value="destaque">Destaques</option>
                <option value="menor">Menor preço</option>
                <option value="maior">Maior preço</option>
              </select>
            </label>
            <p className="cat__count" aria-live="polite">
              <b>{visible.size}</b> {visible.size === 1 ? "peça" : "peças"}
            </p>
          </div>
        </div>

        <div className="cat__grid">
          {PRODUCTS.map((p) => (
            <ProductCard key={p.id} product={p} hidden={!visible.has(p.id)} order={order.get(p.id) ?? 0} />
          ))}
        </div>

        {visible.size === 0 && (
          <div className="cat__empty">
            <p>Nada encontrado para “{query}”.</p>
            <button className="btn btn--sm" onClick={() => change(() => { setQuery(""); setFilter("todas"); })}>
              Limpar filtros
            </button>
          </div>
        )}

        <p className="cat__disclaimer">
          *Preços e condições meramente ilustrativos. Disponibilidade, aros e valores finais são confirmados no atendimento pelo WhatsApp.
        </p>
      </div>
    </section>
  );
}
