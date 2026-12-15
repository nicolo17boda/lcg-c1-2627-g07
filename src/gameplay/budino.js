import { LARGHEZZA } from "../config.js";
import { testo, fissa } from "./grafica.js";
import { TEMA, pannello, titolo } from "./tema.js";
import { crea_drago } from "./drago.js?v=ricette-1";

export const INGREDIENTI = [
  { id: "pane", nome: "Pane", zona: 0 },
  { id: "latte", nome: "Latte", zona: 1 },
  { id: "uovo", nome: "Uova", zona: 2 },
  { id: "zucchero", nome: "Zucchero", zona: 0 },
  { id: "limone", nome: "Limone", zona: 0 },
  { id: "vaniglia", nome: "Vaniglia", zona: 1 },
  { id: "caramello", nome: "Caramello", zona: 1 },
  { id: "rum", nome: "Rum", zona: 2 },
  { id: "uvetta", nome: "Uvetta", zona: 2 },
];

export const EXTRA = INGREDIENTI.slice(3);
export const GIRI_MESCOLATA = 8;

export function consistenza_per(giri) {
  const cambi = giri.slice(1).filter((verso, i) => verso !== giri[i]).length;
  return cambi >= 6 ? "cremoso" : cambi >= 3 ? "rustico" : "compatto";
}
export function ricetta_per(ingredienti) {
  const numero = new Set(ingredienti).size;
  const livello = numero >= 7 ? "Gourmet" : numero >= 4 ? "Pasticceria" : "Base";
  return {
    nome: numero >= 7 ? "Budino gourmet" : numero >= 4 ? "Budino da pasticceria" : "Budino artigianale",
    livello, numero_ingredienti: numero,
    ingredienti: [...new Set(ingredienti)],
    umore: numero >= 7 ? "estremamente contento" : numero >= 4 ? "felice" : "deluso",
    colore: numero >= 7 ? 0xffd26e : numero >= 4 ? 0xd99b68 : 0xb9a68c,
  };
}

function ingrediente_regalato(config, id) {
  return id === config.venditrice?.ingrediente
    || (config.personaggi || []).some(personaggio => personaggio.ingrediente === id);
}

// Stato della partita, indipendente dagli oggetti ricreati dopo una caduta.
export function crea_stato_budino(config, casuale = Math.random) {
  const occupate = Object.values(config.posizioni_ingredienti || {}).map(p => p.x);
  const posizioni = INGREDIENTI.map(({ id, zona }) => {
    if (ingrediente_regalato(config, id)) return null;
    if (config.posizioni_ingredienti?.[id]) return { ...config.posizioni_ingredienti[id] };
    const limiti = config.zone[zona];
    const candidati = [];
    for (const [inizio, larghezza] of config.terreni) {
      const da = Math.max(inizio + 90, limiti.inizio + 450);
      const a = Math.min(inizio + larghezza - 90, limiti.fine - 300);
      for (let x = da; x <= a; x += 80) {
        const pericolo = (config.spine || []).some(([sx, l]) => x >= sx - 60 && x <= sx + l + 60);
        const topo = (config.pattuglie || []).some(([sx, dx, opzioni]) =>
          (!opzioni?.quota || opzioni.quota === config.suolo) && x >= sx - 100 && x <= dx + 100);
        const arciere = (config.arcieri || []).some(([ax, quota]) =>
          (!quota || quota === config.suolo) && Math.abs(x - ax) < 160);
        const elfo = (config.elfi || []).some(([sx, dx]) => x >= sx - 100 && x <= dx + 100);
        if (!pericolo && !topo && !arciere && !elfo && occupate.every(px => Math.abs(px - x) >= 100)) candidati.push(x);
      }
    }
    if (!candidati.length) throw new Error(`Nessuna posizione sicura per l'ingrediente della zona ${zona + 1}`);
    const x = candidati[Math.floor(casuale() * candidati.length)];
    occupate.push(x);
    return { x, y: config.suolo - 30 };
  });
  // Mescola i sei ingredienti tra i nascondigli sicuri una sola volta per partita.
  // I regali degli NPC restano fissi e una caduta conserva questa distribuzione.
  const indici_opzionali = INGREDIENTI.flatMap((ingrediente, indice) =>
    EXTRA.includes(ingrediente) && posizioni[indice] ? [indice] : []);
  for (let i = indici_opzionali.length - 1; i > 0; i--) {
    const j = Math.floor(casuale() * (i + 1));
    const a = indici_opzionali[i], b = indici_opzionali[j];
    [posizioni[a], posizioni[b]] = [posizioni[b], posizioni[a]];
  }
  const raccolti = new Set();
  let ricetta = null, umore = null;
  let impasto_pronto = false, cotto = false, drago_sconfitto = false;
  return {
    posizioni, raccolti,
    get ricetta() { return ricetta; },
    get umore() { return umore; },
    get base_pronta() { return INGREDIENTI.slice(0, 3).every(i => raccolti.has(i.id)); },
    get impasto_pronto() { return impasto_pronto; },
    get cotto() { return cotto; },
    get drago_sconfitto() { return drago_sconfitto; },
    raccogli(id) {
      if (!INGREDIENTI.some(i => i.id === id) || raccolti.has(id)) return false;
      raccolti.add(id);
      return true;
    },
    prepara(ingredienti = [], giri = []) {
      const selezione = new Set(ingredienti);
      if (impasto_pronto || drago_sconfitto || giri.length !== GIRI_MESCOLATA
          || giri.some(verso => verso !== "sinistra" && verso !== "destra")
          || [...selezione].some(id => !INGREDIENTI.some(i => i.id === id) || !raccolti.has(id))) return false;
      ricetta = ricetta_per(selezione);
      ricetta.consistenza = consistenza_per(giri);
      impasto_pronto = true;
      return true;
    },
    ricomincia() {
      if (drago_sconfitto) return false;
      impasto_pronto = false;
      cotto = false;
      ricetta = null;
      return true;
    },
    cucina() {
      if (!impasto_pronto || cotto) return false;
      cotto = true;
      return true;
    },
    offri() {
      if (!cotto || drago_sconfitto) return false;
      umore = ricetta.umore;
      drago_sconfitto = true;
      return true;
    },
  };
}

