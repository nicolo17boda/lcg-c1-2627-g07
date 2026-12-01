export const PASSI_TUTORIAL = [
  "Muoviti con A / D oppure con le frecce ← / →.",
  "Avvicinati al topo e colpiscilo con C.",
  "Supera il blocco: salta con Spazio, W oppure ↑ e muoviti a destra.",
  "Colpisci il secondo topo lanciando la padella con V.",
];

export function crea_stato_tutorial() {
  let passo = 0;
  let distanza = 0;
  let ultima_x;
  let salto_eseguito = false;
  return {
    get passo() { return passo; },
    get finito() { return passo === PASSI_TUTORIAL.length; },
    posizione(x, a_terra = false) {
      if (passo === 0 && ultima_x !== undefined) {
        distanza += Math.abs(x - ultima_x);
        if (distanza >= 120) passo++;
      }
      if (passo === 2 && salto_eseguito && a_terra && x >= 560) passo++;
      ultima_x = x;
    },
    azione(nome) {
      if (passo === 2 && nome === "salto") salto_eseguito = true;
      if ((passo === 1 && nome === "bersaglio-melee")
          || (passo === 3 && nome === "bersaglio-lancio")) passo++;
    },
  };
}
