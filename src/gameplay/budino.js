import { LARGHEZZA } from "../config.js";
import { testo, fissa } from "./grafica.js";
import { TEMA, pannello, titolo } from "./tema.js";
import { crea_drago } from "./drago.js?v=ricette-1";

export const INGREDIENTI = [
  { id: "pane", nome: "Pane", zona: 0 },
  { id: "latte", nome: "Latte", zona: 1 },
  { id: "uovo", nome: "Uovo", zona: 2 },
  { id: "miele", nome: "Miele", zona: 0 },
  { id: "cacao", nome: "Cacao", zona: 1 },
  { id: "peperoncino", nome: "Peperoncino", zona: 2 },
];

export const EXTRA = INGREDIENTI.slice(3);
export function ricetta_per(extra) {
  if (extra.has("peperoncino")) return { nome: "Budino piccante", umore: "arrabbiato", colore: 0xf06a45 };
  if (extra.has("miele")) return { nome: extra.has("cacao") ? "Budino miele e cacao" : "Budino al miele", umore: "contento", colore: 0xffd26e };
  return { nome: "Budino al cacao amaro", umore: "triste", colore: 0x9878bb };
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
    prepara(extra = []) {
      const selezione = new Set(extra);
      if (!this.base_pronta || impasto_pronto || drago_sconfitto || !selezione.size
          || [...selezione].some(id => !EXTRA.some(i => i.id === id) || !raccolti.has(id))) return false;
      ricetta = ricetta_per(selezione);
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
    } else if (id === "miele") {
      g.fillStyle(0xd38c25).fillRoundedRect(8, 10, 26, 27, 6);
      g.fillStyle(0xffd66b).fillRect(8, 19, 26, 10);
      g.fillStyle(0x875434).fillRect(7, 5, 28, 7);
    } else if (id === "cacao") {
      g.fillStyle(0x613a29).fillRoundedRect(7, 5, 28, 32, 3);
      g.lineStyle(2, 0xb47c50).lineBetween(21, 6, 21, 36)
        .lineBetween(8, 16, 34, 16).lineBetween(8, 27, 34, 27);
    } else if (id === "peperoncino") {
      g.fillStyle(0xe34d36).fillEllipse(19, 21, 17, 26);
      g.fillTriangle(16, 29, 29, 30, 30, 38);
      g.lineStyle(4, 0x78a45a).lineBetween(19, 10, 24, 3);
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
  const forno_x = config.zone[3].inizio + 200;
  const suolo = config.suolo;
  function fisso(oggetto) {
    fissa(oggetto);
    oggetto.ph_obj.setDepth(100);
    return oggetto;
  }
  fisso(pannello(s, LARGHEZZA - 204, 143, 232, 254, TEMA.pannello, 0.96));
  fisso(PP.shapes.rectangle_add(s, LARGHEZZA - 318, 143, 4, 254, TEMA.oro, 1));
  fisso(titolo(s, LARGHEZZA - 204, 37, "Dispensa", 28));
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
  const icona_budino = s.add.image(LARGHEZZA - 204, 77, "ricetta-budino-crudo")
    .setScrollFactor(0).setDepth(101).setVisible(false);
  fisso(PP.shapes.rectangle_add(s, LARGHEZZA - 204, 195, 200, 1, TEMA.legno, 0.8));
  const stato_hud = fisso(testo(s, LARGHEZZA - 204, 230, "", 12));
  stato_hud.ph_obj.setWordWrapWidth(208).setAlign("center");
  let messaggio_precedente;
  function aggiorna_hud() {
    const budino_creato = stato.impasto_pronto && !stato.drago_sconfitto;
    slots_ingredienti.forEach(slot => { slot.visibility.hidden = budino_creato; });
    etichette_ingredienti.forEach(etichetta => { etichetta.visibility.hidden = budino_creato; });
    icone_hud.forEach((icona, indice) => {
      icona.setVisible(!budino_creato && stato.raccolti.has(INGREDIENTI[indice].id));
    });
    slot_budino.visibility.hidden = !budino_creato;
    etichetta_budino.visibility.hidden = !budino_creato;
    const texture_budino = stato.cotto ? "ricetta-budino-cotto" : "ricetta-budino-crudo";
    if (icona_budino.texture.key !== texture_budino) icona_budino.setTexture(texture_budino);
    icona_budino.setVisible(budino_creato).setTint(stato.ricetta?.colore ?? 0xffffff);
    PP.shapes.text_change(etichetta_budino, stato.ricetta?.nome ?? "Budino");
    const messaggio = stato.drago_sconfitto ? `Drago ${stato.umore} · puoi passare!` : stato.cotto
      ? drago ? "Budino pronto · offri al drago" : "Budino pronto"
      : stato.impasto_pronto ? "Ingredienti inseriti · cuoci al forno (zona 4)"
        : stato.base_pronta ? "Scegli gli aromi al forno · zona 4" : "Raccogli la base · cerca gli aromi sulle terrazze nascoste";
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

  // Il forno si trova all’inizio della zona 4.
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
  const crafting = fisso(pannello(s, LARGHEZZA / 2, 435, 720, 230, TEMA.pannello, 0.98));
  const testo_crafting = fisso(testo(s, LARGHEZZA / 2, 435, "", 17));
  testo_crafting.ph_obj.setWordWrapWidth(680).setAlign("center");
  crafting.visibility.hidden = testo_crafting.visibility.hidden = true;

  function aggiorna(delta = 1000 / PP.game.get_physics_fps(s)) {
    aggiorna_hud();
    for (const segreto of segreti) {
      const vicino = Math.abs(meg.geometry.x - segreto.x) < 150
        && Math.abs(meg.geometry.y - segreto.y) < 120;
      segreto.nome.visibility.hidden = !vicino;
      segreto.icona.setAlpha(vicino ? 1 : 0.35);
      segreto.nascondiglio.setAlpha(vicino ? 0.25 : 1);
    }
    crafting.visibility.hidden = testo_crafting.visibility.hidden = true;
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
    if (vicino(forno_x)) {
      crafting.visibility.hidden = testo_crafting.visibility.hidden = false;
      if (!stato.impasto_pronto && !stato.drago_sconfitto) {
        EXTRA.forEach((ingrediente, indice) => {
          if (PP.interactive.kb.is_key_just_down(s, [PP.key_codes.ONE, PP.key_codes.TWO, PP.key_codes.THREE][indice])
              && stato.raccolti.has(ingrediente.id)) {
            if (selezionati.has(ingrediente.id)) selezionati.delete(ingrediente.id);
            else selezionati.add(ingrediente.id);
          }
        });
      }
      if (PP.interactive.kb.is_key_just_down(s, PP.key_codes.R) && stato.ricomincia()) selezionati.clear();
      if (premuto) {
        if (stato.impasto_pronto) stato.cucina();
        else stato.prepara(selezionati);
      }
      const elenco = EXTRA.map((i, n) => `${n + 1} · ${i.nome}: ${!stato.raccolti.has(i.id) ? "da raccogliere" : selezionati.has(i.id) ? "inserito" : "disponibile"}`).join("\n");
      PP.shapes.text_change(testo_crafting, "FORNO · Crea il tuo budino\n"
        + `Base: ${stato.base_pronta ? "pane, latte e uovo pronti" : "mancano pane, latte o uovo"}\n`
        + elenco + "\nMiele: dolce · Cacao: amaro · Peperoncino: piccante"
        + "\nIl miele addolcisce il cacao; il peperoncino prevale."
        + "\n1 / 2 / 3: aggiungi o togli · R: svuota il forno");
      messaggio = stato.drago_sconfitto ? `Il drago è ${stato.umore}, ma ti lascia passare! Raggiungi l’arrivo.`
        : stato.cotto ? `${stato.ricetta.nome} pronto! Portalo al drago · R per rifarlo`
        : stato.impasto_pronto ? `${stato.ricetta.nome} · Premi E per cuocere`
        : !stato.base_pronta ? "Raccogli pane, latte e uovo per la base"
        : !selezionati.size ? "Seleziona almeno un aroma con 1, 2 o 3"
        : "Premi E per inserire la combinazione nel forno";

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