function prepara_icone(s) {
  for (const id of [...INGREDIENTI.map(i => i.id), "budino-crudo", "budino-cotto"]) {
    if (s.textures.exists("ricetta-" + id)) continue;
    const g = s.make.graphics({ x: 0, y: 0, add: false });
    if (id === "pane") {
      g.fillStyle(0x9e602f).fillRoundedRect(2, 10, 36, 23, 6);
      g.fillStyle(0xe9b86c).fillRoundedRect(4, 6, 32, 23, 8);
      g.lineStyle(3, 0xffdf9b).lineBetween(11, 11, 15, 19).lineBetween(22, 10, 26, 18);
    } else if (id === "latte") {
      g.fillStyle(0xe7f2ed).fillRect(10, 11, 22, 25);
      g.fillStyle(0x83bdcf).fillRect(10, 20, 22, 9);
      g.fillStyle(0xc0dce4).fillTriangle(10, 11, 21, 3, 32, 11);
      g.fillStyle(0x568ca4).fillRect(19, 2, 13, 5);
    } else if (id === "uovo") {
      g.fillStyle(0xd6bfa0).fillEllipse(21, 23, 24, 30);
      g.fillStyle(0xffefd3).fillEllipse(18, 20, 20, 28);
    } else if (id === "limone") {
      g.fillStyle(0xf4d34f).fillEllipse(20, 23, 32, 23);
      g.fillStyle(0x719557).fillEllipse(27, 8, 15, 7);
    } else if (id === "vaniglia") {
      g.lineStyle(5, 0x684329).lineBetween(12, 34, 24, 6).lineBetween(22, 35, 29, 10);
      g.fillStyle(0xffefd3).fillCircle(12, 12, 7);
    } else if (id === "uvetta") {
      g.fillStyle(0x684064);
      for (const [x, y] of [[13, 12], [25, 12], [9, 23], [21, 24], [29, 27], [17, 33]]) g.fillEllipse(x, y, 10, 9);
    } else if (id === "rum") {
      g.fillStyle(0x73916a).fillRoundedRect(9, 12, 24, 26, 5).fillRect(16, 3, 10, 12);
      g.fillStyle(0xe9cc8e).fillRect(10, 22, 22, 9);
      g.fillStyle(0x70462d).fillRect(15, 2, 12, 5);
    } else if (id === "zucchero") {
      g.fillStyle(0xe7e1d4).fillRoundedRect(6, 6, 29, 31, 4);
      g.fillStyle(0x86bac9).fillRect(6, 17, 29, 12);
      g.fillStyle(0xffffff).fillRect(16, 19, 9, 8);
    } else if (id === "caramello") {
      g.fillStyle(0xba6a2c).fillRoundedRect(8, 10, 26, 27, 6);
      g.fillStyle(0xefbb68).fillRect(8, 19, 26, 10);
      g.fillStyle(0x875434).fillRect(7, 5, 28, 7);
    } else if (id === "budino-crudo") {
      g.fillStyle(0xe6ddd0).fillEllipse(20, 33, 38, 10);
      g.fillStyle(0xf1e8c8).fillRoundedRect(5, 12, 30, 21, 6);
      g.fillStyle(0xf8f2de).fillEllipse(20, 13, 30, 10);
    } else {
      g.fillStyle(0xe6ddd0).fillEllipse(20, 33, 38, 10);
      g.fillStyle(0xc88b44).fillRoundedRect(5, 12, 30, 21, 6);
      g.fillStyle(0x8f4d28).fillEllipse(20, 13, 30, 10);
    }
    g.generateTexture("ricetta-" + id, 40, 40);
    g.destroy();
  }
}

