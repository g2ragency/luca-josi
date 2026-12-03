/**
 * Contenuti della pagina Chi sono. Titolo, metodo e valori sono definitivi; le tappe del
 * percorso (date e ruoli da confermare), i ricordi con i brani e "Parlano di me" sono
 * ancora da completare.
 */

export type TappaPercorso = { periodo: string; azienda: string; ruolo: string };

export const percorso: TappaPercorso[] = [
  {
    periodo: "1991 — 1993",
    azienda: "Movimento Giovanile Socialista",
    ruolo: "Segretario nazionale e membro della Direzione Nazionale PSI",
  },
  { periodo: "1994 — 2014", azienda: "Einstein Multimedia Group", ruolo: "Founder & Chairman" },
  { periodo: "2017 — 2021", azienda: "TIM", ruolo: "Head of Brand, Strategy & Media" },
  { periodo: "2022 — OGGI", azienda: "Meta Europe Production", ruolo: "Founder" },
];

/**
 * Le card che "vengono verso lo schermo". Ognuna ha un anno: mentre la card arriva a fuoco,
 * il contatore in basso scorre fino a quell'anno. `anno: null` = oggi.
 * Ogni card ha foto, titolo e anno (Figma: anno e titolo compaiono al passaggio del mouse)
 * e il suo brano: nella barra in basso compare quello della card a fuoco.
 * ESEMPIO: solo il 1998 ha il titolo di Figma; le altre sono segnaposto da sostituire.
 * Per ora tutte le card usano la stessa foto, così si vede il risultato finale (sostituire
 * `immagine`, il `titolo` vero e, per il brano, `artista` e audio).
 */
export type Brano = { artista?: string; titolo: string };
export type Ricordo = { anno: number | null; titolo: string; immagine?: string; brano: Brano };

/** Foto provvisoria per tutte le card (Hotel Raphaël), finché non arrivano quelle di ogni ricordo. */
const FOTO_PROVVISORIA = "/chi-sono/ricordi/hotel-raphael.jpg";

const esempio = (anno: number | null): Ricordo => {
  const etichetta = anno ?? "oggi";
  return {
    anno,
    titolo: `Esempio ${etichetta}`,
    immagine: FOTO_PROVVISORIA,
    brano: { titolo: `Nome del brano ${etichetta}` },
  };
};

export const ricordi: Ricordo[] = [
  ...[1991, 1993, 1996].map(esempio),
  {
    anno: 1998,
    titolo: "Qui inserire un titolo lungo descrittivo della fotografia",
    // Foto di Figma per il 1998: /chi-sono/ricordi/1998.jpg (per ora tutte le card usano la stessa).
    immagine: FOTO_PROVVISORIA,
    brano: { titolo: "Nome del brano 1998" },
  },
  ...[1999, 2003, 2008, 2012, 2017, 2021, null].map(esempio),
];

/** Testo del brano come compare nella barra: "Artista — Titolo", o solo il titolo. */
export function nomeBrano(brano: Brano) {
  return brano.artista ? `${brano.artista} — ${brano.titolo}` : brano.titolo;
}

/** Sezione "Metodo": testo grande prima dei quattro valori. */
export const introduzione =
  "Il mio metodo di lavoro parte dall’immaginario: canzoni, cinema, televisione e cultura popolare, il patrimonio da cui nascono le idee. Una visione maturata tra politica, giornalismo, produzione televisiva e direzione di brand e comunicazione.";

export type Valore = { etichetta: string; titolo: string; testo: string };

