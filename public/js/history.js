// Annuler / Rétablir sur tout le contenu : une étape par pause dans la saisie.
const LIMIT = 100;

// read : renvoie le contenu (objet) ; restore : l'affiche ; changed : état des boutons à revoir.
export function createHistory({ read, restore, changed }) {
  let past = [];
  let future = [];
  let present = '';
  let timer;

  function record() {
    clearTimeout(timer);
    const now = JSON.stringify(read());
    if (now === present) return;
    past.push(present);
    if (past.length > LIMIT) past.shift();
    future.length = 0; // vidée sur place : step() peut être en train de s'en servir
    present = now;
    changed();
  }
  function step(from, to) {
    record();
    if (!from.length) return;
    to.push(present);
    restore(JSON.parse(from.pop()));
    // L'affichage peut compléter le contenu (listes vides…) : ce n'est pas une modification.
    present = JSON.stringify(read());
    changed();
  }
  return {
    start() {
      past = [];
      future = [];
      present = JSON.stringify(read());
      changed();
    },
    edited() {
      clearTimeout(timer);
      timer = setTimeout(record, 500);
    },
    undo: () => step(past, future),
    redo: () => step(future, past),
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0
  };
}
