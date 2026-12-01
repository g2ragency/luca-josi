"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { TransitionLink } from "@/components/PageTransition";
import { ArrowCircle, Chip } from "@/components/ui";
import { nomeBrano, ricordi, type Ricordo } from "@/content/chi-sono";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/smooth-scroll";

/**
 * Dove si ferma ogni card quando è a fuoco: scostamento dal centro (x in vw, y in vh)
 * e larghezza (in vw su desktop, il doppio su mobile). Si ripete se le card sono di più.
 *
 * Le card in arrivo sono ancora lontane, quindi in prospettiva stanno vicino al centro:
 * per non farle finire dietro quella a fuoco si alternano a sinistra e a destra e, in
 * verticale, seguono lo schema alto, basso, basso, alto. Con questi valori, mentre una
 * card è a fuoco, le due successive restano visibili quasi per intero (calcolato a
 * 1440×900) e i bordi non risultano allineati.
 */
const LAYOUT = [
  { x: -6, y: -13, w: 26 },
  { x: 26, y: 13, w: 20 },
  { x: -30, y: 22, w: 17 },
  { x: 26, y: -16, w: 25 },
  { x: -20, y: -14, w: 24 },
  { x: 25, y: 15, w: 21 },
  { x: -30, y: 17, w: 16 },
  { x: 22, y: -13, w: 23 },
];

/** Profondità di partenza (lontanissima) e di uscita (ha superato lo schermo), in px. */
const Z_FAR = -3600;
const Z_PAST = 700;
/** Tempi relativi: avvicinamento fino al fuoco, uscita, distanza tra una card e l'altra. */
const APPROACH = 1;
const PASS = 0.35;
const SPACING = 0.33;
/** Punto dell'avvicinamento in cui la card è già nitida (0–1); resta nitida fino a metà uscita. */
const SHARP_FROM = 0.8;
/** Quanto si scorre (in altezze dello schermo) per passare da una card alla successiva. */
const SCROLL_PER_CARD = 0.9;

/**
 * Card di un ricordo (Figma, frame CHI SONO, "image 23"): foto 4:3 scurita da due veli
 * (nero al 20% e sfumatura dal trasparente al 70% di nero verso il basso). Anno e titolo,
 * in basso a sinistra, compaiono solo al passaggio del mouse; dove il mouse non c'è
 * (telefoni) restano sempre visibili. Le misure sono in proporzione alla larghezza della
 * card (cqw): a 432px sono quelle di Figma (margini 20px e 15px, anno 14px, titolo 24/30).
 */
function Card({ ricordo, style }: { ricordo: Ricordo; style: CSSProperties }) {
  const anno = ricordo.anno ?? "Oggi";
  return (
    <div
      data-card
      style={style}
      className="group/ricordo invisible absolute aspect-[4/3] w-[calc(var(--w)*2vw)] overflow-hidden rounded-[5px] bg-grey/87 will-change-[transform,filter] [container-type:inline-size] md:w-[calc(var(--w)*1vw)]"
    >
      {ricordo.immagine && (
        <Image src={ricordo.immagine} alt="" fill sizes="(min-width: 768px) 30vw, 60vw" className="object-cover" />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0)_0%,rgb(0_0_0/0.7)_100%),linear-gradient(rgb(0_0_0/0.2),rgb(0_0_0/0.2))]"
      />
      <div className="absolute right-[4.63cqw] bottom-[3.47cqw] left-[4.63cqw] translate-y-[2cqw] text-white opacity-0 transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.625,0.05,0,1)] group-hover/ricordo:translate-y-0 group-hover/ricordo:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
        <p className="text-[max(11px,3.24cqw)] leading-[1.5] font-bold">{anno}</p>
        <p className="mt-[1.39cqw] max-w-[90.3%] text-[max(13px,5.56cqw)] leading-[1.25] font-semibold">{ricordo.titolo}</p>
      </div>
    </div>
  );
}

/**
 * Sezione "ricordi" di Chi sono: si blocca sullo schermo mentre le card arrivano dal fondo
 * verso chi guarda, sfocate da lontano e nitide quando sono a fuoco. Intanto l'anno in
 * basso scorre dal 1991 a oggi, passando per gli anni intermedi, e coincide con l'anno
 * della card a fuoco, e nella barra compare il brano di quella card.
 */
