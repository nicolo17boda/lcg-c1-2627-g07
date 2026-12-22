import { TEMA, pannello, titolo } from "../gameplay/tema.js";
import { LARGHEZZA, ALTEZZA } from "../config.js";
import { testo } from "../gameplay/grafica.js";

let esc_rilasciato = false;
let chiusa = false;
function chiudi() {
  if (chiusa) return;
  chiusa = true;
  PP.scenes.stop_overlay();
}

export function apri_comandi() {
  if (!PP.scenes.in_overlay_mode) PP.scenes.start_overlay("comandi");
}

export function registra_comandi() {
  PP.scenes.add("comandi", () => {}, s => {
    esc_rilasciato = false;
    chiusa = false;
    PP.shapes.rectangle_add(s, LARGHEZZA / 2, ALTEZZA / 2,
      LARGHEZZA, ALTEZZA, "0x000000", 0.65);
    pannello(s, LARGHEZZA / 2, ALTEZZA / 2, 1000, 620);
    titolo(s, LARGHEZZA / 2, 105, "Comandi", 54);
    const righe = [
      "A / D oppure ← / →  ·  Muoviti",
      "Spazio / W / ↑  ·  Salta; premi di nuovo in aria per il doppio salto",
      "C  ·  Colpisci con la padella",
      "V  ·  Lancia la padella",
      "I  ·  Apri / chiudi la dispensa",
      "1–8  ·  Al banco: aggiungi o togli gli otto ingredienti",
      "J / K  ·  Mescola nei due versi; R svuota il banco",
      "E  ·  Cuoci al forno / offri il budino al drago",
      "Spazio  ·  Continua o chiudi un dialogo",
      "Esc  ·  Pausa / chiudi questa pagina",
    ];
    righe.forEach((riga, i) => testo(s, LARGHEZZA / 2, 165 + i * 42, riga, 20));
    const bottone = pannello(s, LARGHEZZA / 2, 610, 280, 60, TEMA.legno);
    testo(s, LARGHEZZA / 2, 610, "Torna al gioco", 24);
    PP.interactive.mouse.add(bottone, "pointerdown", chiudi);
    PP.interactive.mouse.add(bottone, "pointerover", () => { bottone.visibility.alpha = 0.7; });
    PP.interactive.mouse.add(bottone, "pointerout", () => { bottone.visibility.alpha = 1; });
  }, s => {
    if (PP.interactive.kb.is_key_up(s, PP.key_codes.ESC)) esc_rilasciato = true;
    if (esc_rilasciato && PP.interactive.kb.is_key_just_down(s, PP.key_codes.ESC)) chiudi();
  }, () => {});
}
