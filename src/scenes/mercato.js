import { LARGHEZZA, ALTEZZA, font as FONT } from "../config.js";
import {
  acquista_padella_argentata, COSTO_PADELLA_ARGENTATA,
  monete_totali, padella_argentata_acquistata,
  acquista_cuore_dorato, cuore_dorato_acquistato, COSTO_CUORE_DORATO,
  acquista_stivali_leggeri, stivali_leggeri_acquistati, COSTO_STIVALI_LEGGERI,
} from "../progressi.js?v=padella-argentata-1";
import {
  BONUS_DANNO_PADELLA_ARGENTATA, BONUS_VELOCITA_RIENTRO_PADELLA_ARGENTATA,
} from "../gameplay/config.js?v=padella-argentata-1";

let esc_rilasciato;
let uscita;

function preload(s) {}

function create(s) {
  uscita = false;
  esc_rilasciato = false;
  PP.shapes.rectangle_add(s, LARGHEZZA / 2, ALTEZZA / 2,
    LARGHEZZA, ALTEZZA, "0x000000", 0.65);
  PP.shapes.rectangle_add(s, LARGHEZZA / 2, ALTEZZA / 2,
    660, 280, "0x292438", 1);
  testo(s, 290, "Vuoi entrare al mercato?", 32);
  for (const [x, etichetta, azione] of [
    [LARGHEZZA / 2 - 140, "Sì", () => crea_bancarelle(s)],
    [LARGHEZZA / 2 + 140, "No", esci],
  ]) {
    const bottone = PP.shapes.rectangle_add(s, x, 410, 220, 64, "0x66518A", 1);
    PP.shapes.text_styled_add(s, x, 410, etichetta, 30,
      FONT, "normal", "0xFFFFFF", null, 0.5, 0.5);
    PP.interactive.mouse.add(bottone, "pointerdown", azione);
    PP.interactive.mouse.add(bottone, "pointerover", () => { bottone.visibility.alpha = 0.7; });
    PP.interactive.mouse.add(bottone, "pointerout", () => { bottone.visibility.alpha = 1; });
  }
}

function crea_bancarelle(s, messaggio = "") {
  s.children.removeAll(true);
  PP.shapes.rectangle_add(s, LARGHEZZA / 2, ALTEZZA / 2,
    LARGHEZZA, ALTEZZA, "0x292438", 1);
  testo(s, 80, "Mercato", 48);
  testo(s, 140, `Monete disponibili: ${monete_totali()}`, 24);
  const bonus_danno = Math.round(BONUS_DANNO_PADELLA_ARGENTATA * 100);
  const bonus_ritorno = Math.round(BONUS_VELOCITA_RIENTRO_PADELLA_ARGENTATA * 100);
  const prodotti = [
    ["Padella argentata", `+${bonus_danno}% danni · +${bonus_ritorno}% velocità di ritorno`,
      COSTO_PADELLA_ARGENTATA, padella_argentata_acquistata, acquista_padella_argentata],
    ["Cuore dorato", "Aggiunge un quarto cuore dorato",
      COSTO_CUORE_DORATO, cuore_dorato_acquistato, acquista_cuore_dorato],
    ["Stivali leggeri", "−25% recupero del doppio salto",
      COSTO_STIVALI_LEGGERI, stivali_leggeri_acquistati, acquista_stivali_leggeri],
  ];
  prodotti.forEach(([nome, descrizione, costo, posseduto, acquista], indice) => {
    const y = 235 + indice * 115;
    PP.shapes.rectangle_add(s, LARGHEZZA / 2, y, 1120, 100, "0x66518A", 1);
    PP.shapes.text_styled_add(s, 110, y - 20, nome, 27,
      FONT, "normal", "0xFFFFFF", null, 0, 0.5);
    PP.shapes.text_styled_add(s, 110, y + 20, descrizione, 18,
      FONT, "normal", "0xFFFFFF", null, 0, 0.5);
    const acquistato = posseduto();
    const bottone = PP.shapes.rectangle_add(s, 1020, y, 300, 60,
      acquistato ? "0x47574F" : "0x8065A8", 1);
    PP.shapes.text_styled_add(s, 1020, y,
      acquistato ? "Acquistato" : `Acquista · ${costo} monete`, 21,
      FONT, "normal", "0xFFFFFF", null, 0.5, 0.5);
    if (!acquistato) {
      PP.interactive.mouse.add(bottone, "pointerdown", () => {
        crea_bancarelle(s, acquista() ? `${nome}: acquisto completato!` : "Monete insufficienti.");
      });
      PP.interactive.mouse.add(bottone, "pointerover", () => { bottone.visibility.alpha = 0.7; });
      PP.interactive.mouse.add(bottone, "pointerout", () => { bottone.visibility.alpha = 1; });
    }
  });
  if (messaggio) testo(s, 540, messaggio, 20);

  const bottone = PP.shapes.rectangle_add(s, LARGHEZZA / 2, 600,
    300, 64, "0x66518A", 1);
  testo(s, 600, "Torna al livello", 28);
  PP.interactive.mouse.add(bottone, "pointerdown", esci);
  PP.interactive.mouse.add(bottone, "pointerover", () => {
    bottone.visibility.alpha = 0.7;
  });
  PP.interactive.mouse.add(bottone, "pointerout", () => {
    bottone.visibility.alpha = 1;
  });
}

function testo(s, y, contenuto, dimensione) {
  PP.shapes.text_styled_add(s, LARGHEZZA / 2, y, contenuto,
    dimensione, FONT, "normal", "0xFFFFFF", null, 0.5, 0.5);
}

function esci() {
  if (uscita) return;
  uscita = true;
  PP.scenes.stop_overlay();
}

function update(s) {
  if (!PP.interactive.kb.is_key_down(s, PP.key_codes.ESC)) esc_rilasciato = true;
  if (esc_rilasciato && PP.interactive.kb.is_key_just_down(s, PP.key_codes.ESC)) esci();
}

function destroy(s) {}

PP.scenes.add("mercato", preload, create, update, destroy);
