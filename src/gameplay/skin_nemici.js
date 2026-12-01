// Sprite originali disegnati su una griglia pixel: colori terrosi, contorno scuro
// e silhouette distinte. Le texture sono condivise tra tutte le istanze.
function texture(s, chiave, larghezza, altezza, disegna) {
  if (s.textures.exists(chiave)) return;
  const g = s.make.graphics({ x: 0, y: 0, add: false });
  const pixel = (colore, x, y, w, h) => g.fillStyle(colore).fillRect(x, y, w, h);
  disegna(pixel);
  g.generateTexture(chiave, larghezza, altezza);
  g.destroy();
  s.textures.get(chiave).setFilter(Phaser.Textures.FilterMode.NEAREST);
}

export function crea_skin_arciere(s, corpo, altezza) {
  const chiave = "nemico-arciere-bosco";
  texture(s, chiave, 64, 80, p => {
    const bordo = 0x262b29, verde = 0x435b49, luce = 0x718264;
    // Faretra e frecce sulla schiena.
    p(bordo, 12, 21, 10, 35); p(0x87583c, 14, 23, 6, 31);
    p(0xd8bc83, 14, 13, 2, 15); p(0xd8bc83, 19, 10, 2, 18);
    p(0xd9d8bd, 12, 11, 6, 4); p(0xd9d8bd, 17, 8, 6, 4);
    // Stivali, gambe e mantello.
    p(bordo, 21, 58, 11, 22); p(bordo, 35, 58, 11, 22);
    p(0x8e7854, 23, 58, 7, 13); p(0x8e7854, 37, 58, 7, 13);
    p(0x654333, 20, 72, 12, 6); p(0x654333, 35, 72, 13, 6);
    p(bordo, 17, 25, 30, 39); p(verde, 19, 27, 26, 34);
    p(luce, 23, 29, 7, 29); p(0x344337, 38, 29, 7, 32);
    p(0x684733, 19, 47, 26, 5); p(0xd2ad66, 30, 47, 5, 5);
    // Cappuccio, viso e ciocca di capelli.
    p(bordo, 22, 3, 21, 25); p(bordo, 18, 10, 29, 15);
    p(verde, 24, 5, 17, 21); p(luce, 21, 10, 6, 13);
    p(0x1e2926, 28, 12, 17, 13); p(0xd6ac7d, 31, 13, 14, 10);
    p(0x8f6046, 31, 13, 4, 7); p(bordo, 40, 15, 3, 3);
    p(0xe9c89b, 43, 19, 4, 4);
    // Braccio teso e arco: puntano verso destra, come le frecce.
    p(bordo, 36, 29, 16, 8); p(luce, 38, 30, 11, 5);
    p(0xd6ac7d, 48, 30, 6, 6);
    p(bordo, 51, 15, 4, 9); p(bordo, 55, 22, 4, 10);
    p(bordo, 58, 30, 4, 12); p(bordo, 55, 40, 4, 10);
    p(bordo, 51, 48, 4, 9);
    p(0xc39554, 52, 17, 2, 8); p(0xc39554, 56, 24, 2, 9);
    p(0xc39554, 59, 32, 2, 8); p(0xc39554, 56, 41, 2, 8);
    p(0xc39554, 52, 48, 2, 7); p(0xe7d9aa, 51, 19, 1, 34);
  });
  return s.add.image(corpo.geometry.x, corpo.geometry.y + altezza / 2, chiave)
    .setOrigin(0.5, 1).setScale(altezza / 80).setFlipX(true);
}

export function crea_skin_elfo(s, corpo, altezza) {
  const chiave = "nemico-elfo-rovi";
  texture(s, chiave, 40, 40, p => {
    const bordo = 0x293329;
    // Stivaletti a punta e tunica bordeaux, distinta dal cappello verde.
    p(bordo, 10, 32, 7, 8); p(bordo, 24, 32, 7, 8);
    p(0x6a4833, 8, 37, 9, 3); p(0x6a4833, 24, 37, 10, 3);
    p(bordo, 9, 21, 23, 13); p(0x8e4d4d, 11, 22, 19, 10);
    p(0xc07b64, 12, 23, 5, 7); p(0x553b39, 25, 24, 5, 8);
    p(0x4b382b, 11, 29, 19, 3); p(0xd7b85f, 20, 29, 3, 3);
    p(bordo, 5, 23, 5, 8); p(0xe2be8b, 5, 25, 4, 5);
    p(bordo, 31, 23, 5, 8); p(0xe2be8b, 32, 25, 4, 5);
    // Orecchie, volto e naso rivolto a destra.
    p(bordo, 8, 10, 25, 13); p(0xd4ad7c, 11, 11, 20, 11);
    p(0xe2be8b, 3, 11, 9, 3); p(0xc69268, 6, 14, 6, 3);
    p(0xe2be8b, 31, 10, 7, 3); p(0xc69268, 31, 13, 4, 3);
    p(0x8e6544, 12, 12, 4, 6); p(bordo, 26, 14, 3, 3);
    p(0xf0cea0, 30, 17, 5, 3); p(0x865546, 24, 20, 7, 2);
    // Berretto a foglia con piccolo fermaglio dorato.
    p(bordo, 9, 6, 24, 6); p(bordo, 13, 2, 16, 5);
    p(0x547548, 11, 7, 20, 4); p(0x6b9455, 15, 3, 12, 5);
    p(0x8fad65, 20, 1, 10, 3); p(0xd7b85f, 29, 8, 3, 3);
  });
  return s.add.image(corpo.geometry.x, corpo.geometry.y + altezza / 2, chiave)
    .setOrigin(0.5, 1).setScale(altezza / 40);
}
