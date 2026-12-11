"use client";

import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { Draggable } from "gsap/Draggable";
import { Flip } from "gsap/Flip";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { Observer } from "gsap/Observer";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

/**
 * Ponto único de registro do GSAP. Importe sempre daqui para garantir que os
 * plugins estejam registrados antes do primeiro uso.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, CustomEase, Observer, Draggable, InertiaPlugin, useGSAP);

  /* saída longa e macia, a curva "Apple". */
  CustomEase.create("apple", "0.16,1,0.3,1");
  /* "joia assentando": chega rápido e pousa sem quicar. */
  CustomEase.create("settle", "M0,0 C0.12,0.6 0.22,0.96 0.5,0.995 0.72,1.002 0.86,1 1,1");

  // Barra de endereço do celular aparecendo/sumindo não recalcula tudo.
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: "power3.out" });

  if (process.env.NODE_ENV !== "production") {
    Object.assign(window, { gsap, ScrollTrigger });
  }
}

export { gsap, ScrollTrigger, SplitText, Flip, CustomEase, Observer, Draggable, InertiaPlugin, useGSAP };
