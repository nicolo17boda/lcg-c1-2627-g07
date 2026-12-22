import { SKIN_ARCIERI, SKIN_FOLLETTI } from "./skin_nemici.js";
import { SKIN_INGREDIENTI, prepara_skin_ingredienti } from "./skin_ingredienti.js";
import { NOMI_SKIN_HUD, prepara_skin_hud } from "./skin_hud.js";
import { crea_stato_budino, crea_missione_budino } from "./budino.js?v=ricette-1";
import { ALTEZZA } from "../config.js";
import { L_MEG, A_MEG, RIMBALZO_TOPO, VITE_MAX, COLORI } from "./config.js?v=checkpoint-1";
import { rettangolo_fisico, testo } from "./grafica.js";
import { crea_elfi } from "./elfi.js";
import { crea_arcieri } from "./arcieri.js?v=arcieri-1";
import { crea_abilita_meg } from "./abilita_meg.js?v=checkpoint-1";
import { crea_nemici, scegli_topi_grandi } from "./nemici.js?v=checkpoint-1";
import { crea_dialogo } from "./dialogo.js";
import { crea_hud, crea_schermata_sconfitta } from "./hud.js?v=checkpoint-1";
import { prepara_skin_terreni, disegna_terreno } from "./terreni.js?v=terreni-600-2";
import { crea_skin_personaggio } from "./personaggi.js";
import { crea_stato_tutorial } from "./tutorial.js?v=checkpoint-1";
import { apri_comandi } from "../scenes/comandi.js?v=checkpoint-1";
import { apri_pausa } from "../scenes/pausa.js";

