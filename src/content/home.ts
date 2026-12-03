/**
 * Contenuti della home.
 * Progetti, pubblicazioni e articoli vengono dai rispettivi file (i primi dell'elenco).
 */

export const titoloApertura = "Trent’anni nel punto d’incontro tra media, brand, cultura e creatività";

export const testoChiSono =
  "Dalla politica alla televisione con Einstein Multimedia, da TIM a Meta Europe Production: trent’anni tra media, brand e cultura.";

/** Foto del carosello che scorre in orizzontale (Figma: 432×576). Aggiungere `src`. */
export const fotoCarosello: { src?: string; alt: string }[] = Array.from({ length: 6 }, (_, i) => ({
  alt: `Foto ${i + 1} di Luca Josi`,
}));

export const titoloClienti = "Aziende, broadcaster e istituzioni con cui ho collaborato";

/**
 * Loghi dei clienti su due file che scorrono in versi opposti. Senza `logo` il riquadro
 * mostra la scritta "Logo" (segnaposto di Figma). Misure del logo come in Figma.
 */
export type Cliente = { nome: string; logo?: { src: string; larghezza: number; altezza: number } };

const segnaposto: Cliente = { nome: "Logo" };

export const clienti: Cliente[][] = [
  [segnaposto, { nome: "TIM", logo: { src: "/clienti/tim.png", larghezza: 121, altezza: 35 } }, segnaposto, segnaposto, segnaposto],
  [
    { nome: "Intesa Sanpaolo", logo: { src: "/clienti/intesa-sanpaolo.png", larghezza: 141, altezza: 65 } },
    segnaposto,
    { nome: "Mediaset", logo: { src: "/clienti/mediaset.png", larghezza: 146, altezza: 69 } },
    segnaposto,
    segnaposto,
  ],
];

export const titoloPortfolio = "Una selezione di programmi televisivi, campagne ed eventi";

export const testoPubblicazioni =
  "Un libro sui cinque anni alla guida della comunicazione di TIM e un romanzo storico sulla Venezia del Cinquecento, con Allegra Scattaglia.";

export const testoArticoli =
  "Articoli, interviste e interventi su politica, televisione e comunicazione";
