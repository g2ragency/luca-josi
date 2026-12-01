"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type MouseEvent } from "react";
import { LogoLucaJosi, FRAZIONE_INIZIALI, SPOSTAMENTO_J } from "@/components/LogoLucaJosi";
import { TransitionLink } from "@/components/PageTransition";
import { classePulsante, TestoPulsante } from "@/components/ui";
import { linkedin } from "@/content/contatti";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/smooth-scroll";

const links = [
  { href: "/chi-sono", label: "Chi sono" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/libri", label: "Pubblicazioni" },
  { href: "/articoli", label: "Articoli" },
];

/** Dopo quanti px di scroll la navbar si raccoglie al centro. */
const SOGLIA = 100;
/**
 * Pillola: spazio a sinistra del logo, distanze tra logo, menu e Contatti, spazio a destra.
 * Su mobile (senza menu) tra le iniziali e l'hamburger ci sono 19px (Figma: pillola 138px).
 */
const PAD_SX = 20;
const DIST_LOGO = 40;
const DIST_CONTATTI = 32;
const DIST_HAMBURGER = 19;
const PAD_DX = 6;
const ID_MENU = "menu-mobile";

type Azioni = { alterna: () => void; chiudi: (subito?: boolean) => void; aperto: () => boolean };

/**
 * Hamburger del menu mobile (Figma: 62×45, tre barre da 4px). Nero con barre bianche;
 * bianco con barre nere nella pillola e a menu aperto, quando le barre diventano una X
 * (quella in alto e quella in basso ruotano al centro, quella in mezzo sparisce).
 */
function Hamburger({ onClick }: { onClick: () => void }) {
  const barra =
    "absolute left-0 h-1 w-7 bg-white transition-[background-color,translate,rotate,scale,opacity] duration-500 ease-[cubic-bezier(0.625,0.05,0,1)] group-data-[compatta=true]/nav:bg-black group-data-[menu=true]/nav:bg-black motion-reduce:duration-0";
  return (
    <button
      type="button"
      data-nav-hamburger
      aria-label="Apri il menu"
      aria-expanded="false"
      aria-controls={ID_MENU}
      onClick={onClick}
      className="flex h-[45px] w-[62px] cursor-pointer items-center justify-center rounded-[5px] bg-black transition-colors duration-300 group-data-[compatta=true]/nav:bg-white group-data-[menu=true]/nav:bg-white hover:bg-grey-scuro group-data-[compatta=true]/nav:hover:bg-grey group-data-[menu=true]/nav:hover:bg-grey md:hidden"
    >
      <span aria-hidden="true" className="relative block h-6 w-7">
        <span className={`${barra} top-0 group-data-[menu=true]/nav:translate-y-[10px] group-data-[menu=true]/nav:rotate-45 group-data-[menu=true]/nav:scale-x-[1.15]`} />
        <span className={`${barra} top-[10px] group-data-[menu=true]/nav:scale-x-0 group-data-[menu=true]/nav:opacity-0`} />
        <span className={`${barra} top-5 group-data-[menu=true]/nav:-translate-y-[10px] group-data-[menu=true]/nav:-rotate-45 group-data-[menu=true]/nav:scale-x-[1.15]`} />
      </span>
    </button>
  );
}

/**
 * Navbar fissa in alto. In cima alla pagina: logo esteso a sinistra, menu al centro,
 * Contatti a destra (su mobile al posto di menu e Contatti c'è l'hamburger). Appena si
 * scorre (come su symbolstudio.pl) logo e Contatti/hamburger scivolano verso il centro e
 * dietro compare una pillola nera che li raccoglie con il menu (logo e menu diventano
 * bianchi, Contatti e hamburger bianchi con testo/barre neri, grigi al passaggio); il logo
 * intanto si stringe nelle iniziali "LJ" ("uca" e "osi" svaniscono e la J raggiunge la L).
 * Tornando in cima si riapre. Le voci del menu hanno la stessa animazione dei pulsanti
 * (scritta che rotola), senza sfondo.
 *
 * Menu mobile (Figma: frame "Mobile"): l'hamburger apre una schermata nera che scende
 * dall'alto, con le voci che salgono una dopo l'altra; la barra torna distesa (logo intero
 * bianco) e l'hamburger diventa una X. Si chiude con la X, con Esc o scegliendo una voce.
 */
export function Header() {
  const rootRef = useRef<HTMLElement>(null);
  const azioni = useRef<Azioni | null>(null);
  const pathname = usePathname();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = gsap.utils.selector(root);
    const [logo] = q("[data-nav-logo]");
    const [menu] = q("[data-nav-menu]");
    const [contatti] = q("[data-nav-contatti]");
    const [pillola] = q("[data-nav-pillola]");
    const [hamburger] = q("[data-nav-hamburger]");
    const [schermata] = q("[data-nav-schermata]");
    const voci = q("[data-nav-voce]");
    const dettagli = q("[data-nav-dettaglio]");
    const uca = q("[data-logo-uca]");
    const osi = q("[data-logo-osi]");
    const j = q("[data-logo-j]");
    if (!logo || !menu || !contatti || !pillola || !hamburger || !schermata) return;

    let compatta = false;
    let menuAperto = false;
    /** I colori "chiari su nero" (data-compatta) tornano scuri solo a pillola quasi svanita. */
    let ritornoColori: gsap.core.Tween | undefined;
    const colori = (scuri: boolean) => {
      root.dataset.compatta = scuri ? "true" : "false";
    };
    const fermo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /** Posizione a riposo (senza spostamenti) di un elemento, in px dal bordo sinistro. */
    const sinistra = (el: Element) => el.getBoundingClientRect().left - Number(gsap.getProperty(el, "x"));

    /** Dove vanno logo, menu, Contatti (o hamburger) e pillola quando la navbar è raccolta. */
    const misure = () => {
      const larghezzaIniziali = logo.getBoundingClientRect().width * FRAZIONE_INIZIALI;
      const larghezzaMenu = menu.getBoundingClientRect().width;
      const larghezzaContatti = contatti.getBoundingClientRect().width;
      const conMenu = larghezzaMenu > 0;
      const larghezzaPillola =
        PAD_SX +
        larghezzaIniziali +
        (conMenu ? DIST_LOGO + larghezzaMenu + DIST_CONTATTI : DIST_HAMBURGER) +
        larghezzaContatti +
        PAD_DX;
      const inizio = (window.innerWidth - larghezzaPillola) / 2;
      const xLogo = inizio + PAD_SX;
      const xMenu = xLogo + larghezzaIniziali + DIST_LOGO;
      const xContatti = conMenu
        ? xMenu + larghezzaMenu + DIST_CONTATTI
        : xLogo + larghezzaIniziali + DIST_HAMBURGER;
      return {
        logo: xLogo - sinistra(logo),
        menu: conMenu ? xMenu - sinistra(menu) : 0,
        contatti: xContatti - sinistra(contatti),
        pillola: { left: inizio, width: larghezzaPillola },
        // Pillola "aperta": dal logo a Contatti, con gli stessi margini, a barra distesa.
        pillolaAperta: {
          left: sinistra(logo) - PAD_SX,
          width: sinistra(contatti) + larghezzaContatti + PAD_DX - (sinistra(logo) - PAD_SX),
        },
      };
    };

    const durata = fermo ? 0 : 0.8;

    const raccogli = (subito = false) => {
      ritornoColori?.kill();
      colori(true);
      const m = misure();
      const d = subito ? 0 : durata;
      gsap.to(logo, { x: m.logo, duration: d, overwrite: true });
      gsap.to(menu, { x: m.menu, duration: d, overwrite: true });
      gsap.to(contatti, { x: m.contatti, duration: d, overwrite: true });
      gsap.to(uca, { opacity: 0, x: -30, duration: d * 0.5, overwrite: true });
      gsap.to(osi, { opacity: 0, x: SPOSTAMENTO_J, duration: d * 0.5, overwrite: true });
      gsap.to(j, { x: SPOSTAMENTO_J, duration: d, overwrite: true });
      // La fascia nera compare subito larga quanto la barra distesa (copre ciò che c'è sotto
      // mentre gli elementi si muovono) e si stringe con loro fino alla pillola.
      if (!compatta && !subito) gsap.set(pillola, m.pillolaAperta);
      gsap.to(pillola, { ...m.pillola, duration: d, overwrite: true });
      gsap.to(pillola, { autoAlpha: 1, duration: d * 0.3, overwrite: false });
      compatta = true;
    };

    const apri = () => {
      gsap.to([logo, menu, contatti], { x: 0, duration: durata, overwrite: true });
      gsap.to(j, { x: 0, duration: durata, overwrite: true });
      gsap.to([...uca, ...osi], { opacity: 1, x: 0, duration: durata * 0.6, delay: durata * 0.4, overwrite: true });
      // Al contrario: la pillola si allarga con gli elementi e svanisce verso la fine.
      const m = misure();
      gsap.to(pillola, { ...m.pillolaAperta, duration: durata, overwrite: true });
      gsap.to(pillola, { autoAlpha: 0, duration: durata * 0.35, delay: durata * 0.65, overwrite: false });
      ritornoColori = gsap.delayedCall(durata * 0.6, () => colori(false));
      compatta = false;
    };

    const trigger = ScrollTrigger.create({
      start: SOGLIA,
      end: "max",
      onEnter: () => raccogli(),
      onLeaveBack: () => apri(),
    });
    if (trigger.isActive) raccogli(true);

    // --- Menu mobile ---

    /** Con il menu aperto la pagina sotto non scorre e non si raggiunge con il tab. */
    const bloccaPagina = (blocca: boolean) => {
      document.querySelectorAll<HTMLElement>("main, footer").forEach((el) => {
        el.inert = blocca;
      });
    };
    const statoMenu = (aperto: boolean) => {
      menuAperto = aperto;
      root.dataset.menu = aperto ? "true" : "false";
      hamburger.setAttribute("aria-expanded", String(aperto));
      hamburger.setAttribute("aria-label", aperto ? "Chiudi il menu" : "Apri il menu");
      bloccaPagina(aperto);
    };

    const apriMenu = () => {
      if (menuAperto) return;
      statoMenu(true);
      getLenis()?.stop();
      // Se la barra era raccolta nella pillola, torna distesa sopra la schermata nera.
      if (compatta) apri();
      gsap.killTweensOf([schermata, ...voci, ...dettagli]);
      gsap.set(schermata, { visibility: "visible", clipPath: "inset(0% 0% 100% 0%)" });
      gsap.to(schermata, { clipPath: "inset(0% 0% 0% 0%)", duration: fermo ? 0 : 0.8 });
      gsap.fromTo(
        voci,
        { yPercent: 110, opacity: 1 },
        { yPercent: 0, duration: fermo ? 0 : 1, ease: "expo.out", stagger: fermo ? 0 : 0.06, delay: fermo ? 0 : 0.3 },
      );
      gsap.fromTo(
        dettagli,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: fermo ? 0 : 0.7, ease: "expo.out", stagger: fermo ? 0 : 0.08, delay: fermo ? 0 : 0.55 },
      );
    };

    /** `subito`: senza animazione (cambio di pagina, schermo diventato largo). */
    const chiudiMenu = (subito = false) => {
      if (!menuAperto) return;
      statoMenu(false);
      gsap.killTweensOf([schermata, ...voci, ...dettagli]);
      const nascondi = () => {
        gsap.set(schermata, { visibility: "hidden", clipPath: "inset(0% 0% 100% 0%)" });
        gsap.set([...voci, ...dettagli], { clearProps: "opacity,transform" });
      };
      if (subito) {
        nascondi();
        // Durante il cambio di pagina lo scorrimento lo riattiva la transizione, alla fine.
        if (!document.documentElement.classList.contains("is-transitioning")) getLenis()?.start();
        return;
      }
      // La pagina era scorsa: la barra si raccoglie di nuovo nella pillola.
      if (window.scrollY >= SOGLIA) raccogli();
      // La schermata nera scende e scopre la pagina dall'alto.
      gsap.to([...voci, ...dettagli], { opacity: 0, duration: fermo ? 0 : 0.2 });
      gsap.to(schermata, {
        clipPath: "inset(100% 0% 0% 0%)",
        duration: fermo ? 0 : 0.7,
        onComplete: () => {
          nascondi();
          getLenis()?.start();
        },
      });
    };

    azioni.current = {
      alterna: () => (menuAperto ? chiudiMenu() : apriMenu()),
      chiudi: chiudiMenu,
      aperto: () => menuAperto,
    };

    const tasto = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuAperto) {
        chiudiMenu();
        hamburger.focus();
      }
    };
    document.addEventListener("keydown", tasto);

    // Se cambia la larghezza dello schermo, la pillola va ricalcolata; da tablet in su il
    // menu mobile non c'è più.
    const largo = window.matchMedia("(min-width: 768px)");
    const ridimensiona = () => {
      if (largo.matches) chiudiMenu(true);
      if (compatta) raccogli(true);
    };
    window.addEventListener("resize", ridimensiona);

    return () => {
      ritornoColori?.kill();
      trigger.kill();
      window.removeEventListener("resize", ridimensiona);
      document.removeEventListener("keydown", tasto);
      if (menuAperto) {
        bloccaPagina(false);
        getLenis()?.start();
      }
      azioni.current = null;
      gsap.killTweensOf([logo, menu, contatti, pillola, schermata, ...voci, ...dettagli, ...uca, ...osi, ...j]);
    };
  }, []);

  // Nuova pagina: il menu si chiude subito. La transizione mostra la copia della pagina
  // vecchia con il menu ancora aperto che scivola via, mentre entra quella nuova.
  useLayoutEffect(() => {
    azioni.current?.chiudi(true);
  }, [pathname]);

  /** Voce del menu verso la pagina in cui si è già: nessun cambio di pagina, il menu si chiude. */
  const stessaPagina = (e: MouseEvent<HTMLElement>) => {
    const link = (e.target as HTMLElement).closest("a");
    if (!link || !azioni.current?.aperto()) return;
    if (new URL(link.href).pathname === window.location.pathname) azioni.current.chiudi();
  };

  return (
    <header
      ref={rootRef}
      data-compatta="false"
      data-menu="false"
      className="group/nav pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 text-button md:px-12 md:pt-[15px]"
    >
      {/* Pillola nera della navbar raccolta (Contatti o hamburger dentro, con 6px di margine). */}
      <div
        data-nav-pillola
        aria-hidden="true"
        className="invisible absolute top-[6px] left-0 h-[57px] rounded-[5px] bg-black opacity-0 shadow-[0_8px_30px_rgb(0_0_0/0.12)] md:top-[9px] md:rounded-[10px]"
      />
      <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center">
        <TransitionLink
          data-nav-logo
          href="/"
          aria-label="Luca Josi, home"
          onClick={stessaPagina}
          className="pointer-events-auto justify-self-start transition-colors duration-500 group-data-[compatta=true]/nav:text-white group-data-[menu=true]/nav:text-white"
        >
          <LogoLucaJosi className="block h-auto w-[127px] md:w-[130px]" />
        </TransitionLink>

        <nav
          data-nav-menu
          aria-label="Principale"
          className="pointer-events-auto hidden items-center gap-12 transition-colors duration-500 group-data-[compatta=true]/nav:text-white md:flex"
        >
          {links.map((link) => (
            <TransitionLink key={link.href} href={link.href} className="group/pulsante block">
              <TestoPulsante>{link.label}</TestoPulsante>
            </TransitionLink>
          ))}
        </nav>

        {/* Da tablet in su Contatti, su mobile l'hamburger: si spostano insieme nella pillola. */}
        <div data-nav-contatti className="pointer-events-auto col-start-3 justify-self-end">
          <div className="hidden md:block">
            <TransitionLink
              href="/contatti"
              className={`${classePulsante} group-data-[compatta=true]/nav:bg-white group-data-[compatta=true]/nav:text-black group-data-[compatta=true]/nav:hover:bg-grey`}
            >
              <TestoPulsante>Contatti</TestoPulsante>
            </TransitionLink>
          </div>
          <Hamburger onClick={() => azioni.current?.alterna()} />
        </div>
      </div>

      {/* Menu mobile aperto (Figma: frame "Mobile" nero). */}
      <div
        id={ID_MENU}
        data-nav-schermata
        data-lenis-prevent
        onClick={stessaPagina}
        className="pointer-events-auto invisible fixed inset-0 overflow-y-auto overscroll-contain bg-black text-white [clip-path:inset(0%_0%_100%_0%)] md:hidden"
      >
        <div className="flex min-h-full flex-col px-3 pt-[69px] pb-3">
          <nav aria-label="Menu" className="flex flex-1 flex-col justify-center gap-4 py-12">
            <ul className="flex flex-col gap-4 text-h5">
              {links.map((link) => (
                <li key={link.href} className="overflow-hidden">
                  <TransitionLink data-nav-voce href={link.href} className="block">
                    {link.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
            <div className="overflow-hidden">
              <TransitionLink
                data-nav-voce
                href="/contatti"
                className="group/pulsante inline-block rounded-[5px] bg-white px-7 py-3 text-button text-black transition-colors duration-300 hover:bg-grey focus-visible:bg-grey"
              >
                <TestoPulsante>Contatti</TestoPulsante>
              </TransitionLink>
            </div>
          </nav>
          <div data-nav-dettaglio>
            <p className="text-grey-testi">SEGUIMI</p>
            <p className="mt-[2px]">
              {linkedin ? (
                <a href={linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              ) : (
                "LinkedIn"
              )}
            </p>
          </div>
          {/* L'anno è quello del browser: può differire da quello della build. */}
          <p data-nav-dettaglio className="mt-8" suppressHydrationWarning>
            ©{new Date().getFullYear()} Luca Josi
            <br />
            Tutti i diritti riservati
          </p>
        </div>
      </div>
    </header>
  );
}
