import { registra_livello } from "../gameplay/livello.js?v=checkpoint-1";

// Un unico livello continuo: ogni zona occupa 5.000 px.
const LUNGHEZZA_ZONA = 5000;
const LUNGHEZZA = LUNGHEZZA_ZONA * 4;
const ZONE = [
  { inizio: 0, fine: 5000, skin: "zona1", sfondo: "provasfondo1" },
  { inizio: 5000, fine: 10000, skin: "roccia", sfondo: "provasfondo1" },
  { inizio: 10000, fine: 15000, skin: null, sfondo: null },
  { inizio: 15000, fine: 20000, skin: null, sfondo: null },
];
const SUOLO = 620;
// Dal primo salto di riscaldamento ai vuoti da 320–360 px: il salto
// singolo copre circa 265 px, il doppio circa 450 px (gravità 2000).
const TERRENI = [
  [0, 900], [1120, 560], [2000, 580],
  [2920, 540], [3820, 480], [4640, 360],
  [5000, 1100], [6320, 1000], [7580, 1000], [8840, 1160],
  ...ZONE.slice(2).map(zona => [zona.inizio, zona.fine - zona.inizio]),
];
// Percorso basso: salti brevi alternati a terrazze su cui recuperare il doppio salto.
// Le deviazioni segrete salgono a gradini e chiedono di tornare verso sinistra.
const PIATTAFORME = [
  // Zona 1: ponti sui vuoti e primo percorso segreto sopra la fattoria.
  [930, 400, 220], [1248, 490, 180],
  [1864, 400, 220],
  [2200, 490, 150], [2410, 360, 140], [2220, 210, 120],
  [2656, 490, 220], [3110, 450, 160], [3468, 490, 220],
  [3970, 490, 150], [4200, 370, 160], [4440, 450, 150], [4672, 490, 220],
  // Zona 2: terrazze alternate e una deviazione di ritorno sopra il sentiero.
  [5808, 490, 150], [6110, 400, 220],
  [6600, 490, 150], [6820, 360, 140], [6640, 210, 120],
  [7160, 450, 160], [7420, 490, 180], [7921, 380, 220],
  [8260, 490, 150], [8490, 370, 150], [8740, 470, 160],
  [9090, 490, 150], [9370, 380, 220], [9778, 490, 180],
  // Zona 3: archi di salto sopra gli elfi; l'aroma premia l'esplorazione in alto.
  [10440, 490, 160], [10670, 370, 160], [10900, 450, 180],
  [11500, 490, 150], [11720, 360, 140], [11540, 210, 120],
  [12380, 490, 160], [12610, 370, 160], [12850, 450, 180],
  [13480, 490, 160], [13710, 370, 160], [13960, 450, 180],
  [14540, 490, 180],
  // Zona 4: salite e discese più scorrevoli prima dell'incontro col drago.
  [15500, 490, 180], [15740, 370, 160], [15980, 450, 180],
  [16420, 490, 180], [16660, 370, 160], [16900, 450, 180],
  [17300, 490, 180], [17540, 370, 160], [17780, 490, 200],
];

const ARCIERI = [
  [5620], [8031, 380], [9480, 380],
];
const PATTUGLIE_ELFI = [
  [10500, 11000], [12480, 13000], [13900, 14400],
];
const DRAGO_ATTIVO = true;
const CHECKPOINT = [2060, 4969, 7060, 9960, 12060, 14960, 17060,];
const PATTUGLIE_TOPI = [
  [1360, 1560, { velocita: 0.65 }],
  [3100, 3240, { velocita: 0.7 }],
  [980, 1100, { quota: 400, velocita: 0.55 }],
  [1920, 2020, { quota: 400, velocita: 0.45 }],
];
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

