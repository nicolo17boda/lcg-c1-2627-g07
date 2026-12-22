import { font, font_titolo } from "../config.js";

const COLORI = {
  inserito: 0xa8d68c, disponibile: 0xf1cc77, mancante: 0xaaa199,
  testo: "#f2e2be", bordo: 0xc6a15b,
};

export function crea_banco_budino(s, { ingredienti, ingredienti_regalati }) {
  const elementi = [];
  function fisso(oggetto) {
    oggetto.setScrollFactor(0).setDepth(120);
    elementi.push(oggetto);
    return oggetto;
  }
  function scritta(x, y, contenuto, dimensione = 15, origine = 0.5) {
    return fisso(s.add.text(x, y, contenuto, {
      fontFamily: font, fontSize: dimensione, color: COLORI.testo,
    }).setOrigin(origine, 0.5));
  }
  function rettangolo(x, y, w, h, colore, bordo = false) {
    const oggetto = fisso(s.add.rectangle(x, y, w, h, colore));
    if (bordo) oggetto.setStrokeStyle(1, COLORI.bordo);
    return oggetto;
  }
  function icona(x, y, id, misura = 32) {
    return fisso(s.add.image(x, y, "ricetta-" + id).setDisplaySize(misura, misura));
  }
  function freccia_circolare(x, y, verso) {
    const g = fisso(s.add.graphics().setPosition(x, y));
    const r = 10, inizio = -Math.PI / 2;
    const fine = inizio + verso * Math.PI * 1.65;
    g.lineStyle(2, COLORI.disponibile);
    g.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = inizio + (fine - inizio) * i / 24;
      if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.strokePath();
    const xpunta = Math.cos(fine) * r, ypunta = Math.sin(fine) * r;
    const tangente = fine + verso * Math.PI / 2;
    g.fillStyle(COLORI.disponibile);
    g.fillTriangle(xpunta, ypunta,
      xpunta - 7 * Math.cos(tangente) + 4 * Math.sin(tangente),
      ypunta - 7 * Math.sin(tangente) - 4 * Math.cos(tangente),
      xpunta - 7 * Math.cos(tangente) - 4 * Math.sin(tangente),
      ypunta - 7 * Math.sin(tangente) + 4 * Math.cos(tangente));
    return g;
  }

  rettangolo(500, 377, 840, 480, 0x33271f, true);
  scritta(500, 165, "Banco del budino", 32).setFontFamily(font_titolo);
  const slot = ingredienti.map((ingrediente, i) => {
    const x = 200 + (i % 4) * 200;
    const y = 231 + Math.floor(i / 4) * 92;
    const fondo = rettangolo(x, y, 180, 82, 0x302b26, true);
    const accento = rettangolo(x - 86, y, 4, 76, COLORI.mancante);
    rettangolo(x - 65, y - 20, 28, 26, 0x211a17, true);
    scritta(x - 65, y - 20, String(i + 1), 17);
    const immagine = icona(x, y - 8, ingrediente.id, 48);
    const stato = scritta(x, y + 26, "", 13);
    return { fondo, accento, immagine, stato };
  });
  const riepilogo = scritta(500, 389, "", 17);
  const avanzamento = scritta(500, 414, "", 14);
  rettangolo(500, 434, 780, 1, 0x795b3b);
  rettangolo(516, 520, 1, 150, 0x795b3b);

  // Legenda a due colonne: comando a sinistra, azione a destra.
  scritta(153, 451, "Tasti", 14);
  scritta(223, 451, "Azione", 14, 0);
  const righe = [
    [477, "1–8", "Aggiungi / togli ingrediente"],
    [513, "", "Mescola nei due versi"],
    [549, "R", "Svuota e ricomincia"],
    [585, "E", "Cuoci al forno"],
  ];
  for (const [y, tasto, azione] of righe) {
    scritta(153, y, tasto, 16);
    scritta(223, y, azione, 13, 0);
    if (y < 585) rettangolo(308, y + 17, 384, 1, 0x59402d);
  }
  // Frecce disegnate: restano leggibili anche se il font non ha questi glifi.
  scritta(121, 513, "J", 13);
  scritta(171, 513, "K", 13);
  const freccia_j = freccia_circolare(145, 513, -1);
  const freccia_k = freccia_circolare(195, 513, 1);

  scritta(706, 451, "Ricette", 14);
  for (const [y, budino, ingredienti_ricetta] of [
    [479, "budino-base", ["pane", "latte", "uovo"]],
    [519, "budino-agrumato", ["budino-base", "limone", "arancia"]],
    [559, "budino-uvette-rum", ["budino-base", "uvetta", "rum"]],
  ]) {
    icona(557, y, budino);
    scritta(590, y, "=", 18);
    ingredienti_ricetta.forEach((id, i) => {
      icona(628 + i * 90, y, id);
      if (i < 2) scritta(673 + i * 90, y, "+", 18);
    });
  }
  scritta(706, 590, "Alterna i versi per un impasto cremoso", 11);

  return {
    mostra(visibile) { elementi.forEach(elemento => elemento.setVisible(visibile)); },
    aggiorna({ stato, selezionati, giri, ricetta, giri_totali }) {
      slot.forEach((elemento, i) => {
        const id = ingredienti[i].id;
        const inserito = selezionati.has(id), disponibile = stato.raccolti.has(id);
        const colore = inserito ? COLORI.inserito : disponibile ? COLORI.disponibile : COLORI.mancante;
        elemento.fondo.setFillStyle(inserito ? 0x334331 : disponibile ? 0x4a3c2a : 0x302b26);
        elemento.accento.setFillStyle(colore);
        elemento.immagine.setAlpha(disponibile ? 1 : 0.3);
        elemento.stato.setText(inserito ? "Inserito" : disponibile ? "Disponibile"
          : ingredienti_regalati.has(id) ? "Dall’NPC" : "Da trovare")
          .setColor("#" + colore.toString(16).padStart(6, "0"));
      });
      riepilogo.setText(`${ricetta.nome} · ${ricetta.numero_ingredienti}/${ingredienti.length} ingredienti`);
      avanzamento.setText(stato.drago_sconfitto ? "Budino offerto · raggiungi l’arrivo!"
        : stato.impasto_pronto ? `${stato.ricetta.consistenza} · ${stato.cotto ? "Cotto: portalo al drago" : "Impasto pronto: vai al forno a destra"}`
        : !ricetta.base_completa ? "Inserisci i tre ingredienti della base indicati nella legenda"
        : `Mescolata ${giri.length}/${giri_totali} · Drago ${ricetta.umore}`);
      freccia_j.setAlpha(giri.length && giri[giri.length - 1] !== "sinistra" ? 0.4 : 1);
      freccia_k.setAlpha(giri.length && giri[giri.length - 1] !== "destra" ? 0.4 : 1);
    },
  };
}
