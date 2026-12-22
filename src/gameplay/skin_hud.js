// Elimina soltanto il bianco collegato al bordo della tavola: le frecce
// bianche all'interno delle icone restano intatte. Gli originali non cambiano.
export const NOMI_SKIN_HUD = ["dispensa chiusa", "dispensa_aperta", "rettangolo_base",
  "ricarica_dsalto", "ricarica_padella", "tasto_freccia", "vita"];

export function prepara_skin_hud(s, immagini) {
  const skin = {};
  for (const nome of NOMI_SKIN_HUD) {
    const chiave = nome + "-hud";
    if (!s.textures.exists(chiave)) {
      const sorgente = s.textures.get(immagini[nome].id).getSourceImage();
      const canvas = document.createElement("canvas");
      const w = canvas.width = sorgente.width;
      const h = canvas.height = sorgente.height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(sorgente, 0, 0);
      const pixels = ctx.getImageData(0, 0, w, h);
      const { data } = pixels;
      const visitati = new Uint8Array(w * h);
      const coda = new Uint32Array(w * h);
      let testa = 0, fine = 0;
      function aggiungi(p) {
        if (visitati[p]) return;
        visitati[p] = 1;
        const i = p * 4;
        if (data[i + 3] === 0 || (data[i] > 245 && data[i + 1] > 245 && data[i + 2] > 245)) {
          data[i + 3] = 0;
          coda[fine++] = p;
        }
      }
      for (let x = 0; x < w; x++) { aggiungi(x); aggiungi((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { aggiungi(y * w); aggiungi(y * w + w - 1); }
      while (testa < fine) {
        const p = coda[testa++], x = p % w;
        if (x > 0) aggiungi(p - 1);
        if (x < w - 1) aggiungi(p + 1);
        if (p >= w) aggiungi(p - w);
        if (p < w * (h - 1)) aggiungi(p + w);
      }
      let sx = w, sy = h, dx = -1, dy = -1;
      const pannello_opaco = ["rettangolo_base", "dispensa chiusa", "dispensa_aperta"].includes(nome);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] < 128) continue;
        // L'export del pannello contiene giunzioni semitrasparenti interne:
        // rendile opache per evitare righe dello scenario attraverso l'HUD.
        if (pannello_opaco) data[(y * w + x) * 4 + 3] = 255;
        sx = Math.min(sx, x); sy = Math.min(sy, y);
        dx = Math.max(dx, x); dy = Math.max(dy, y);
      }
      if (dx < sx) throw new Error("Skin HUD vuota: " + nome);
      ctx.putImageData(pixels, 0, 0);
      const texture = s.textures.createCanvas(chiave, dx - sx + 1, dy - sy + 1);
      texture.getContext().drawImage(canvas, sx, sy, dx - sx + 1, dy - sy + 1,
        0, 0, dx - sx + 1, dy - sy + 1);
      texture.refresh();
      texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    skin[nome] = { id: chiave, type: "image" };
  }
  return skin;
}

export function immagine_hud(s, skin, x, y, larghezza, altezza) {
  const immagine = PP.assets.image.add(s, skin, x, y, 0.5, 0.5);
  immagine.ph_obj.setDisplaySize(larghezza, altezza);
  return immagine;
}