export function Ricordi() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const yearRef = useRef<HTMLSpanElement>(null);
  const songRef = useRef<HTMLSpanElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const year = yearRef.current;
    const song = songRef.current;
    const play = playRef.current;
    if (!section || !track || !year || !song || !play || ricordi.length === 0) return;

    const currentYear = new Date().getFullYear();
    const years = ricordi.map((ricordo) => ricordo.anno ?? currentYear);
    const focusTimes = ricordi.map((_, i) => i * SPACING + APPROACH);
    const first = focusTimes[0];
    const last = focusTimes[focusTimes.length - 1];

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
      const timeline = gsap.timeline({ paused: true, defaults: { ease: "none" } });

      cards.forEach((card, i) => {
        const at = i * SPACING;
        // Le card che arrivano dopo sono sempre più lontane: devono stare dietro le precedenti.
        gsap.set(card, { xPercent: -50, yPercent: -50, z: Z_FAR, autoAlpha: 0, filter: "blur(16px)", zIndex: cards.length - i });
        // Si avvicina rallentando e diventa nitida prima di arrivare a fuoco; resta nitida
        // anche nella prima metà dell'uscita, poi si sfoca e sparisce oltre lo schermo.
        const passHalf = at + APPROACH + PASS * 0.5;
        timeline
          .to(card, { z: 0, duration: APPROACH, ease: "power2.out" }, at)
          .to(card, { filter: "blur(0px)", duration: APPROACH * SHARP_FROM, ease: "power1.in" }, at)
          .to(card, { autoAlpha: 1, duration: APPROACH * 0.35 }, at)
          .to(card, { z: Z_PAST, duration: PASS, ease: "power2.in" }, at + APPROACH)
          .to(card, { filter: "blur(10px)", duration: PASS * 0.5, ease: "power1.in" }, passHalf)
          .to(card, { autoAlpha: 0, duration: PASS * 0.5 }, passHalf);
      });

      const moveYear = gsap.quickSetter(year, "x", "px");
      let shownYear = "";
      let shownSong = -1;

      // Brano della card a fuoco (la più vicina al suo momento di fuoco): quando cambia,
      // il nome nuovo entra dal basso.
      const showSong = (index: number, animate: boolean) => {
        if (index === shownSong) return;
        shownSong = index;
        const nome = nomeBrano(ricordi[index].brano);
        song.textContent = nome;
        play.setAttribute("aria-label", `Riproduci ${nome}`);
        if (animate) gsap.fromTo(song, { yPercent: 100 }, { yPercent: 0, duration: 0.5, overwrite: true });
      };

      const render = (progress: number) => {
        const time = first + progress * (last - first);
        timeline.time(time);

        // Anno tra quello della card a fuoco e quello della successiva.
        let label = years[0];
        if (years.length > 1) {
          let i = 0;
          while (i < focusTimes.length - 2 && time >= focusTimes[i + 1]) i++;
          const k = gsap.utils.clamp(0, 1, (time - focusTimes[i]) / (focusTimes[i + 1] - focusTimes[i]));
          label = Math.round(years[i] + k * (years[i + 1] - years[i]));
        }
        if (String(label) !== shownYear) {
          shownYear = String(label);
          year.textContent = shownYear;
          track.setAttribute("aria-valuenow", shownYear);
        }
        moveYear(progress * (track.clientWidth - year.offsetWidth));

        const current = gsap.utils.clamp(0, ricordi.length - 1, Math.round((time - first) / SPACING));
        showSong(current, shownSong !== -1);
      };

      render(0);
      if (prefersReducedMotion() || cards.length < 2) return;

      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${(cards.length - 1) * window.innerHeight * SCROLL_PER_CARD}`,
        pin: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => render(self.progress),
      });

      // Barra degli anni trascinabile: spostando l'anno (o cliccando sulla barra) la pagina
      // scorre al punto corrispondente, quindi card e anno si muovono insieme. Al rilascio
      // si assesta sulla card più vicina. Da tastiera: frecce per la card precedente/successiva.
      const ultima = cards.length - 1;
      const vaiA = (progresso: number, durata = 0) => {
        const y = st.start + gsap.utils.clamp(0, 1, progresso) * (st.end - st.start);
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(y, durata ? { duration: durata } : { immediate: true, force: true });
        else window.scrollTo({ top: y, behavior: durata ? "smooth" : "instant" });
      };
      const progressoDa = (clientX: number, presa: number) => {
        const r = track.getBoundingClientRect();
        return (clientX - r.left - presa) / (r.width - year.offsetWidth);
      };
      const cardVicina = () => Math.round(st.progress * ultima);

      let presa = 0;
      let trascina = false;
      const giu = (e: PointerEvent) => {
        if (e.button !== 0) return;
        e.preventDefault();
        trascina = true;
        const r = year.getBoundingClientRect();
        // Presa sull'anno: resta afferrato nello stesso punto; sulla barra: l'anno salta sotto il cursore.
        presa = e.clientX >= r.left && e.clientX <= r.right ? e.clientX - r.left : year.offsetWidth / 2;
        track.setPointerCapture(e.pointerId);
        track.style.cursor = "grabbing";
        vaiA(progressoDa(e.clientX, presa));
      };
      const muovi = (e: PointerEvent) => {
        if (trascina) vaiA(progressoDa(e.clientX, presa));
      };
      const su = (e: PointerEvent) => {
        if (!trascina) return;
        trascina = false;
        if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
        track.style.cursor = "";
        vaiA(cardVicina() / ultima, 0.6);
      };
      const tasto = (e: KeyboardEvent) => {
        const passo = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
        if (!passo) return;
        e.preventDefault();
        vaiA(gsap.utils.clamp(0, ultima, cardVicina() + passo) / ultima, 0.6);
      };

      // Diventa un cursore solo quando funziona (non con "riduci movimento").
      Object.entries({
        role: "slider",
        tabindex: "0",
        "aria-label": "Anno dei ricordi",
        "aria-valuemin": String(years[0]),
        "aria-valuemax": String(years[years.length - 1]),
        "aria-valuenow": shownYear,
        "data-trascinabile": "",
      }).forEach(([nome, valore]) => track.setAttribute(nome, valore));
      track.addEventListener("pointerdown", giu);
      track.addEventListener("pointermove", muovi);
      track.addEventListener("pointerup", su);
      track.addEventListener("pointercancel", su);
      track.addEventListener("keydown", tasto);

      return () => {
        track.removeEventListener("pointerdown", giu);
        track.removeEventListener("pointermove", muovi);
        track.removeEventListener("pointerup", su);
        track.removeEventListener("pointercancel", su);
        track.removeEventListener("keydown", tasto);
        ["role", "tabindex", "aria-label", "aria-valuemin", "aria-valuemax", "aria-valuenow", "data-trascinabile"].forEach((nome) =>
          track.removeAttribute(nome),
        );
      };
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Ricordi dal 1991 a oggi"
      className="relative h-svh min-h-[600px] overflow-hidden border-y border-grey bg-white"
    >
      <div className="absolute inset-x-0 top-0 bottom-[110px] [perspective:1000px]">
        {ricordi.map((ricordo, i) => {
          const layout = LAYOUT[i % LAYOUT.length];
          return (
            <Card
              key={`${ricordo.anno ?? "oggi"}-${i}`}
              ricordo={ricordo}
              style={
                {
                  left: `calc(50% + ${layout.x}vw)`,
                  top: `calc(50% + ${layout.y}vh)`,
                  "--w": layout.w,
                } as CSSProperties
              }
            />
          );
        })}
      </div>

      <div className="absolute inset-x-0 bottom-[39px] grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 text-button md:px-12">
        <div className="flex items-center gap-5 justify-self-start">
          {/* Lettore musicale: in attesa del brano vero, il pulsante non fa nulla. */}
          <button
            ref={playRef}
            type="button"
            disabled
            aria-label={`Riproduci ${nomeBrano(ricordi[0].brano)}`}
            className="shrink-0"
          >
            <Image src="/icons/play.svg" alt="" width={45} height={45} unoptimized />
          </button>
          {/* Brano della card a fuoco; cambia mentre si scorre (vedi showSong). */}
          <span className="hidden overflow-hidden lg:block">
            <span ref={songRef} className="block">
              {nomeBrano(ricordi[0].brano)}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span aria-hidden="true">
            <Chip>1991</Chip>
          </span>
          <div
            ref={trackRef}
            className="relative flex h-[33px] w-[80px] touch-none items-center rounded-[5px] select-none sm:w-[160px] md:w-[300px] data-[trascinabile]:cursor-grab"
          >
            <div className="h-[14px] w-full bg-[repeating-linear-gradient(to_right,var(--color-grey)_0_1px,transparent_1px_4px)]" />
            <span
              ref={yearRef}
              aria-hidden="true"
              className="absolute top-0 left-0 rounded-[5px] bg-black px-[14px] py-[6px] text-white tabular-nums"
            >
              {ricordi[0]?.anno ?? "Oggi"}
            </span>
          </div>
          <span aria-hidden="true">
            <Chip>OGGI</Chip>
          </span>
        </div>

        {/* Su mobile niente pulsante Contatti: in basso restano lettore e barra degli anni. */}
        <TransitionLink
          href="/contatti"
          aria-label="Contatti"
          className="group hidden items-center gap-5 justify-self-end md:flex"
        >
          <span className="hidden lg:inline">Contatti</span>
          <ArrowCircle />
        </TransitionLink>
      </div>
    </section>
  );
}