// Ogni chiamata registra una scena con stato indipendente. Solo questi progressi
// sopravvivono ai riavvii: checkpoint, vite e raccolte.
export function registra_livello(config) {
  const { nome, lunghezza: LUNGHEZZA, suolo: SUOLO,
    terreni: TERRENI, piattaforme: PIATTAFORME = [], soffitti: SOFFITTI = [],
    checkpoint: CHECKPOINT = [], spine: SPINE = [],
    pattuglie: PATTUGLIE_TOPI = [],
  } = config;
  let meg, nemici, abilita, hud, dialogo;
  let skin_meg, arcieri, missione_budino;
  let stato_budino = null;
  let partenza = config.partenza;
  let vite = VITE_MAX;
  let tutorial = crea_stato_tutorial();
  let barriera_tutorial;
  let fase_porta;
  const dialoghi_finiti = new Set();
  const personaggi = [
    ...(config.venditrice ? [{ id: "venditrice", nome: "Venditrice", skin: "venditrice ",
      ...config.venditrice }] : []),
    ...(config.personaggi || []),
  ];
  let transizione = false;
  let game_over = false;
  let esc_rilasciato = true;
  let blocchi_solidi = [];
  let piedi_meg_precedenti;
  let topi_grandi = null;
  const immagini = {};
  let skin_terreni, skin_hud;
  const parti_sfondo = [];
  const bloccato = () => transizione || game_over || Boolean(dialogo?.attivo);

  function preload(s) {
    for (const nome of [...NOMI_SKIN_HUD, ...Object.values(SKIN_INGREDIENTI), "topo", "padella-24",
      "terreni-01", "terreni-02", "terreni-03", "terreno_zona1-1", "meg-24", "freccia",
      ...SKIN_ARCIERI, ...SKIN_FOLLETTI, ...personaggi.map(p => p.skin).filter(Boolean)]) {
      immagini[nome] = PP.assets.image.load(s, "assets/images/" + nome + ".png");
    }
    if (!parti_sfondo.length) {
      // Il panorama supera il limite texture di molte GPU: caricalo in parti
      // senza alterare il PNG originale né introdurre cambi di sfondo.
      const file = new Phaser.Loader.File(s.load, {
        type: "panorama", key: config.sfondo, url: "assets/images/" + config.sfondo + ".png",
      });
      file.load = function () {
        const sorgente = new Image();
        sorgente.onload = () => {
          for (let x = 0; x < sorgente.width; x += 4096) {
            const larghezza = Math.min(4096, sorgente.width - x);
            const chiave = config.sfondo + "-parte-" + x;
            const texture = s.textures.createCanvas(chiave, larghezza, sorgente.height);
            texture.getContext().drawImage(sorgente, x, 0, larghezza, sorgente.height,
              0, 0, larghezza, sorgente.height);
            texture.refresh();
            parti_sfondo.push({ chiave, x: x / sorgente.width * LUNGHEZZA,
              larghezza: larghezza / sorgente.width * LUNGHEZZA });
          }
          this.loader.nextFile(this, true);
        };
        sorgente.onerror = () => this.loader.nextFile(this, false);
        sorgente.src = this.url;
      };
      s.load.addFile(file);
    }
  }
  function create(s) {
    s.physics.world.resume();
    esc_rilasciato = false;
    transizione = false;
    game_over = false;
    dialogo = null;
    blocchi_solidi = [];
    piedi_meg_precedenti = SUOLO;
    skin_hud = prepara_skin_hud(s, immagini);
    prepara_skin_ingredienti(s, immagini);
    crea_sfondo(s);
    skin_terreni = prepara_skin_terreni(s, immagini);
    meg = PP.shapes.rectangle_add(s, partenza, SUOLO - A_MEG / 2,
      L_MEG, A_MEG, COLORI.meg, 1);
    PP.physics.add(s, meg, PP.physics.type.DYNAMIC);
    meg.visibility.alpha = 0;
    // Altezza della skin: 27 quadratini da 4 px.
    skin_meg = crea_skin_personaggio(s, immagini["meg-24"], partenza, SUOLO, A_MEG);
    s.events.on("postupdate", aggiorna_skin_meg);
    s.events.once("shutdown", () => s.events.off("postupdate", aggiorna_skin_meg));
    // Il limite inferiore resta sotto lo schermo per consentire la caduta nei vuoti.
    PP.physics.set_world_bounds(s, 0, -400, LUNGHEZZA, ALTEZZA + 900);
    PP.physics.set_collide_world_bounds(meg, true);

    for (const [x, larghezza] of TERRENI) {
      crea_blocco(s, x, SUOLO, larghezza, ALTEZZA - SUOLO, skin_terreni.suolo);
    }
    for (const [x, y, larghezza] of PIATTAFORME) {
      crea_blocco(s, x, y, larghezza, 24, skin_terreni.piattaforma);
    }
    for (const [x, y, larghezza, altezza] of config.nicchie || []) {
      crea_blocco(s, x, y, larghezza, altezza, skin_terreni.piattaforma);
    }
    for (const [x, larghezza] of SOFFITTI) {
      crea_blocco(s, x, -400, larghezza, SUOLO + 190, skin_terreni.roccia);
    }

    barriera_tutorial = null;
    tutorial.posizione(meg.geometry.x);
    fase_porta = undefined;
    aggiorna_porta_tutorial(s);
    // Ostacolo basso, superabile con un salto singolo.
    crea_blocco(s, 450, SUOLO - 65, 80, 65, skin_terreni.suolo);

    for (const x of CHECKPOINT) {
      const segnale = rettangolo_fisico(s, x, SUOLO - 90,
        18, 90, COLORI.checkpoint);
      segnale.visibility.alpha = x <= partenza ? 1 : 0.45;
      PP.physics.add_overlap_f(s, meg, segnale, () => {
        if (!bloccato() && x > partenza) {
          partenza = x;
          segnale.visibility.alpha = 1;
        }
      });
    }
    const arrivo = rettangolo_fisico(s, config.arrivo, SUOLO - 120,
      48, 120, COLORI.traguardo);
    PP.physics.add_overlap_f(s, meg, arrivo, completa);
    testo(s, config.arrivo + 24, SUOLO - 145, "Arrivo", 24);

    topi_grandi ??= scegli_topi_grandi(PATTUGLIE_TOPI.length);
    nemici = crea_nemici(s, {
      meg, pattuglie: PATTUGLIE_TOPI, terreni: TERRENI, suolo: SUOLO,
      piattaforme: PIATTAFORME,
      immagine: immagini.topo, blocchi: blocchi_solidi, bloccato,
      grandi: topi_grandi, zone_sicure: [config.partenza, ...CHECKPOINT,
        ...personaggi.map(personaggio => personaggio.x + 130)],
      on_contatto: topo => tocca_topo(s, topo),
      on_morte: () => {},
    });
    arcieri = crea_arcieri(s, {
      immagini, meg, postazioni: config.arcieri || [], suolo: SUOLO, blocchi: blocchi_solidi,
      bloccato, on_contatto: nemico => tocca_topo(s, nemico),
      on_morte: () => {}, on_freccia: () => riprova(s),
    });
    const elfi = crea_elfi(s, {
      immagini, meg, pattuglie: config.elfi || [], suolo: SUOLO, blocchi: blocchi_solidi,
      bloccato, on_contatto: nemico => tocca_topo(s, nemico),
      on_morte: () => {},
    });
    const bersagli = crea_bersagli_tutorial(s);
    const topi = nemici;
    nemici = {
      elenco: [...bersagli, ...topi.elenco, ...arcieri.elenco, ...elfi.elenco],
      aggiorna: () => {
        topi.aggiorna();
        elfi.aggiorna(1000 / PP.game.get_physics_fps(s));
      },
      danneggia: (nemico, ...argomenti) => nemico.tipo === "tutorial"
        ? colpisci_bersaglio(nemico, argomenti[2])
        : nemico.tipo === "arciere"
        ? arcieri.danneggia(nemico, ...argomenti)
        : nemico.tipo === "elfo" ? elfi.danneggia(nemico, ...argomenti)
        : topi.danneggia(nemico, ...argomenti),
    };
    PP.camera.set_bounds(s, 0, 0, LUNGHEZZA, ALTEZZA);
    PP.camera.start_follow(s, meg, -180, 0);
    abilita = crea_abilita_meg(s, {
      meg, topi: nemici.elenco, bloccato, danneggia: nemici.danneggia,
      immagine_padella: immagini["padella-24"],
      on_azione: nome => tutorial.azione(nome),
      ostacoli: () => blocchi_solidi,
    });
    hud = crea_hud(s, { immagini: skin_hud, on_comandi: () => {
      if (transizione || game_over) return;
      esc_rilasciato = false;
      apri_comandi();
    } });
    hud.aggiorna_tutorial(tutorial);
    aggiorna_hud();
    for (const personaggio of personaggi) {
      const conversazione = crea_dialogo(s, {
        battute: personaggio.battute,
        on_apri: () => {
          dialogo = conversazione;
          vite = Math.min(VITE_MAX, vite + 1);
          aggiorna_hud();
          abilita.sospendi();
          PP.physics.set_velocity_x(meg, 0);
          PP.physics.set_velocity_y(meg, 0);
          PP.physics.set_allow_gravity(meg, false);
        },
        on_chiudi: () => {
          dialoghi_finiti.add(personaggio.id);
          if (personaggio.ingrediente) missione_budino.ricevi_ingrediente(personaggio.ingrediente);
          PP.physics.set_allow_gravity(meg, true);
        },
      });
      crea_amico(s, personaggio, conversazione);
    }
    crea_esplorazione(s);
    stato_budino ??= crea_stato_budino(config);
    missione_budino = crea_missione_budino(s, {
      stato: stato_budino, immagini: skin_hud, config, meg, blocchi: blocchi_solidi, bloccato,
      on_colpito: () => riprova(s),
      on_lancia_budino: () => abilita.nascondi_padella(),
    });
  }

  function aggiorna_porta_tutorial(s) {
    if (fase_porta === tutorial.passo) return;
    fase_porta = tutorial.passo;
    if (barriera_tutorial) {
      PP.shapes.destroy(barriera_tutorial);
      barriera_tutorial = null;
    }
    if (tutorial.finito) return;
    const x = [260, 410, 620, 620][tutorial.passo];
    barriera_tutorial = rettangolo_fisico(s, x, -400, 12, SUOLO + 400, COLORI.checkpoint);
    barriera_tutorial.visibility.alpha = 0.3;
    PP.physics.add_collider(s, meg, barriera_tutorial);
  }

  function crea_bersagli_tutorial(s) {
    return [[330, "melee", 1], [700, "lancio", 3]].flatMap(([x, azione, passo]) => {
      if (tutorial.passo > passo) return [];
      const corpo = rettangolo_fisico(s, x - 24, SUOLO - 22, 48, 22, COLORI.checkpoint);
      corpo.visibility.alpha = 0;
      const skin = PP.assets.image.add(s, immagini.topo, x, SUOLO - 22, 0.5, 0.5);
      skin.geometry.scale_x = 48 / 1001;
      skin.geometry.scale_y = 48 / 1001;
      return [{ id: "tutorial-" + azione, tipo: "tutorial", corpo, skin,
        larghezza: 48, altezza: 22, vita: 1, azione, passo }];
    });
  }

  function colpisci_bersaglio(bersaglio, azione) {
    if (bersaglio.vita <= 0 || tutorial.passo !== bersaglio.passo || azione !== bersaglio.azione) return;
    bersaglio.vita = 0;
    PP.shapes.destroy(bersaglio.corpo);
    PP.shapes.destroy(bersaglio.skin);
    tutorial.azione("bersaglio-" + azione);
  }

  function crea_esplorazione(s) {
    for (const [x, larghezza] of SPINE) {
      const spine = rettangolo_fisico(s, x, SUOLO - 18, larghezza, 18, COLORI.pericolo);
      // Denti visibili: il rosso identifica sempre un pericolo.
      for (let dx = 4; dx < larghezza; dx += 16) {
        PP.shapes.rectangle_add(s, x + dx, SUOLO - 22, 6, 12, COLORI.pericolo, 1);
      }
      PP.physics.add_overlap_f(s, meg, spine, () => {
        if (!dialogo?.attivo) riprova(s);
      });
    }
  }

  function azzera_esplorazione() {
    stato_budino = null;
    topi_grandi = null;
  }

  function crea_amico(s, personaggio, conversazione) {
    const altezza = 28 * 4;
    if (personaggio.skin) {
      crea_skin_personaggio(s, immagini[personaggio.skin], personaggio.x, SUOLO, altezza);
    } else {
      PP.shapes.rectangle_add(s, personaggio.x, SUOLO - altezza / 2,
        48, altezza, personaggio.colore || COLORI.checkpoint, 1);
    }
    testo(s, personaggio.x, SUOLO - altezza - 26, personaggio.nome, 24);
    const zona = rettangolo_fisico(s, personaggio.x - 65, SUOLO - 240,
      125, 240, COLORI.checkpoint);
    zona.visibility.alpha = 0;
    PP.physics.add_overlap_f(s, meg, zona, () => {
      if (!tutorial.finito || dialoghi_finiti.has(personaggio.id) || bloccato()) return;
      conversazione.apri();
    });
  }

  function crea_sfondo(s) {
    for (const parte of parti_sfondo) {
      s.add.image(parte.x, 0, parte.chiave).setOrigin(0, 0)
        .setDisplaySize(parte.larghezza, ALTEZZA).setDepth(-100);
    }
  }

  function crea_blocco(s, x, y, larghezza, altezza, skin) {
    const zona = config.zone?.find(zona => x >= zona.inizio && x < zona.fine);
    if (zona?.skin === null) skin = null;
    else if (zona?.skin || config.skin_terreni) {
      skin = skin_terreni[zona?.skin || config.skin_terreni];
    }
    const blocco = rettangolo_fisico(s, x, y, larghezza, altezza, COLORI.terreno);
    if (skin) {
      blocco.visibility.alpha = 0;
      disegna_terreno(s, skin, x, y, larghezza, altezza);
    }
    PP.physics.add_collider(s, meg, blocco);
    blocchi_solidi.push(blocco);
  }

  function tocca_topo(s, topo) {
    if (transizione || game_over || dialogo?.attivo || topo.vita <= 0) return;
    const sopra = topo.corpo.geometry.y - topo.altezza / 2;
    const schiacciato = PP.physics.get_velocity_y(meg) > 0
      && piedi_meg_precedenti <= sopra + 8
      && meg.geometry.y < sopra;
    // I topi grandi non sono schiacciabili, anche dopo il primo colpo.
    if (topo.grande && schiacciato) { riprova(s); return; }
    // Il colpo già attivo ha precedenza sul contatto laterale.
    if (abilita.colpisci_melee(topo)) return;
    if (!schiacciato || topo.grande) { riprova(s); return; }
    PP.physics.set_velocity_y(meg, -RIMBALZO_TOPO);
    nemici.danneggia(topo);
  }

  function riprova(s) {
    if (transizione || game_over) return;
    abilita.termina();
    vite -= 1;
    game_over = true;
    if (vite === 0) azzera_esplorazione();
    PP.physics.set_velocity_x(meg, 0);
    PP.physics.set_velocity_y(meg, 0);
    PP.physics.set_allow_gravity(meg, false);
    s.physics.world.pause();
    aggiorna_hud();
    crea_schermata_sconfitta(s, {
      vite,
      riprendi: () => {
        if (transizione || vite <= 0) return;
        transizione = true;
        PP.scenes.start(nome);
      },
      ricomincia,
    });
  }

  function ricomincia() {
    if (transizione) return;
    abilita.termina();
    azzera_esplorazione();
    partenza = config.partenza;
    vite = VITE_MAX;
    tutorial = crea_stato_tutorial();
    dialoghi_finiti.clear();
    game_over = false;
    transizione = true;
    PP.scenes.start(nome);
  }

  function completa() {
    if (transizione || game_over || !missione_budino?.puo_completare()) return;
    abilita.termina();
    azzera_esplorazione();
    transizione = true;
    partenza = config.partenza;
    vite = VITE_MAX;
    tutorial = crea_stato_tutorial();
    dialoghi_finiti.clear();
    PP.scenes.start("crediti");
  }

  function pausa() {
    if (transizione || game_over || PP.scenes.in_overlay_mode) return;
    esc_rilasciato = false;
    apri_pausa(torna_menu);
  }

  function torna_menu() {
    if (transizione) return;
    abilita.termina();
    azzera_esplorazione();
    partenza = config.partenza;
    vite = VITE_MAX;
    tutorial = crea_stato_tutorial();
    dialoghi_finiti.clear();
    transizione = true;
    PP.scenes.start("menu");
  }

  function aggiorna_hud() {
    hud.aggiorna({ vite,
      salto: abilita.frazione_salto, lancio: abilita.frazione_lancio });
  }

  function aggiorna_skin_meg() {
    skin_meg.setPosition(meg.geometry.x, meg.geometry.y + A_MEG / 2);
    const velocita = PP.physics.get_velocity_x(meg);
    if (velocita !== 0) skin_meg.setFlipX(velocita < 0);
  }

  function update(s) {
    if (!PP.interactive.kb.is_key_down(s, PP.key_codes.ESC)) esc_rilasciato = true;
    if (esc_rilasciato && PP.interactive.kb.is_key_just_down(s, PP.key_codes.ESC)) {
      pausa();
      return;
    }
    abilita?.aggiorna_skin();
    arcieri?.aggiorna(1000 / PP.game.get_physics_fps(s));
    missione_budino?.aggiorna(1000 / PP.game.get_physics_fps(s));
    if (transizione || game_over) return;
    nemici.aggiorna();
    piedi_meg_precedenti = meg.geometry.y + A_MEG / 2;
    const tasti = PP.key_codes;
    const premuto = tasto => PP.interactive.kb.is_key_down(s, tasto);
    const appena = tasto => PP.interactive.kb.is_key_just_down(s, tasto);
    if (dialogo?.attivo) { dialogo.aggiorna(); return; }
    tutorial.posizione(meg.geometry.x, PP.physics.is_on_ground(meg));
    const passo = tutorial.passo;
    // PoliPhaser richiama update con passo fisso alla frequenza della fisica.
    abilita.aggiorna(1000 / PP.game.get_physics_fps(s), {
      sinistra: premuto(tasti.LEFT) || premuto(tasti.A),
      destra: premuto(tasti.RIGHT) || premuto(tasti.D),
      salto: passo >= 2 && (appena(tasti.SPACE) || appena(tasti.UP) || appena(tasti.W)),
      melee: passo >= 1 && appena(tasti.C), lancio: passo >= 3 && appena(tasti.V),
    });
    hud.aggiorna_tutorial(tutorial);
    aggiorna_porta_tutorial(s);
    aggiorna_hud();
    if (meg.geometry.y > ALTEZZA + A_MEG) riprova(s);
  }

  function destroy(s) {
    s.events.off("postupdate", aggiorna_skin_meg);
    arcieri?.distruggi();
    missione_budino?.distruggi();
    abilita?.distruggi();
  }

  PP.scenes.add(nome, preload, create, update, destroy);
  return { get meg() { return meg; } };
}
