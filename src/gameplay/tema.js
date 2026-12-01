import { LARGHEZZA, ALTEZZA, font_titolo } from "../config.js";

export const TEMA = {
  fondo: "0x211A17", pannello: "0x33271F", legno: "0x59402D",
  oro: "0xC6A15B", pergamena: "0xF2E2BE", spento: "0x4C5036",
};

// La cornice appartiene al rettangolo: segue visibilità, camera e profondità dell'HUD.
export function pannello(s, x, y, larghezza, altezza, colore = TEMA.pannello, alpha = 1) {
  const forma = PP.shapes.rectangle_add(s, x, y, larghezza, altezza, colore, alpha);
  PP.shapes.set_stroke(forma, 2, TEMA.oro, 0.85);
  return forma;
}

export function titolo(s, x, y, contenuto, dimensione = 48) {
  return PP.shapes.text_styled_add(s, x, y, contenuto, dimensione,
    font_titolo, "normal", TEMA.pergamena, null, 0.5, 0.5);
}

export function fondo_medievale(s) {
  PP.shapes.rectangle_add(s, LARGHEZZA / 2, ALTEZZA / 2,
    LARGHEZZA, ALTEZZA, TEMA.fondo, 1);
  pannello(s, LARGHEZZA / 2, ALTEZZA / 2, LARGHEZZA - 48, ALTEZZA - 40);
  // Borchie e piccoli rombi agli angoli, come la copertina di un libro.
  for (const x of [42, LARGHEZZA - 42]) {
    for (const y of [38, ALTEZZA - 38]) {
      const rombo = PP.shapes.rectangle_add(s, x, y, 9, 9, TEMA.oro, 1);
      rombo.geometry.angle = 45;
    }
  }
  for (const x of [190, LARGHEZZA - 190]) {
    const g = s.add.graphics();
    g.fillStyle(0x64352c).fillRect(x - 35, 22, 70, 116);
    g.fillTriangle(x - 35, 138, x + 35, 138, x, 168);
    g.lineStyle(2, 0xc6a15b).lineBetween(x - 27, 24, x - 27, 130)
      .lineBetween(x + 27, 24, x + 27, 130);
  }
}
