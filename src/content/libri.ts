/**
 * Pubblicazioni (libri, pubblicazioni, prefazioni…). "Il lustro del lustro" e "Venetians"
 * hanno i testi definitivi; le altre sono ESEMPI di Figma (titoli, editori, etichette e
 * descrizioni segnaposto). Immagini: c'è solo la foto de "Il lustro del
 * lustro" (dal file Figma); per le altre aggiungere `copertina` (elenco e, se manca `hero`,
 * immagine grande della pagina), opzionalmente `hero` e le foto della `galleria`.
 * L'ordine dell'array è l'ordine nell'elenco e in "Pubblicazione precedente/successiva".
 */

import type { FotoGalleria } from "@/content/comune";

export type TipoLibro = "libro" | "pubblicazione" | "altro";

/** `filtro`: testo del filtro in cima all'elenco; `etichetta`: testo sull'immagine. */
export const tipi: { valore: TipoLibro; filtro: string; etichetta: string }[] = [
  { valore: "libro", filtro: "Libri", etichetta: "Libro" },
  { valore: "pubblicazione", filtro: "Pubblicazioni", etichetta: "Pubblicazione" },
  { valore: "altro", filtro: "Altro", etichetta: "Altro" },
];

export type Libro = {
  slug: string;
  editore: string;
  titolo: string;
  tipo: TipoLibro;
  /** Testo dell'etichetta se diverso da quello del tipo (es. "Prefazione" tra gli "Altro"). */
  etichetta?: string;
  copertina?: string;
  hero?: string;
  descrizioneTitolo: string;
  descrizione: string;
  galleria: FotoGalleria[];
};

export function etichettaDi(libro: Libro) {
  return libro.etichetta ?? tipi.find((t) => t.valore === libro.tipo)?.etichetta ?? libro.tipo;
}

const descrizione =
  "Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim. Donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu. In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo. Nullam dictum felis eu pede mollis pretium. Integer tincidunt. Cras dapibus. Vivamus elementum semper nisi. Aenean vulputate eleifend tellus. Aenean leo ligula, porttitor eu, consequat";

function esempio(slug: string, editore: string, titolo: string, tipo: TipoLibro, extra: Partial<Libro> = {}): Libro {
  return {
    slug,
    editore,
    titolo,
    tipo,
    descrizioneTitolo: "Titolo della descrizione",
    descrizione,
    galleria: Array.from({ length: 4 }, (_, k) => ({ alt: `Foto ${k + 1}: ${titolo}` })),
    ...extra,
  };
}

export const libri: Libro[] = [
  esempio("il-lustro-del-lustro", "Rizzoli", "Il lustro del lustro", "libro", {
    copertina: "/pubblicazioni/il-lustro-del-lustro.jpg",
    descrizioneTitolo: "Cinque anni, un lustro",
    descrizione:
      "Il lustro del lustro racconta i cinque anni trascorsi alla guida di brand, comunicazione e media entertainment di TIM, dal 2016 al 2021. Il titolo gioca su un doppio significato: il lustro come periodo di cinque anni e il lustro come lucentezza, la reputazione che un marchio costruisce campagna dopo campagna. Nelle 240 pagine illustrate del volume, pubblicato da Rizzoli nel 2024, ripercorro i progetti realizzati con alcuni dei protagonisti più riconoscibili dell’immaginario italiano e internazionale, da Mina a Topolino, da Star Wars al Festival di Sanremo, e racconto come sono nate le idee.",
  }),
  esempio("venetians-il-segreto-dellarsenale", "Sonzogno", "Venetians. Il segreto dell’Arsenale", "libro", {
    descrizioneTitolo: "Bragadin, prima del mito",
    descrizione:
      "Venetians. Il segreto dell’Arsenale è un romanzo storico scritto con Allegra Scattaglia e pubblicato da Sonzogno nel 2026. La storia si apre nella Venezia del 1540, all’apice del suo splendore e sotto la crescente minaccia dell’Impero ottomano. Il protagonista è Marcantonio Bragadin, politico e militare della Repubblica passato alla storia come il martire di Famagosta, e mio antenato per parte di madre: l’ho conosciuto da bambino, nei racconti di mia nonna. Tra intrighi di potere, segreti e la vita dell’Arsenale, il romanzo racconta la sua storia prima della leggenda.",
  }),
  esempio("pubblicazione-1", "Casa Editrice", "Nome pubblicazione", "pubblicazione"),
  esempio("prefazione-1", "Casa Editrice", "Nome pubblicazione", "altro", { etichetta: "Prefazione" }),
  esempio("altro-1", "Casa Editrice", "Nome pubblicazione", "altro"),
  esempio("prefazione-2", "Casa Editrice", "Nome pubblicazione", "altro", { etichetta: "Prefazione" }),
];

export function trovaLibro(slug: string) {
  return libri.find((libro) => libro.slug === slug);
}
