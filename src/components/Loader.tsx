"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion, prepareHeadingReveal } from "@/lib/gsap";
import { INTRO_SEEN_KEY } from "@/lib/intro";
import { getLenis } from "@/lib/smooth-scroll";

/** Durata complessiva della scrittura della firma, ripartita sui tratti in base alla lunghezza. */
const WRITING_SECONDS = 1.6;
/** Pausa tra un tratto e l'altro, come quando si stacca la penna dal foglio. */
const PEN_LIFT_SECONDS = 0.06;

/**
 * Schermata di caricamento: sfondo nero e la firma di Luca Josi che si scrive tratto per
 * tratto, poi la schermata sale e scopre la pagina. Si vede una volta per sessione
 * (per scheda del browser). I tracciati sono quelli di public/brand/firma.svg
 * (Firma-LJ-Bold, esportata da Illustrator, nera su tavola 1440×700), inline perché vanno animati.
 */
export function Loader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const signatureRef = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const signature = signatureRef.current;
    if (!root || !signature) return;
    // Già vista in questa sessione: il CSS la tiene nascosta (vedi src/lib/intro.ts).
    if (document.documentElement.hasAttribute("data-intro-seen")) return;

    const lenis = getLenis();
    lenis?.stop();
    let cancelled = false;

    const ctx = gsap.context(() => {
      const strokes = Array.from(signature.querySelectorAll("path"));
      const lengths = strokes.map((stroke) => stroke.getTotalLength());
      const totalLength = lengths.reduce((sum, length) => sum + length, 0);

      // Tratto nascosto: trattino lungo quanto il tracciato, spostato appena oltre l'inizio.
      // Il +1/+2 evita che l'estremità arrotondata si veda come un puntino prima del tempo.
      strokes.forEach((stroke, i) =>
        gsap.set(stroke, {
          strokeDasharray: `${lengths[i]} ${lengths[i] + 2}`,
          strokeDashoffset: lengths[i] + 1,
        }),
      );
      gsap.set(signature, { autoAlpha: 1 });

      const finish = () => {
        lenis?.start();
        gsap.set(root, { display: "none" });
        try {
          sessionStorage.setItem(INTRO_SEEN_KEY, "1");
        } catch {
          // sessionStorage non disponibile (es. alcune modalità private): la firma tornerà a ogni visita.
        }
      };
      const timeline = gsap.timeline({ paused: true, onComplete: finish });

      if (prefersReducedMotion()) {
        timeline
          .set(strokes, { strokeDashoffset: 0 })
          .to(root, { autoAlpha: 0, duration: 0.4 }, 0.8);
      } else {
        let headings: ReturnType<typeof prepareHeadingReveal> | undefined;
        strokes.forEach((stroke, i) => {
          timeline.to(
            stroke,
            {
              strokeDashoffset: 0,
              duration: Math.max(0.12, (WRITING_SECONDS * lengths[i]) / totalLength),
              ease: "sine.inOut",
            },
            i === 0 ? 0.15 : `+=${PEN_LIFT_SECONDS}`,
          );
        });
        timeline
          .call(() => {
            headings = prepareHeadingReveal(document.querySelector("[data-page]"));
          }, [], "+=0.3")
          .to(signature, { autoAlpha: 0, yPercent: -20, duration: 0.5, ease: "power2.in" })
          .to(root, { yPercent: -100, duration: 0.9 }, "<0.2")
          .call(() => headings?.play(), [], "<0.45");
      }

      // Aspetta i font, altrimenti i titoli verrebbero divisi in righe sbagliate.
      document.fonts.ready.then(() => {
        if (!cancelled) timeline.play();
      });
    }, root);

    return () => {
      cancelled = true;
      lenis?.start();
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      data-loader
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
    >
      {/* viewBox ritagliato sui tratti della tavola 1440×700 di Illustrator, più 12 di margine
          per lo spessore del tratto (24, firma "Bold"). Larga 420px (su schermi stretti al
          massimo il 70% dello schermo). */}
      <svg
        ref={signatureRef}
        width="420"
        height="224.8"
        viewBox="224 88 981 525"
        fill="none"
        overflow="visible"
        className="invisible h-auto max-w-[70vw] opacity-0"
      >
        {/* Tratti nell'ordine in cui si scrivono (nel file la "u" viene dopo "ca"). */}
        <g stroke="white" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round">
          {/* L */}
          <path d="M310.2,301.2c111.1-96.7,154.3-96.7,237.7-200.3,0,0-109.6,111.6-196.1,262.2-21.6,37.7-39,71.1-53,100-41.8,86.8-62.5,137.1-62.5,137.1" />
          {/* u */}
          <path d="M442.8,298.5c-6.4,19.3-36.7,61.3-44.5,73.1-18.6,28.2,9.1,42.2,28.4,27.1s50.7-53.1,69.6-66.7c18.9-13.6-15.7,50.8.1,57.7s58.2-39.9,98.9-56.3" />
          {/* ca */}
          <path d="M585.6,359.3c7.4,3.6,28.4-2.9,40.8-12.4,33.2-25.5,29.1-61.9,3.7-52.3s-35.2,34.2-46,67.7c-10.6,32.7,14.8,50.1,131.9,4.8" />
          {/* J */}
          <path d="M822.8,247.7c-26.9-4.2-43.4-39.4,9.4-82.3,63.5-51.7,96.7-65,105-59.5,8.3,5.6-42.7,108.1-91.3,206.4-20.4,41.3-131.1,231.6-154.9,287.9" />
          {/* o */}
          <path d="M875.7,360.3c25.4-62.4,97.6-62.9,61.9-.2-8.3,14.8-24.1,27.2-37.9,31.1-18,5.1-30.6-14.6-24-30.8Z" />
          {/* si */}
          <path d="M987.7,342.6c3.6-10.6,10.8-26.2,31.2-21.2s23.8,44.3,12,70.6c0,0,38.2-70.3,63.3-71.7s15.5,51.3,44.9,71.7" />
          {/* puntino della i */}
          <path d="M1192.7,242.7s-.4,18.4-3.5,36.9" />
        </g>
      </svg>
    </div>
  );
}