const BATTUTE_FIGLIA_FATTORE = [
  ["Meg", "Ciao, di chi è questa fattoria?"],
  ["Figlia del fattore", "È di mio padre. Io sono sua figlia. Quello che vedete è ciò che resta delle nostre mucche: il drago se le mangia una dopo l'altra."],
  ["Meg", "Un brutto affare. Anch'io ho a che fare con quel drago, per questo sono in cammino. Devo preparare dei budini di pane e mi mancano ancora degli ingredienti. Per caso avete…"],
  ["Figlia del fattore", "Qualcosa ci sarà, in fattoria, ma non spetta a me dire cosa si dà e cosa no. Decide mio padre. Io faccio solo quello che mi dice."],
  ["Meg", "Non mi sembra un lavoro che ti piaccia molto."],
  ["Figlia del fattore", "Da piccola sognavo di diventare cavaliere e servire la regina. Lo dissi a mio padre e lui me lo vietò. Diceva che i cavalieri sono uomini, che una ragazza deve imparare a occuparsi della casa e della famiglia. Così il mio sogno è rimasto un sogno."],
  ["Meg", "Ma sei sicura che non saresti stata una brava cavaliere?"],
  ["Figlia del fattore", "Non mi ha mai dato la possibilità di provarci."],
  ["Meg", "Allora non è stato il tuo talento a fermarti. È stata la sua decisione."],
  ["Figlia del fattore", "Non ci avevo mai pensato in questo modo."],
  ["Meg", "A volte basta qualcuno che ci ricordi che possiamo scegliere."],
  ["Figlia del fattore", "Forse un giorno avrò il coraggio di inseguire di nuovo il mio sogno."],
  ["Meg", "Chissà, magari un giorno sarai proprio tu a proteggere la regina."],
  ["Figlia del fattore", "E magari sarò anche una cavaliere migliore di tanti uomini."],
  ["Figlia del fattore", "Le cose che cerca le trovate poco più in là. Io non ho visto niente, e voi non avete chiesto niente."],
];

const BATTUTE_APPRENDISTA = [
  ["Apprendista", "Il mio maestro aveva riconosciuto il mio talento. Diceva che ero brava, e io credo di esserlo. Ma nessuno mi prende sul serio."],
  ["Meg", "Allora perché non sei diventata un'ammazzadraghi?"],
  ["Meg", "Dovresti farti sentire."],
  ["Apprendista", "Perché nessuno vuole affidarmi una missione. Quando mi presento, ridono. Dicono che una donna non può affrontare un drago. Ci ho provato."],
  ["Meg", "E tu cosa ne pensi?"],
  ["Apprendista", "Penso che potrei farcela. Ma a volte mi chiedo se abbiano ragione loro."],
  ["Meg", "Se il tuo maestro ha riconosciuto il tuo talento, perché dovresti dubitare di te stessa?"],
  ["Apprendista", "Perché lui era l'unico a crederci."],
  ["Meg", "Non è necessario che tutti credano in te perché tu possa dimostrare quanto vali."],
  ["Apprendista", "Forse hai ragione. Ma come posso dimostrarlo, se nessuno mi dà una possibilità?"],
  ["Meg", "Non lo so. Ma so che non dovresti rinunciare soltanto perché gli altri non riescono a vedere quello che sai fare."],
  ["Meg", "Sto cercando degli ingredienti per un budino. Devo darlo a un drago."],
  ["Meg", "Per tenerlo buono, almeno per un po'."],
  ["Apprendista", "Non è proprio il metodo che mi ha insegnato il mio maestro."],
  ["Apprendista", "Aspetta, forse ho qualcosa che potrebbe esserti utile…"],
  ["Meg", "Grazie. E tu continua ad allenarti, io credo in te!"],
  ["Apprendista", "Lo farò. E un giorno dimostrerò a tutti che il mio maestro aveva ragione."],
  ["Meg", "Non vedo l'ora di sentirlo raccontare."],
];

registra_livello({
  nome: "livello", partenza: 110, arrivo: LUNGHEZZA - 70,
  zone: ZONE,
  skin_terreni: "zona1",
  lunghezza: LUNGHEZZA, suolo: SUOLO,
  terreni: TERRENI, piattaforme: PIATTAFORME, soffitti: SOFFITTI,
  checkpoint: CHECKPOINT,
  arcieri: ARCIERI,
  elfi: PATTUGLIE_ELFI,
  drago_attivo: DRAGO_ATTIVO,
  pattuglie: PATTUGLIE_TOPI,
  venditrice: { x: 810, battute: BATTUTE, ingrediente: "pane" },
  personaggi: [
    { id: "figlia-fattore", nome: "Figlia del fattore", x: 5220,
      colore: "0x96B37B", battute: BATTUTE_FIGLIA_FATTORE },
    { id: "apprendista", nome: "Apprendista", x: 10220,
      colore: "0xB59AE8", battute: BATTUTE_APPRENDISTA, ingrediente: "uovo" },
  ],
  posizioni_ingredienti: {
    latte: { x: 5430, y: SUOLO - 30 },
    miele: { x: 2280, y: 180, segreto: true },
    cacao: { x: 6700, y: 180, segreto: true },
    peperoncino: { x: 11600, y: 180, segreto: true },
  },
});
