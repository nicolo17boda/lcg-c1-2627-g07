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
  const fondo = PP.shapes.arc_add(s, x, y, 19, 0, 360, false, TEMA.legno, 0.45);
  const angolo_iniziale = -Math.PI / 2;
  const punti_sfondo = [];
  const punti = Array.from({ length: 12 }, (_, indice) => {
    const angolo = angolo_iniziale + indice / 12 * Math.PI * 2;
    const punto_sfondo = PP.shapes.arc_add(s,
      x + Math.cos(angolo) * 24, y + Math.sin(angolo) * 24,
      2, 0, 360, false, TEMA.legno, 0.55);
    const punto = PP.shapes.arc_add(s,
      x + Math.cos(angolo) * 24, y + Math.sin(angolo) * 24,
      2, 0, 360, false, TEMA.oro, 1);
    punti_sfondo.push(punto_sfondo);
    return punto;
  });
  const immagine = icona ? PP.assets.image.add(s, icona, x, y, 0.5, 0.5) : null;
  if (immagine) {
    immagine.geometry.scale_x = 0.03;
    immagine.geometry.scale_y = 0.03;
    immagine.geometry.angle = 45;
  }
  // Un simbolo geometrico resta leggibile anche senza un font con le frecce.
  const simbolo = [];
  if (!immagine) {
    for (const offset of [-5, 5]) {
      for (const lato of [-1, 1]) {
        const tratto = PP.shapes.rectangle_add(s, x + lato * 4, y + offset,
          12, 3, TEMA.pergamena, 1);
        tratto.geometry.angle = lato * 45;
        simbolo.push(tratto);
      }
    }
  }
  const elementi = [fondo, ...punti_sfondo, ...punti, ...simbolo,
    ...(immagine ? [immagine] : [])];
  for (const elemento of elementi) fissa_hud(elemento);
  let precedente;

  return {
    elementi,
    aggiorna(frazione) {
      const valore = Math.max(0, Math.min(1, frazione));
      if (valore === precedente) return;
      precedente = valore;
      punti.forEach((punto, indice) => {
        punto.visibility.alpha = 0.2 + 0.8 * Math.max(0, Math.min(1, valore * punti.length - indice));
      });
    },
  };
}

export function crea_hud(s, { immagini, on_comandi }) {
  const { cuore: immagine_cuore,
    "padella-24": immagine_padella } = immagini;
  let elementi_hud = [], cuori = [];
  let pannello_tutorial, testo_tutorial;
  let passo_precedente;
  let vite_precedenti;
  let ricarica_salto, ricarica_padella;
  let testo_coordinate, coordinate_precedenti;
  function crea_elementi(s) {
    elementi_hud = [];
    // Risorse, abilità e una riga compatta dedicata alle coordinate.
    const pannello = crea_cornice(s, 172, 108,
      312, 184, TEMA.pannello, 0.96);
    const accento = PP.shapes.rectangle_add(s, 18, 108,
      4, 184, TEMA.oro, 1);
    const divisore = PP.shapes.rectangle_add(s, 174, 68,
      272, 1, TEMA.legno, 0.8);
    const titolo = crea_titolo(s, LARGHEZZA / 2, 40, "Meg", 32);
    const etichetta_salto = testo(s, 96, 140, "Doppio salto", 13);
    ricarica_salto = crea_indicatore_ricarica(s, 96, 102);
    const etichetta_padella = testo(s, 248, 140, "Lancio padella", 13);
    ricarica_padella = crea_indicatore_ricarica(s, 248, 102, immagine_padella);
    elementi_hud.push(pannello, accento, divisore, titolo,
      etichetta_salto, etichetta_padella,
      ...ricarica_salto.elementi, ...ricarica_padella.elementi);
    pannello_tutorial = crea_cornice(s, LARGHEZZA / 2, 270, 840, 112, TEMA.pannello, 0.96);
    testo_tutorial = testo(s, LARGHEZZA / 2, 270, "", 22);
    testo_tutorial.ph_obj.setWordWrapWidth(790).setAlign("center");
    fissa_hud(pannello_tutorial);
    fissa_hud(testo_tutorial);
    const aiuto = crea_cornice(s, LARGHEZZA - 44, 44, 52, 52, TEMA.legno);
    const simbolo_aiuto = crea_titolo(s, LARGHEZZA - 44, 44, "!", 44);
    for (const elemento of [aiuto, simbolo_aiuto]) fissa_hud(elemento, 250);
    PP.interactive.mouse.add(aiuto, "pointerdown", on_comandi);
    PP.interactive.mouse.add(aiuto, "pointerover", () => { aiuto.visibility.alpha = 0.7; });
    PP.interactive.mouse.add(aiuto, "pointerout", () => { aiuto.visibility.alpha = 1; });
    cuori = [];
    for (let i = 0; i < VITE_MAX; i++) {
      const cuore = PP.assets.image.add(s, immagine_cuore,
        172 + (i - (VITE_MAX - 1) / 2) * 40, 42, 0.5, 0.5);
      cuore.geometry.scale_x = 0.028;
      cuore.geometry.scale_y = 0.028;
      cuori.push(cuore);
      elementi_hud.push(cuore);
    }
    const divisore_coordinate = PP.shapes.rectangle_add(s, 174, 164,
      272, 1, TEMA.legno, 0.8);
    testo_coordinate = testo(s, 172, 182, "", 13);
    elementi_hud.push(divisore_coordinate, testo_coordinate);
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
    aggiorna_coordinate(x, y) {
      const coordinate = `X: ${Math.round(x)}   Y: ${Math.round(y)}`;
      if (coordinate === coordinate_precedenti) return;
      coordinate_precedenti = coordinate;
      PP.shapes.text_change(testo_coordinate, coordinate);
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
