import { registra_livello } from "../gameplay/livello.js?v=terreno-zona1-2";

// Un unico livello continuo: ogni zona occupa 5.000 px.
const SPAZIO_INIZIALE = 300;
const LUNGHEZZA_ZONA = 5000;
const LUNGHEZZA = LUNGHEZZA_ZONA * 4;
const ZONE = [
  { inizio: 0, fine: 5000, skin: "zona1", sfondo: "provasfondo1" },
  { inizio: 5000, fine: 10000, skin: "roccia", sfondo: "provasfondo1" },
  { inizio: 10000, fine: 15000, skin: null, sfondo: null },
  { inizio: 15000, fine: 20000, skin: null, sfondo: null },
];
const SUOLO = 620;
const DISTANZA_ISTRUZIONI = 200 + SPAZIO_INIZIALE;
// Dal primo salto di riscaldamento ai vuoti da 320–360 px: il salto
// singolo copre circa 265 px, il doppio circa 450 px (gravità 2000).
const TERRENI = [
  [0, 900], [1120, 560], [2000, 580],
  [2920, 540], [3820, 480], [4640, 360],
  [5000, 1100], [6320, 1000], [7580, 1000], [8840, 1160],
  ...ZONE.slice(2).map(zona => [zona.inizio, zona.fine - zona.inizio]),
];
// Rialzi da 220 px richiedono il doppio salto. Ogni terrazza offre
// spazio per atterrare e attendere i 2 secondi di recupero.
const PIATTAFORME = [
  [930, 400, 220], [1248, 280, 220],
  [1864, 400, 220], [2289, 255, 100], [2656, 470, 220],
  [3110, 400, 100], [3468, 490, 220], [3825, 300, 100],
  [4229, 164, 220], [4672, 470, 220],
  // Zona 2
  [5808, 465, 100], [6110, 320, 220], [6452, 400, 100],
  [6748, 250, 220], [7525, 450, 220], [7921, 300, 220],
  [8424, 400, 100], [8845, 470, 100], [9370, 324, 220],
  [9778, 400, 220],
  // Zona 3
  [10816, 450, 100], [11139, 340, 220], [11523, 445, 100],
  [11871, 290, 220], [12404, 423, 100], [12769, 310, 220],
  [13213, 470, 100], [13726, 450, 220], [14288, 350, 100],
  [14643, 220, 100],
  // Zona 4
  [15370, 490, 220], [15760, 260, 220], [16080, 420, 100],
  [16473, 300, 220], [16844, 490, 200], [17323, 370, 100],
  [17810, 490, 220],
];
const ARCIERI = [
  [5620], [8031, 300], [9480, 324],
];
const PATTUGLIE_ELFI = [
  [10500, 11000], [12480, 13000], [13900, 14400],
];
const DRAGO_ATTIVO = true;
const CHECKPOINT = [2060, 4969, 7060, 9960, 12060, 14960, 17060,];
const PATTUGLIE_TOPI = [
  [530, 790, { grande: false, velocita: 0.65 }],
  [3100, 3240, { grande: true, velocita: 0.7 }],
  [980, 1100, { quota: 400, grande: false, velocita: 0.55 }],
  [1920, 2020, { quota: 400, grande: true, velocita: 0.45 }],
];
const RELIQUIE = [];
// Quindici monete per zona, distribuite su superfici raggiungibili.
const MONETE_ESPLORAZIONE = ZONE.flatMap(zona => {
  const superfici = [
    ...TERRENI.filter(([x]) => x >= zona.inizio && x < zona.fine)
      .map(([x, larghezza]) => [x, SUOLO, larghezza]),
    ...PIATTAFORME.filter(([x]) => x >= zona.inizio && x < zona.fine),
  ].sort((a, b) => a[0] - b[0]);
  return Array.from({ length: 15 }, (_, i) => {
    const indice = i % superfici.length;
    const [x, y, larghezza] = superfici[indice];
    const quantita = Math.ceil((15 - indice) / superfici.length);
    const posizione = Math.floor(i / superfici.length) + 1;
    return [x + larghezza * posizione / (quantita + 1), y - 40];
  });
});

const SOFFITTI = [];
const BATTUTE = [
  ["Venditrice", "Avvicinatevi! C'è tutto quello che può servire. Cosa cercate?"],
  ["Meg", "Sto preparando dei budini di pane e mi mancano ancora degli ingredienti. Mi sembra che tu possa avere proprio quello che cerco."],
  ["Venditrice", "Ce l'ho sicuramente, fatto io, con le mie mani."],
  ["Meg", "Perfetto. Quanto ti devo?"],
  ["Venditrice", "A me niente. Se volete comprare qualcosa, dovete pagare mio marito."],
  ["Meg", "Tuo marito?"],
  ["Venditrice", "Sono io che produco e sono io che vendo. Ma i soldi vanno tutti a lui. È il capo della famiglia, e il capo della famiglia deve avere il pieno controllo di ciò che si guadagna."],
  ["Meg", "E tu non puoi tenere nemmeno una moneta per te?"],
  ["Venditrice", "Non posso gestire niente. Né i guadagni, né la merce, né i miei soldi. Se do via anche solo un pezzo di questa roba senza il suo permesso, è come se rubassi."],
  ["Meg", "Rubare cosa? Quello che hai fatto tu?"],
  ["Venditrice", "Lo so che suona strano. Ma per tutti, qui, ciò che faccio io appartiene a lui."],
  ["Meg", "Non ti sembra ingiusto?"],
  ["Venditrice", "A volte sì. Ma mi hanno sempre detto che è così che funziona una famiglia."],
  ["Meg", "Una famiglia dovrebbe aiutarsi, non togliere a qualcuno il diritto di decidere."],
  ["Venditrice", "Non avevo mai pensato che potesse essere diverso."],
  ["Meg", "Il tuo lavoro ha valore. E anche tu dovresti poter decidere cosa farne."],
  ["Venditrice", "Hai ragione, anche se non so se avrò mai il coraggio di affrontare mio marito, ma grazie di avermi ascoltata."],
  ["Venditrice", "Vai a prendere senza farti vedere. Non voglio farti pagare."],
  ["Meg", "Ma il tuo lavoro merita di essere pagato."],
  ["Venditrice", "Lasciami fare una cosa che ho scelto io. Consideralo un regalo."],
];

registra_livello({
  nome: "livello", partenza: 110, arrivo: LUNGHEZZA - 70,
  zone: ZONE,
  skin_terreni: "zona1",
  lunghezza: LUNGHEZZA, suolo: SUOLO, fine_istruzioni: 110 + DISTANZA_ISTRUZIONI,
  terreni: TERRENI, piattaforme: PIATTAFORME, soffitti: SOFFITTI,
  checkpoint: CHECKPOINT, reliquie: RELIQUIE,
  arcieri: ARCIERI,
  elfi: PATTUGLIE_ELFI,
  drago_attivo: DRAGO_ATTIVO,
  monete: MONETE_ESPLORAZIONE, pattuglie: PATTUGLIE_TOPI,
  venditrice: { x: 220, battute: BATTUTE, ingrediente: "pane" }, mercato: true,
});
