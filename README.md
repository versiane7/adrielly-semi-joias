# Adrielly Semijoias — site + catálogo online

Next.js 16 (App Router) + TypeScript + GSAP (ScrollTrigger, SplitText, Flip, Observer, Draggable, Inertia) + Lenis.
Mesma arquitetura e sistema de animação do projeto `site-template`, com o visual da referência `referencias/image.png`.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Onde editar

| O quê | Arquivo |
| --- | --- |
| Peças, preços, aros, fotos | `src/data/products.ts` |
| WhatsApp, Instagram, slogan | `src/data/site.ts` |
| Slides do hero | `SLIDES` em `src/components/sections/Hero.tsx` |
| Peças do trilho arrastável | `PIECES` em `src/components/sections/Atelier.tsx` |
| Cores e fontes (design system) | `src/styles/base.css` (`:root`) |

> Preços são **ilustrativos** — troque pelos reais.

## Seções

1. **Hero** (layout da referência) — 4 joias em tela cheia, título serifado, 01–04, swipe/arraste, parallax no mouse.
   Ao rolar, **a imagem do hero desce acompanhando a página**: fica no centro da tela, encolhe e pousa no círculo da peça em destaque.
2. **A arte da semijoia fina** — texto acende palavra a palavra; pedras e prisma de vidro em parallax.
3. **Peça em destaque** — painel de vidro com moldura dupla rosé (destino da imagem do hero) + faixa de garantias.
4. **Faixas** — marquee que reage à velocidade da rolagem.
5. **Ateliê** — as 8 peças reais da loja num trilho que se **arrasta com o mouse ou o dedo** (inércia, skew por velocidade, parallax interno).
6. **Compre por categoria** — acordeão no desktop, grade 2×3 no celular; filtra o catálogo.
7. **Catálogo** — filtros com Flip, busca, ordenação, seletor de aro, tilt 3D, "voo" até a sacola, modal que sai do card.
8. **Sacola** — salva no navegador; finaliza montando a mensagem do pedido no WhatsApp.
9. **Body piercing** (zoom reveal), **Dúvidas**, **CTA** com selo do WhatsApp e rodapé com assinatura que se escreve.

Tudo tem versão para celular e respeita `prefers-reduced-motion`.

## Imagens

- `public/images/pieces/` — fotos das peças enviadas em `referencias/` (recortadas/enquadradas).
- `public/images/hero/` e `public/images/photos/` — fotos do Unsplash (licença Unsplash), escolhidas pelo nicho.
- Logo redesenhado em tipo/vetor a partir da foto de perfil do Instagram (`src/components/brand/Logo.tsx`).
