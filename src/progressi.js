// PP.game_state conserva i progressi soltanto nella RAM della pagina.
// Non usa localStorage, cookie o salvataggi su disco.
export const COSTO_PADELLA_ARGENTATA = 10;

export function monete_totali() {
  let monete = PP.game_state.get_variable("monete");
  if (!Number.isInteger(monete) || monete < 0) {
    monete = 0;
    PP.game_state.set_variable("monete", monete);
  }
  return monete;
}

export function aggiungi_moneta() {
  const monete = monete_totali() + 1;
  PP.game_state.set_variable("monete", monete);
  return monete;
}

export function padella_argentata_acquistata() {
  return PP.game_state.get_variable("padella_argentata") === true;
}

export function acquista_padella_argentata() {
  if (padella_argentata_acquistata() || monete_totali() < COSTO_PADELLA_ARGENTATA) {
    return false;
  }
  rimuovi_monete(COSTO_PADELLA_ARGENTATA);
  PP.game_state.set_variable("padella_argentata", true);
  return true;
}

export function rimuovi_monete(quantita) {
  if (!Number.isInteger(quantita) || quantita < 0) return monete_totali();
  const monete = Math.max(0, monete_totali() - quantita);
  PP.game_state.set_variable("monete", monete);
  return monete;
}

export const COSTO_CUORE_DORATO = 20;
export const COSTO_STIVALI_LEGGERI = 10;

export function cuore_dorato_acquistato() {
  return PP.game_state.get_variable("cuore_dorato") === true;
}

export function stivali_leggeri_acquistati() {
  return PP.game_state.get_variable("stivali_leggeri") === true;
}

function acquista_bonus(chiave, costo) {
  if (PP.game_state.get_variable(chiave) === true || monete_totali() < costo) return false;
  rimuovi_monete(costo);
  PP.game_state.set_variable(chiave, true);
  return true;
}

export function acquista_cuore_dorato() {
  return acquista_bonus("cuore_dorato", COSTO_CUORE_DORATO);
}

export function acquista_stivali_leggeri() {
  return acquista_bonus("stivali_leggeri", COSTO_STIVALI_LEGGERI);
}

export function azzera_potenziamenti() {
  for (const chiave of ["padella_argentata", "cuore_dorato", "stivali_leggeri"]) {
    PP.game_state.set_variable(chiave, false);
  }
}