/** I quattro punti del metodo (il numero accanto all'etichetta lo mette la pagina). */
export const valori: Valore[] = [
  {
    etichetta: "L’immaginario",
    titolo: "La comunicazione passa dal racconto",
    testo:
      "Una comunicazione efficace passa dal racconto e dalla capacità di inserirsi nella cultura popolare. Per questo le mie campagne partono da figure e riferimenti che il pubblico riconosce subito: la voce di Mina, Star Wars, i supereroi Marvel, la tribù del calcio e la danza di Sven Otten.",
  },
  {
    etichetta: "I linguaggi",
    titolo: "Contaminare linguaggi e format",
    testo:
      "Vengo da esperienze diverse: la politica, come segretario nazionale dei giovani socialisti; il giornalismo; la produzione televisiva con Einstein Multimedia; la direzione di brand e comunicazione in una grande azienda. Ognuna ha un proprio linguaggio, ed è fondamentale farli dialogare tra loro. Alla pubblicità e alla comunicazione d’impresa applico i ritmi e i format dell’intrattenimento televisivo. Una campagna si costruisce così come un programma, con una struttura, dei personaggi e un appuntamento con chi la guarda.",
  },
  {
    etichetta: "La cultura",
    titolo: "La cultura come leva per il marchio",
    testo:
      "La comunicazione di un brand è una forma di logistica emotiva: portare e diffondere la possibilità di comunicare e riconoscersi in qualcosa di comune. Investire nella cultura ha la stessa funzione. La cultura dà profondità alla comunicazione: offre riferimenti autorevoli, contenuti da raccontare e un contesto che rende un messaggio più credibile e duraturo. Un progetto culturale diventa così parte delle attività di comunicazione. È accaduto con il restauro del Mausoleo di Augusto a Roma, seguito per Fondazione TIM, che ha dato al marchio un racconto di valore.",
  },
  {
    etichetta: "Le idee",
    titolo: "Le idee contano più della tecnica",
    testo:
      "Ogni epoca avanza grazie alla tecnica, e l’innovazione va accolta con curiosità. Le idee, però, hanno un tempo proprio: nascono dalla competenza, dallo studio e dall’esperienza accumulata negli anni. Sulla mia scrivania tengo alcuni fossili vecchi di milioni di anni: ricordano che le cose importanti richiedono tempi lunghi e uno sguardo ampio. È questo sguardo a dare valore agli strumenti, orientandoli verso ciò che conta davvero. Ogni problema è una soluzione timida che aspetta di essere trovata: il compito di un’idea è riconoscerla e darle forma.",
  },
];

/**
 * "Parlano di me": testimonianze in un carosello orizzontale. Nella card c'è un estratto
 * (scritto a mano, si taglia comunque a 6 righe); "Leggi di più" apre il popup con anno,
 * nome e testo completo (un paragrafo per voce di `testo`).
 * SEGNAPOSTO: nomi, anni e testi vengono da Figma e vanno sostituiti con quelli veri.
 */
export type Testimonianza = { nome: string; anno: number; estratto: string; testo: string[] };

export const titoloParlanoDiMe =
  "Titolo della sezione parlano di me lorem ipsum dolor sit amet to consectetuer adipiscing elit lommodo ligula eget dolor massa cum sociis nato amet sunto to";

const estrattoTestimonianza =
  "Lorem ipsum dolor sit amet to manse consectetuer adipiscing elit lommodo ligula eget ipsum dolor sit amet to consectetuer adipiscing elit lommodo ligula eget dodot dolor massa cum sociis nato amet sunto to...”";

const testoTestimonianza = [
  "Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim. Donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu. In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo. Nullam dictum felis eu pede mollis pretium. Integer tincidunt. Cras dapibus. Vivamus elementum semper nisi. Aenean vulputate eleifend tellus. Aenean leo ligula, porttitor eu, consequat vitae, eleifend ac, enim. Aliquam lorem ante, dapibus in, viverra quis, feugiat a, tellus. Phasellus viverra nulla ut metus varius laoreet. Quisque rutrum. Aenean imperdiet. Etiam ultricies nisi vel augue. Curabitur ullamcorper ultricies nisi.",
  "Nam eget dui. Etiam rhoncus. Maecenas tempus, tellus eget condimentum rhoncus, sem quam semper libero, sit amet adipiscing sem neque sed ipsum. Nam quam nunc, blandit vel, luctus pulvinar, hendrerit id, lorem. Maecenas nec odio et ante tincidunt tempus. Donec vitae sapien ut libero venenatis faucibus. Nullam quis ante. Etiam sit amet orci eget eros faucibus tincidunt. Duis leo. Sed fringilla mauris sit amet nibh. Donec sodales sagittis magna. Sed consequat, leo eget bibendum sodales, augue velit cursus nunc, quis gravida magna mi a libero. Fusce vulputate eleifend sapien. Vestibulum purus quam, scelerisque ut, mollis sed, nonummy id, metus. Nullam accumsan lorem in dui. Cras ultricies mi eu turpis hendrerit fringilla. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia Curae; In ac dui quis mi consectetuer lacinia. Nam pretium turpis et arcu. Duis arcu tortor, suscipit eget, imperdiet nec, imperdiet iaculis, ipsum. Sed aliquam ultrices mauris. Integer ante arcu, accumsan a, consectetuer eget, posuere ut, mauris. Praesent adipiscing. Phasellus ullamcorper ipsum rutrum nunc. Nunc nonummy metus. Vestibulum volutpat pretium libero. Cras id dui.",
];

export const testimonianze: Testimonianza[] = [2017, 2019, 2012, 2021, 2015, 2023].map((anno) => ({
  nome: "Nome Cognome",
  anno,
  estratto: estrattoTestimonianza,
  testo: testoTestimonianza,
}));
