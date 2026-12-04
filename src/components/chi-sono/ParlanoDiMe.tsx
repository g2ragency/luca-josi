"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { TestoSezione } from "@/components/home/TestoSezione";
import { ArrowCircle, classePulsante, TestoPulsante } from "@/components/ui";
import { testimonianze, titoloParlanoDiMe, type Testimonianza } from "@/content/chi-sono";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { getLenis } from "@/lib/smooth-scroll";

/** Spazio tra le card (Figma: 24px). */
const SPAZIO = 24;

/**
 * Sezione "Parlano di me" di Chi sono (Figma): titolo come le sezioni della home, poi le
 * testimonianze in fila (318px: quattro intere e la quinta che esce dal bordo destro; nome
 * h5, testo in stile body). Si scorrono con
 * le frecce sotto (grigie quando non si può andare oltre), con trackpad o touch.
 * "Leggi di più" apre il popup con anno, nome e testo completo (Figma: "DICONO DI ME").
 */
export function ParlanoDiMe() {
  const filaRef = useRef<HTMLUListElement>(null);
  const [inizio, setInizio] = useState(true);
  const [fine, setFine] = useState(false);
  const [aperta, setAperta] = useState<number | null>(null);

  // Frecce attive o no a seconda di dove è arrivata la fila.
  useEffect(() => {
    const fila = filaRef.current;
    if (!fila) return;
    const aggiorna = () => {
      const max = fila.scrollWidth - fila.clientWidth;
      setInizio(fila.scrollLeft <= 1);
      setFine(fila.scrollLeft >= max - 1);
    };
    aggiorna();
    fila.addEventListener("scroll", aggiorna, { passive: true });
    const osservatore = new ResizeObserver(aggiorna);
    osservatore.observe(fila);
    return () => {
      fila.removeEventListener("scroll", aggiorna);
      osservatore.disconnect();
    };
  }, []);

  // La fila esce dal bordo destro dello schermo (Figma); a sinistra le card scorrendo
  // spariscono al margine della pagina (clip-path sulla fila), senza pezzi nel margine.

  /** Sposta la fila di una card (poi lo "snap" la allinea al bordo sinistro). */
  const scorri = (verso: 1 | -1) => {
    const fila = filaRef.current;
    const card = fila?.querySelector("li");
    if (!fila || !card) return;
    fila.scrollBy({
      left: verso * (card.getBoundingClientRect().width + SPAZIO),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <section aria-label="Parlano di me" className="mt-20 mb-20 md:mt-[177px] md:mb-[143px]">
      <TestoSezione etichetta="Parlano di me">{titoloParlanoDiMe}</TestoSezione>

      <ul
        ref={filaRef}
        data-lenis-prevent-horizontal
        className="mt-12 flex snap-x snap-mandatory scroll-px-4 gap-6 overflow-x-auto px-4 [clip-path:inset(0_0_0_16px)] [scrollbar-width:none] md:mt-[69px] md:scroll-px-12 md:px-12 md:[clip-path:inset(0_0_0_48px)] [&::-webkit-scrollbar]:hidden"
      >
        {testimonianze.map((t, i) => (
          <li
            key={i}
            className="w-[82%] shrink-0 snap-start md:w-[calc((100%_-_24px)/2)] lg:w-[calc((100%_-_48px)/3)] xl:w-[calc((100%_-_72px)/4)]"
          >
            <h3 className="text-h5">{t.nome}</h3>
            <p className="mt-[13px] line-clamp-6 text-body text-grey-testi">
              {t.estratto}
            </p>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setAperta(i)}
              className={`mt-[13px] ${classePulsante}`}
            >
              <TestoPulsante>Leggi di più</TestoPulsante>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-12 flex justify-center gap-6 md:mt-[115px]">
        <button
          type="button"
          aria-label="Testimonianze precedenti"
          disabled={inizio}
          onClick={() => scorri(-1)}
          className="group cursor-pointer rounded-full disabled:cursor-default"
        >
          <ArrowCircle direzione="sinistra" disattivata={inizio} />
        </button>
        <button
          type="button"
          aria-label="Testimonianze successive"
          disabled={fine}
          onClick={() => scorri(1)}
          className="group cursor-pointer rounded-full disabled:cursor-default"
        >
          <ArrowCircle disattivata={fine} />
        </button>
      </div>

      <Popup testimonianza={aperta === null ? null : testimonianze[aperta]} onChiusa={() => setAperta(null)} />
    </section>
  );
}

/**
 * Popup della testimonianza (Figma: "DICONO DI ME"): la pagina si scurisce (nero al 40%)
 * e al centro compare il riquadro bianco largo 660px con anno, nome e testo, che scorre
 * dentro il riquadro se è lungo. Si chiude con la X, con Esc o cliccando fuori.
 * È un `<dialog>` modale: sta sopra a tutto (navbar compresa), tiene il focus dentro e
 * alla chiusura lo restituisce al pulsante che l'ha aperto.
 */
function Popup({ testimonianza, onChiusa }: { testimonianza: Testimonianza | null; onChiusa: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const veloRef = useRef<HTMLDivElement>(null);
  const pannelloRef = useRef<HTMLDivElement>(null);
  const testoRef = useRef<HTMLDivElement>(null);
  const chiudendo = useRef(false);
  const aperto = useRef(false);
  const idNome = useId();

  // Apertura: la pagina sotto smette di scorrere, il velo si scurisce e il riquadro sale.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!testimonianza || !dialog || dialog.open) return;
    chiudendo.current = false;
    dialog.showModal();
    aperto.current = true;
    getLenis()?.stop();
    if (testoRef.current) testoRef.current.scrollTop = 0;
    const fermo = prefersReducedMotion();
    gsap.fromTo(veloRef.current, { opacity: 0 }, { opacity: 1, duration: fermo ? 0 : 0.45, ease: "power2.out" });
    gsap.fromTo(
      pannelloRef.current,
      { opacity: 0, y: 48 },
      { opacity: 1, y: 0, duration: fermo ? 0 : 0.8, ease: "expo.out" },
    );
  }, [testimonianza]);

  const chiudi = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open || chiudendo.current) return;
    chiudendo.current = true;
    const fermo = prefersReducedMotion();
    gsap.to(pannelloRef.current, { opacity: 0, y: 24, duration: fermo ? 0 : 0.3, ease: "power2.in" });
    gsap.to(veloRef.current, {
      opacity: 0,
      duration: fermo ? 0 : 0.35,
      delay: fermo ? 0 : 0.1,
      ease: "power2.inOut",
      onComplete: () => dialog.close(),
    });
  }, []);

  // Pulizia, comunque si chiuda il dialog (anche se il browser lo chiude da solo).
  const chiuso = () => {
    chiudendo.current = false;
    aperto.current = false;
    gsap.killTweensOf([veloRef.current, pannelloRef.current]);
    getLenis()?.start();
    onChiusa();
  };

  // Se si cambia pagina con il popup aperto, la pagina sotto deve tornare a scorrere.
  useEffect(
    () => () => {
      if (aperto.current) getLenis()?.start();
    },
    [],
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={idNome}
      onCancel={(e) => {
        e.preventDefault();
        chiudi();
      }}
      onClose={chiuso}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 text-black backdrop:bg-transparent"
    >
      <div ref={veloRef} aria-hidden="true" onClick={chiudi} className="absolute inset-0 bg-black/40" />
      {testimonianza && (
        <div
          ref={pannelloRef}
          className="relative mx-4 mt-4 flex max-h-[calc(100svh_-_32px)] flex-col bg-white md:mx-auto md:mt-[clamp(24px,12.5svh,116px)] md:max-h-[calc(100svh_-_clamp(24px,12.5svh,116px)_-_24px)] md:w-[660px]"
        >
          <button
            type="button"
            aria-label="Chiudi"
            onClick={chiudi}
            className="absolute top-[14px] right-[14px] flex size-11 cursor-pointer items-center justify-center transition-opacity duration-300 hover:opacity-60"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
              <path
                d="M1 23L23 1M1 1l22 22"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div className="pt-6 pr-16 pl-6">
            <p className="text-h5 text-grey-testi">{testimonianza.anno}</p>
            <h2 id={idNome} className="mt-2 text-h4">
              {testimonianza.nome}
            </h2>
          </div>
          <div
            ref={testoRef}
            data-lenis-prevent
            className="mt-[15px] min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain px-6 pb-6 text-body text-grey-testi"
          >
            {testimonianza.testo.map((paragrafo, i) => (
              <p key={i}>{paragrafo}</p>
            ))}
          </div>
        </div>
      )}
    </dialog>
  );
}