export function crea_missione_budino(s, {
  stato, config, meg, blocchi, bloccato, on_colpito, on_lancia_budino,
}) {
  prepara_icone(s);
  const banco_x = config.zone[3].inizio + 80;
  const forno_x = banco_x + 320;
  const suolo = config.suolo;
  function fisso(oggetto) {
    fissa(oggetto);
    oggetto.ph_obj.setDepth(100);
    return oggetto;
  }
  let dispensa_aperta = false;
  const cornice_dispensa = [
    fisso(pannello(s, LARGHEZZA - 204, 177, 232, 322, TEMA.pannello, 0.96)),
    fisso(PP.shapes.rectangle_add(s, LARGHEZZA - 318, 177, 4, 322, TEMA.oro, 1)),
    fisso(testo(s, LARGHEZZA - 204, 37, "I · Chiudi dispensa", 15)),
  ];
  const richiamo_dispensa = [
    fisso(pannello(s, LARGHEZZA - 204, 37, 180, 38, TEMA.pannello, 0.96)),
    fisso(testo(s, LARGHEZZA - 204, 37, "I · Apri dispensa", 15)),
  ];
  const slots_ingredienti = [];
  const etichette_ingredienti = [];
  const icone_hud = INGREDIENTI.map((ingrediente, indice) => {
    const x = LARGHEZZA - 278 + (indice % 3) * 74;
    const y = 77 + Math.floor(indice / 3) * 68;
    const slot = fisso(pannello(s, x, y, 54, 48, TEMA.legno));
    slots_ingredienti.push(slot);
    etichette_ingredienti.push(fisso(testo(s, x, y + 34, ingrediente.nome, 10)));
    const icona = s.add.image(x, y, "ricetta-" + ingrediente.id)
      .setScrollFactor(0).setDepth(101).setVisible(stato.raccolti.has(ingrediente.id));
    return icona;
  });
  const slot_budino = fisso(pannello(s, LARGHEZZA - 204,
    77, 54, 48, TEMA.legno));
  slot_budino.visibility.hidden = true;
  const etichetta_budino = fisso(testo(s, LARGHEZZA - 204, 113, "Budino", 12));
  etichetta_budino.visibility.hidden = true;
  etichetta_budino.ph_obj.setWordWrapWidth(208).setAlign("center");
  const icona_budino = s.add.image(LARGHEZZA - 204, 77, "ricetta-budino-crudo")
    .setScrollFactor(0).setDepth(101).setVisible(false);
  const separatore_dispensa = fisso(PP.shapes.rectangle_add(s, LARGHEZZA - 204, 263, 200, 1, TEMA.legno, 0.8));
  const stato_hud = fisso(testo(s, LARGHEZZA - 204, 298, "", 12));
  stato_hud.ph_obj.setWordWrapWidth(208).setAlign("center");
  let messaggio_precedente;
  function aggiorna_hud() {
    cornice_dispensa.forEach(elemento => { elemento.visibility.hidden = !dispensa_aperta; });
    richiamo_dispensa.forEach(elemento => { elemento.visibility.hidden = dispensa_aperta; });
    stato_hud.visibility.hidden = !dispensa_aperta;
    const budino_creato = stato.impasto_pronto && !stato.drago_sconfitto;
    slots_ingredienti.forEach(slot => { slot.visibility.hidden = !dispensa_aperta || budino_creato; });
    etichette_ingredienti.forEach((etichetta, indice) => {
      etichetta.visibility.hidden = !dispensa_aperta || budino_creato
        || !stato.raccolti.has(INGREDIENTI[indice].id);
    });
    icone_hud.forEach((icona, indice) => {
      icona.setVisible(dispensa_aperta && !budino_creato && stato.raccolti.has(INGREDIENTI[indice].id));
    });
    slot_budino.visibility.hidden = !dispensa_aperta || !budino_creato;
    etichetta_budino.visibility.hidden = !dispensa_aperta || !budino_creato;
    const texture_budino = stato.cotto ? "ricetta-budino-cotto" : "ricetta-budino-crudo";
    if (icona_budino.texture.key !== texture_budino) icona_budino.setTexture(texture_budino);
    icona_budino.setVisible(dispensa_aperta && budino_creato).setTint(stato.ricetta?.colore ?? 0xffffff);
    PP.shapes.text_change(etichetta_budino, stato.ricetta?.nome ?? "Budino");
    const messaggio = stato.drago_sconfitto ? `Drago ${stato.umore} · puoi passare!` : stato.cotto
      ? drago ? "Budino pronto · offri al drago" : "Budino pronto"
      : stato.impasto_pronto ? "Impasto pronto · cuoci al forno (zona 4)"
        : "";
    const altezza_dispensa = messaggio ? 322 : 244;
    for (const elemento of cornice_dispensa.slice(0, 2)) {
      elemento.geometry.scale_y = altezza_dispensa / 322;
      elemento.geometry.y = 16 + altezza_dispensa / 2;
    }
    separatore_dispensa.visibility.hidden = !dispensa_aperta || !messaggio;
    stato_hud.visibility.hidden = !dispensa_aperta || !messaggio;
    if (messaggio !== messaggio_precedente) {
      PP.shapes.text_change(stato_hud, messaggio);
      messaggio_precedente = messaggio;
    }
  }
  const segreti = [];
  INGREDIENTI.forEach((ingrediente, indice) => {
    if (ingrediente_regalato(config, ingrediente.id)) return;
    if (stato.raccolti.has(ingrediente.id)) return;
    const { x, y, segreto } = stato.posizioni[indice];
    const corpo = PP.shapes.rectangle_add(s, x, y, 44, 50, "0x000000", 0);
    PP.physics.add(s, corpo, PP.physics.type.STATIC);
    const icona = s.add.image(x, y, "ricetta-" + ingrediente.id);
    const nome = testo(s, x, y - 36, ingrediente.nome, 15);
    let nascondiglio;
    if (segreto) {
      // Foglie decorative: suggeriscono un oggetto senza svelarne il nome da lontano.
      nascondiglio = s.add.graphics().setDepth(2);
      nascondiglio.fillStyle(0x354c3c).fillEllipse(x - 18, y + 15, 44, 24)
        .fillEllipse(x + 18, y + 14, 40, 27);
      nascondiglio.fillStyle(0x66805a).fillEllipse(x - 27, y + 8, 16, 22)
        .fillEllipse(x + 25, y + 5, 14, 24);
      nascondiglio.fillStyle(0xc6a15b, 0.7).fillCircle(x, y - 12, 2);
      nome.visibility.hidden = true;
      icona.setAlpha(0.35);
      segreti.push({ x, y, nome, icona, nascondiglio });
    }
    PP.physics.add_overlap_f(s, meg, corpo, () => {
      if (bloccato() || !stato.raccogli(ingrediente.id)) return;
      if (nascondiglio) {
        const indice_segreto = segreti.findIndex(oggetto => oggetto.icona === icona);
        if (indice_segreto >= 0) segreti.splice(indice_segreto, 1);
        nascondiglio.destroy();
      }
      PP.shapes.destroy(corpo);
      PP.shapes.destroy(nome);
      icona.destroy();
      aggiorna_hud();
    });
  });

  // Banco e forno separati all’inizio della zona 4.
  s.add.rectangle(banco_x, suolo - 56, 144, 18, 0x9a7048);
  for (const dx of [-54, 54]) s.add.rectangle(banco_x + dx, suolo - 25, 12, 50, 0x59402d);
  s.add.ellipse(banco_x, suolo - 78, 64, 30, 0xe7d6b3);
  s.add.ellipse(banco_x, suolo - 84, 56, 16, 0xb99065);
  testo(s, banco_x, suolo - 145, "Banco del budino", 19);
  s.add.rectangle(forno_x, suolo - 34, 82, 68, 0x795a49);
  s.add.rectangle(forno_x, suolo - 27, 48, 44, 0x24212b);
  s.add.rectangle(forno_x, suolo - 16, 34, 12, 0xefad50);
  s.add.rectangle(forno_x, suolo - 72, 94, 10, 0xb99a7c);
  testo(s, forno_x, suolo - 145, "Forno · E", 19);
  const budino = s.add.image(forno_x, suolo - 98, "ricetta-budino-crudo").setVisible(false);
  const drago = config.drago_attivo === false ? null : crea_drago(s, {
    config, meg, stato, blocchi, bloccato, on_colpito, on_lancia_budino,
  });
  const puo_completare = () => stato.cotto && (!drago || stato.drago_sconfitto);
  const pannello_invito = fisso(pannello(s, LARGHEZZA / 2, 650, 1040, 64, TEMA.pannello, 0.96));
  pannello_invito.visibility.hidden = true;
  const invito = fisso(testo(s, LARGHEZZA / 2, 650, "", 18));
  invito.ph_obj.setWordWrapWidth(1000).setAlign("center");
  invito.visibility.hidden = true;
  let invito_precedente;
  const selezionati = new Set();
  let giri = [];
  function svuota_banco() {
    selezionati.clear();
    giri = [];
  }
  const crafting = fisso(pannello(s, 500, 377, 840, 450, TEMA.pannello, 0.98));
  const intestazione = fisso(titolo(s, 500, 181, "Banco del budino", 32));
  const slot = INGREDIENTI.map((ingrediente, i) => {
    const x = 500 + (i % 3 - 1) * 260;
    const y = 247 + Math.floor(i / 3) * 76;
    return {
      fondo: fisso(pannello(s, x, y, 242, 68, TEMA.legno)),
      titolo: fisso(testo(s, x, y - 15, `${i + 1} · ${ingrediente.nome}`, 16)),
      valore: fisso(testo(s, x, y + 15, "", 13)),
    };
  });
  const testo_crafting = fisso(testo(s, 500, 516, "", 15));
  testo_crafting.ph_obj.setWordWrapWidth(800).setAlign("center");
  const elementi_crafting = [crafting, intestazione, testo_crafting,
    ...slot.flatMap(elemento => [elemento.fondo, elemento.titolo, elemento.valore])];
  function mostra_banco(visibile) {
    elementi_crafting.forEach(elemento => { elemento.visibility.hidden = !visibile; });
  }
  mostra_banco(false);

  function aggiorna(delta = 1000 / PP.game.get_physics_fps(s)) {
    if (!bloccato() && PP.interactive.kb.is_key_just_down(s, PP.key_codes.I)) {
      dispensa_aperta = !dispensa_aperta;
    }
    aggiorna_hud();
    for (const segreto of segreti) {
      const vicino = Math.abs(meg.geometry.x - segreto.x) < 70
        && Math.abs(meg.geometry.y - segreto.y) < 40;
      segreto.nome.visibility.hidden = !vicino;
      segreto.icona.setAlpha(vicino ? 1 : 0.35);
      segreto.nascondiglio.setAlpha(vicino ? 0.25 : 1);
    }
    mostra_banco(false);
    if (bloccato()) {
      invito.visibility.hidden = true;
      pannello_invito.visibility.hidden = true;
      drago?.aggiorna(delta);
      return;
    }
    const vicino = x => Math.abs(meg.geometry.x - x) < 135 && Math.abs(meg.geometry.y - (suolo - 54)) < 110;
    let messaggio = "";
    const premuto = PP.interactive.kb.is_key_just_down(s, PP.key_codes.E);
    const messaggio_drago = drago?.aggiorna(delta, premuto) ?? "";
    if (vicino(banco_x)) {
      mostra_banco(true);
      if (PP.interactive.kb.is_key_just_down(s, PP.key_codes.R) && stato.ricomincia()) svuota_banco();
      if (!stato.impasto_pronto && !stato.drago_sconfitto) {
        const tasti = ["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE"];
        INGREDIENTI.forEach((ingrediente, i) => {
          if (PP.interactive.kb.is_key_just_down(s, PP.key_codes[tasti[i]]) && stato.raccolti.has(ingrediente.id)) {
            if (selezionati.has(ingrediente.id)) selezionati.delete(ingrediente.id);
            else selezionati.add(ingrediente.id);
            giri = [];
          }
        });
        const sinistra = PP.interactive.kb.is_key_just_down(s, PP.key_codes.J);
        const destra = PP.interactive.kb.is_key_just_down(s, PP.key_codes.K);
        if (sinistra !== destra) {
          giri.push(sinistra ? "sinistra" : "destra");
          if (giri.length === GIRI_MESCOLATA) stato.prepara(selezionati, giri);
        }
      }
      slot.forEach((elemento, i) => {
        const id = INGREDIENTI[i].id;
        PP.shapes.text_change(elemento.valore, selezionati.has(id) ? "Inserito · premi per togliere"
          : stato.raccolti.has(id) ? "Disponibile · premi per inserire" : i < 3 ? "Da ricevere dall’NPC" : "Da trovare nel mondo");
      });
      const anteprima = ricetta_per(selezionati);
      PP.shapes.text_change(testo_crafting, stato.impasto_pronto
        ? `${stato.ricetta.nome} · ${stato.ricetta.numero_ingredienti}/9 ingredienti · ${stato.ricetta.consistenza}\n${stato.cotto ? "Già cotto" : "Impasto pronto! Portalo al forno a destra."}\nR: svuota e ricomincia`
        : `${selezionati.size}/9 inseriti · ${anteprima.nome} · Drago ${anteprima.umore}\n0–3: Artigianale · 4–6: Da pasticceria · 7–9: Gourmet\nJ / K: mescola nei due versi (${giri.length}/${GIRI_MESCOLATA}) · R: svuota\nAlterna: cremoso · Qualche cambio: rustico · Stesso verso: compatto`);
      messaggio = stato.drago_sconfitto ? "Il drago ti lascia passare! Raggiungi l’arrivo."
        : stato.impasto_pronto ? "Budino creato · vai al forno a destra oppure premi R per rifarlo"
        : "1–9: aggiungi o togli ingredienti · J / K: mescola, anche con zero ingredienti";
    } else if (vicino(forno_x)) {
      if (premuto) stato.cucina();
      messaggio = stato.drago_sconfitto ? "Raggiungi l’arrivo!"
        : stato.cotto ? `${stato.ricetta.nome} pronto! ${drago ? "Portalo al drago" : "Raggiungi l’arrivo"}`
        : stato.impasto_pronto ? `${stato.ricetta.nome} · Premi E per cuocere`
        : "Prepara prima l’impasto al banco a sinistra";
    } else if (messaggio_drago) {
      messaggio = messaggio_drago;
    } else if (meg.geometry.x > config.arrivo - 180 && !puo_completare()) {
      messaggio = drago
        ? "Prima devi cucinare il budino e dopo farlo mangiare al drago"
        : "Prima devi cucinare il budino";
    }
    invito.visibility.hidden = !messaggio;
    pannello_invito.visibility.hidden = !messaggio;
    if (messaggio !== invito_precedente) {
      PP.shapes.text_change(invito, messaggio);
      invito_precedente = messaggio;
    }
    budino.setTexture(stato.cotto ? "ricetta-budino-cotto" : "ricetta-budino-crudo");
    budino.setX(stato.cotto ? forno_x : banco_x);
    budino.setTint(stato.ricetta?.colore ?? 0xffffff);
    budino.setVisible(stato.impasto_pronto && !stato.drago_sconfitto);
  }
  aggiorna_hud();
  return {
    aggiorna,
    ricevi_ingrediente(id) {
      if (!stato.raccogli(id)) return false;
      aggiorna_hud();
      return true;
    },
    puo_completare,
    distruggi: () => drago?.distruggi(),
  };
}
