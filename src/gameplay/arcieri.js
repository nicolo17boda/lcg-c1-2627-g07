import { prepara_personaggio } from "./personaggi.js";
import { crea_skin_arciere, SKIN_ARCIERI } from "./skin_nemici.js";
import { A_MEG, VITA_TOPO, DANNO_ATTACCO } from "./config.js?v=checkpoint-1";

const ALTEZZA = A_MEG + 12;
const LARGHEZZA = 44;
const INTERVALLO = 2400;
const PREAVVISO = 450;
const PORTATA = 650;
const VELOCITA_FRECCIA = 400;
const VITA_ARCIERE = VITA_TOPO * 4;

export function crea_arcieri(s, { immagini, meg, postazioni, suolo, blocchi, bloccato,
  on_contatto, on_morte, on_freccia }) {
  const frecce = new Set();
  const texture_freccia = prepara_personaggio(s, immagini.freccia);
  const elenco = postazioni.map(([x, quota = suolo], indice) => {
    const corpo = PP.shapes.rectangle_add(s, x, quota - ALTEZZA / 2,
      LARGHEZZA, ALTEZZA, "0x808080", 1);
    PP.physics.add(s, corpo, PP.physics.type.STATIC);
    corpo.visibility.alpha = 0;
    const skin = crea_skin_arciere(s, corpo, ALTEZZA,
      immagini[SKIN_ARCIERI[indice % SKIN_ARCIERI.length]]);
    const nemico = {
      id: "arciere-" + indice, tipo: "arciere", corpo, skin,
      larghezza: LARGHEZZA, altezza: ALTEZZA, grande: true,
      vita: VITA_ARCIERE, vita_max: VITA_ARCIERE, immune: 0,
      recupero: INTERVALLO, direzione: -1,
    };
    PP.physics.add_overlap_f(s, meg, corpo, () => on_contatto(nemico));
    return nemico;
  });

  function rimuovi(freccia) {
    if (!frecce.delete(freccia)) return;
    for (const collisione of freccia.collisioni) PP.physics.remove_collider_or_overlap(s, collisione);
    PP.shapes.destroy(freccia.corpo);
    freccia.skin.destroy();
  }

  function spara(nemico) {
    const x = nemico.corpo.geometry.x + nemico.direzione * 38;
    const y = nemico.corpo.geometry.y - 16;
    const corpo = PP.shapes.rectangle_add(s, x, y, 30, 8, "0x000000", 0);
    PP.physics.add(s, corpo, PP.physics.type.DYNAMIC);
    PP.physics.set_allow_gravity(corpo, false);
    const skin = s.add.image(x, y, texture_freccia);
    skin.setScale(36 / skin.width).setFlipX(nemico.direzione > 0);
    const freccia = { corpo, skin, direzione: nemico.direzione, restante: 2600, collisioni: [] };
    frecce.add(freccia);
    for (const blocco of blocchi) {
      freccia.collisioni.push(PP.physics.add_collider_f(s, corpo, blocco, () => rimuovi(freccia)));
    }
    freccia.collisioni.push(PP.physics.add_overlap_f(s, corpo, meg, () => {
      if (bloccato() || !frecce.has(freccia)) return;
      rimuovi(freccia);
      on_freccia();
    }));
    PP.physics.set_velocity_x(corpo, freccia.direzione * VELOCITA_FRECCIA);
  }

  function aggiorna(delta) {
    const fermo = bloccato();
    for (const freccia of frecce) {
      PP.physics.set_velocity_x(freccia.corpo, fermo ? 0 : freccia.direzione * VELOCITA_FRECCIA);
      freccia.skin.setPosition(freccia.corpo.geometry.x, freccia.corpo.geometry.y);
      if (!fermo && (freccia.restante -= delta) <= 0) rimuovi(freccia);
    }
    if (fermo) return;
    for (const nemico of elenco) {
      if (nemico.vita <= 0) continue;
      nemico.immune = Math.max(0, nemico.immune - delta);
      nemico.skin.setAlpha(nemico.immune ? 0.5 : 1);
      const dx = meg.geometry.x - nemico.corpo.geometry.x;
      if (Math.abs(dx) > PORTATA) {
        nemico.recupero = INTERVALLO;
        nemico.skin.clearTint();
        continue;
      }
      nemico.direzione = dx < 0 ? -1 : 1;
      nemico.skin.setFlipX(nemico.direzione > 0);
      nemico.recupero -= delta;
      if (nemico.recupero <= PREAVVISO) nemico.skin.setTint(0xffd58a);
      else nemico.skin.clearTint();
      if (nemico.recupero <= 0) {
        spara(nemico);
        nemico.recupero = INTERVALLO;
      }
    }
  }

  function danneggia(nemico, danno = DANNO_ATTACCO, ignora_immunita = false) {
    if (bloccato() || nemico.vita <= 0 || (nemico.immune && !ignora_immunita)) return;
    nemico.vita = Math.max(0, nemico.vita - danno);
    if (nemico.vita === 0) {
      on_morte(nemico);
      PP.shapes.destroy(nemico.corpo);
      nemico.skin.destroy();
    } else nemico.immune = 250;
  }

  return { elenco, aggiorna, danneggia,
    distruggi() { for (const freccia of frecce) rimuovi(freccia); } };
}
