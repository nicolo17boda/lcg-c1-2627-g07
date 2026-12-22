import { immagine_hud } from "./skin_hud.js";
import { TEMA, pannello as crea_cornice, titolo as crea_titolo } from "./tema.js";
import { LARGHEZZA, ALTEZZA } from "../config.js";
import { PASSI_TUTORIAL } from "./tutorial.js?v=checkpoint-1";
import { VITE_MAX } from "./config.js?v=checkpoint-1";
import { testo, fissa, adatta_testo } from "./grafica.js";

// Una profondità esplicita mantiene l’HUD sopra gli oggetti creati anche in seguito.
function fissa_hud(elemento, profondita = 100) {
  fissa(elemento);
  elemento.ph_obj.setDepth(profondita);
}


function crea_indicatore_ricarica(s, x, y, icona) {
  const fondo = immagine_hud(s, icona, x, y, 52, 52);
  fondo.visibility.alpha = 0.25;
  const pieno = immagine_hud(s, icona, x, y, 52, 52);
  const elementi = [fondo, pieno];
  for (const elemento of elementi) fissa_hud(elemento);
  let precedente;

  return {
    elementi,
    aggiorna(frazione) {
      const valore = Math.max(0, Math.min(1, frazione));
      if (valore === precedente) return;
      precedente = valore;
      const { width, height } = pieno.ph_obj.frame;
      pieno.ph_obj.setCrop(0, height * (1 - valore), width, height * valore);
      pieno.visibility.hidden = valore === 0;
    },
  };
}

export function crea_hud(s, { immagini, on_comandi }) {
  const { vita: immagine_cuore } = immagini;
  let elementi_hud = [], cuori = [];
  let pannello_tutorial, testo_tutorial;
  let passo_precedente;
  let vite_precedenti;
  let ricarica_salto, ricarica_padella;
  function crea_elementi(s) {
    elementi_hud = [];
    // Risorse e abilità.
    const pannello = immagine_hud(s, immagini.rettangolo_base, 172, 88, 312, 144);
    const divisore = PP.shapes.rectangle_add(s, 174, 68,
      272, 1, TEMA.legno, 0.8);
    const titolo = crea_titolo(s, LARGHEZZA / 2, 40, "Meg", 32);
    const etichetta_salto = testo(s, 96, 140, "Doppio salto", 13);
    ricarica_salto = crea_indicatore_ricarica(s, 96, 102, immagini.ricarica_dsalto);
    const etichetta_padella = testo(s, 248, 140, "Lancio padella", 13);
    ricarica_padella = crea_indicatore_ricarica(s, 248, 102, immagini.ricarica_padella);
    elementi_hud.push(pannello, divisore, titolo,
      etichetta_salto, etichetta_padella,
      ...ricarica_salto.elementi, ...ricarica_padella.elementi);
    pannello_tutorial = crea_cornice(s, LARGHEZZA / 2, 270, 840, 112, TEMA.pannello, 0.96);
    testo_tutorial = testo(s, LARGHEZZA / 2, 270, "", 22);
    testo_tutorial.ph_obj.setWordWrapWidth(790).setAlign("center");
    fissa_hud(pannello_tutorial);
    fissa_hud(testo_tutorial);
    const aiuto = immagine_hud(s, immagini.tasto_freccia, LARGHEZZA - 44, 44, 52, 52);
    fissa_hud(aiuto, 250);
    PP.interactive.mouse.add(aiuto, "pointerdown", on_comandi);
    PP.interactive.mouse.add(aiuto, "pointerover", () => { aiuto.visibility.alpha = 0.7; });
    PP.interactive.mouse.add(aiuto, "pointerout", () => { aiuto.visibility.alpha = 1; });
    cuori = [];
    for (let i = 0; i < VITE_MAX; i++) {
      const cuore = immagine_hud(s, immagine_cuore,
        172 + (i - (VITE_MAX - 1) / 2) * 40, 42, 32, 32);
      cuori.push(cuore);
      elementi_hud.push(cuore);
    }
    for (const elemento of elementi_hud) fissa_hud(elemento);
  }

  crea_elementi(s);
  return {
    aggiorna_tutorial(stato) {
      pannello_tutorial.visibility.hidden = stato.finito;
      testo_tutorial.visibility.hidden = stato.finito;
      if (stato.finito || passo_precedente === stato.passo) return;
      passo_precedente = stato.passo;
      PP.shapes.text_change(testo_tutorial,
        `Tutorial · ${stato.passo + 1}/${PASSI_TUTORIAL.length}\n${PASSI_TUTORIAL[stato.passo]}`);
    },
    aggiorna({ vite, salto, lancio }) {
      if (vite !== vite_precedenti) {
        vite_precedenti = vite;
        cuori.forEach((cuore, i) => { cuore.visibility.alpha = i < vite ? 1 : 0.2; });
      }
      ricarica_salto.aggiorna(salto);
      ricarica_padella.aggiorna(lancio);
    },
  };
}

export function crea_schermata_sconfitta(s, { vite, riprendi, ricomincia }) {
  const centro_x = LARGHEZZA / 2;
  const centro_y = ALTEZZA / 2;
  const sfondo = PP.shapes.rectangle_add(s, centro_x, centro_y,
    LARGHEZZA, ALTEZZA, "0x000000", 0.65);
  const pannello = crea_cornice(s, centro_x, centro_y, 720, 370, TEMA.pannello, 0.98);
  const titolo = crea_titolo(s, centro_x, centro_y - 125,
    vite > 0 ? "Hai perso una vita" : "Game Over", 52);
  const descrizione = testo(s, centro_x, centro_y - 65,
    vite > 0 ? `Vite rimaste: ${vite}` : "Hai esaurito le vite. Ricomincia una nuova partita.", 20);
  for (const elemento of [sfondo, pannello, titolo, descrizione]) fissa_hud(elemento, 300);
  const opzioni = vite > 0
    ? [[centro_y + 15, "Riprendi dal checkpoint", riprendi],
      [centro_y + 105, "Ricomincia", ricomincia]]
    : [[centro_y + 65, "Ricomincia", ricomincia]];
  let scelta = false;
  for (const [y, nome, azione] of opzioni) {
    const bottone = crea_cornice(s, centro_x, y, 560, 66, TEMA.legno);
    const etichetta = adatta_testo(testo(s, centro_x, y, nome, 26), 520, 40);
    for (const elemento of [bottone, etichetta]) fissa_hud(elemento, 301);
    PP.interactive.mouse.add(bottone, "pointerdown", () => {
      if (scelta) return;
      scelta = true;
      azione();
    });
    PP.interactive.mouse.add(bottone, "pointerover", () => { bottone.visibility.alpha = 0.7; });
    PP.interactive.mouse.add(bottone, "pointerout", () => { bottone.visibility.alpha = 1; });
  }
}
