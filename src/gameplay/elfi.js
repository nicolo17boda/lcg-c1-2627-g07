import { crea_skin_elfo, SKIN_FOLLETTI } from "./skin_nemici.js";
import { DANNO_ATTACCO } from "./config.js?v=checkpoint-1";

const LARGHEZZA = 28;
const ALTEZZA = 36;
const VELOCITA = 150;
const SALTO = 700;
const INTERVALLO_SALTO = 1600;
const PORTATA = 550;

// Piccoli elfi dei rovi: pattugliano e saltano vicino a Meg.
export function crea_elfi(s, { immagini, meg, pattuglie, suolo, blocchi, bloccato,
  on_contatto, on_morte }) {
  const elenco = pattuglie.map(([minimo, massimo], indice) => {
    const corpo = PP.shapes.rectangle_add(s, (minimo + massimo) / 2,
      suolo - ALTEZZA / 2, LARGHEZZA, ALTEZZA, "0x67B86B", 1);
    PP.physics.add(s, corpo, PP.physics.type.DYNAMIC);
    PP.physics.set_collision_rectangle(corpo, LARGHEZZA, ALTEZZA, 0, 0);
    for (const blocco of blocchi) PP.physics.add_collider(s, corpo, blocco);
    corpo.visibility.alpha = 0;
    const skin = crea_skin_elfo(s, corpo, ALTEZZA,
      immagini[SKIN_FOLLETTI[indice % SKIN_FOLLETTI.length]]);
    skin.setFlipX(indice % 2 === 0);
    const elfo = {
      id: "elfo-" + indice, tipo: "elfo", corpo, skin,
      larghezza: LARGHEZZA, altezza: ALTEZZA, grande: false,
      vita: 1, vita_max: 1, immune: 0, minimo, massimo,
      direzione: indice % 2 ? -1 : 1, recupero: 600 + indice * 200,
    };
    PP.physics.add_overlap_f(s, meg, corpo, () => on_contatto(elfo));
    return elfo;
  });

  function aggiorna(delta) {
    const fermo = bloccato();
    for (const elfo of elenco) {
      if (elfo.vita <= 0) continue;
      elfo.skin.setPosition(elfo.corpo.geometry.x, elfo.corpo.geometry.y + ALTEZZA / 2);
      if (fermo) {
        PP.physics.set_velocity_x(elfo.corpo, 0);
        continue;
      }
      elfo.immune = Math.max(0, elfo.immune - delta);
      elfo.skin.setAlpha(elfo.immune ? 0.5 : 1);
      const x = elfo.corpo.geometry.x;
      if (x >= elfo.massimo) elfo.direzione = -1;
      else if (x <= elfo.minimo) elfo.direzione = 1;
      elfo.skin.setFlipX(elfo.direzione > 0);
      PP.physics.set_velocity_x(elfo.corpo, elfo.direzione * VELOCITA);
      elfo.recupero = Math.max(0, elfo.recupero - delta);
      if (elfo.recupero === 0 && Math.abs(meg.geometry.x - x) <= PORTATA
        && PP.physics.is_on_ground(elfo.corpo)) {
        PP.physics.set_velocity_y(elfo.corpo, -SALTO);
        elfo.recupero = INTERVALLO_SALTO;
      }
    }
  }

  function danneggia(elfo, danno = DANNO_ATTACCO, ignora_immunita = false) {
    if (bloccato() || elfo.vita <= 0 || (elfo.immune && !ignora_immunita)) return;
    elfo.vita = Math.max(0, elfo.vita - danno);
    if (elfo.vita === 0) {
      on_morte(elfo);
      PP.shapes.destroy(elfo.corpo);
      elfo.skin.destroy();
    } else elfo.immune = 250;
  }

  return { elenco, aggiorna, danneggia };
}
