export const PASSI_TUTORIAL = [
  "Muoviti con A / D oppure con le frecce ← / →.",
  "Salta premendo Spazio, W oppure ↑.",
  "Premi C per colpire con la padella.",
  "Premi V per lanciare la padella.",
];

export function crea_stato_tutorial() {
  let passo = 0;
  let distanza = 0;
  let ultima_x;
  return {
    get passo() { return passo; },
    get finito() { return passo === PASSI_TUTORIAL.length; },
    posizione(x) {
      if (passo === 0 && ultima_x !== undefined) {
        distanza += Math.abs(x - ultima_x);
        if (distanza >= 120) passo++;
      }
      ultima_x = x;
    },
    azione(nome) {
      if ([null, "salto", "melee", "lancio"][passo] === nome) passo++;
    },
  };
}
