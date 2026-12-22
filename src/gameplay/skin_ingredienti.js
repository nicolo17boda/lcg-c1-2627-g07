export const SKIN_INGREDIENTI = {
  pane: "pane", zucchero: "zucchero", uovo: "uova", latte: "latte",
  limone: "limone", arancia: "arancia", rum: "rum", uvetta: "uvette",
  "budino-base": "budino_base", "budino-agrumato": "budino_agrumato",
  "budino-uvette-rum": "budino_uvette_rum",
};

export function prepara_skin_ingredienti(s, immagini) {
  for (const [id, nome] of Object.entries(SKIN_INGREDIENTI)) {
    const chiave = "ricetta-" + id;
    if (s.textures.exists(chiave)) continue;
    const sorgente = s.textures.get(immagini[nome].id).getSourceImage();
    const canvas = document.createElement("canvas");
    canvas.width = sorgente.width;
    canvas.height = sorgente.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(sorgente, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let sx = canvas.width, sy = canvas.height, dx = -1, dy = -1;
    for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
      const alpha = (y * canvas.width + x) * 4 + 3;
      if (pixels.data[alpha] < 128) {
        pixels.data[alpha] = 0;
        continue;
      }
      // Conserva i dettagli bianchi (latte, zucchero, uova) e chiude le
      // giunzioni semitrasparenti tra i quadratini degli export.
      pixels.data[alpha] = 255;
      sx = Math.min(sx, x); sy = Math.min(sy, y);
      dx = Math.max(dx, x); dy = Math.max(dy, y);
    }
    if (dx < sx) throw new Error("Skin ingrediente vuota: " + nome);
    ctx.putImageData(pixels, 0, 0);
    const w = dx - sx + 1, h = dy - sy + 1;
    const scala = 40 / Math.max(w, h);
    const texture = s.textures.createCanvas(chiave, 40, 40);
    const destinazione = texture.getContext();
    destinazione.imageSmoothingEnabled = false;
    destinazione.drawImage(canvas, sx, sy, w, h,
      (40 - w * scala) / 2, (40 - h * scala) / 2, w * scala, h * scala);
    texture.refresh();
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
}
