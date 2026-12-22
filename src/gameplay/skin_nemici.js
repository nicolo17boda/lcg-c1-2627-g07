import { crea_skin_personaggio } from "./personaggi.js";

export const SKIN_ARCIERI = ["arcere_1", "arcere_2", "arcere_3"];
export const SKIN_FOLLETTI = ["folletto_r", "folletto_b", "folletto_v"];

// I PNG sono rivolti a sinistra. Le skin seguono i piedi delle hitbox,
// mantenendo le proporzioni e le dimensioni di gioco esistenti.
export function crea_skin_arciere(s, corpo, altezza, immagine) {
  return crea_skin_personaggio(s, immagine,
    corpo.geometry.x, corpo.geometry.y + altezza / 2, altezza);
}

export function crea_skin_elfo(s, corpo, altezza, immagine) {
  return crea_skin_personaggio(s, immagine,
    corpo.geometry.x, corpo.geometry.y + altezza / 2, altezza);
}
