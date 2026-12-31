// Réordonner à la souris ou au doigt, par une poignée. Au clavier, les flèches des listes
// font la même chose.

// handle : poignée ; node : élément déplacé ; siblings : tous les éléments de la liste, dans
// l'ordre ; onMove(de, vers) : appelé au lâcher si la position a changé.
export function sortable(handle, node, siblings, onMove) {
  handle.addEventListener('click', (e) => e.preventDefault()); // la poignée est dans un <summary>
  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const nodes = siblings();
    const from = nodes.indexOf(node);
    const others = nodes.filter((n) => n !== node);
    const start = e.clientY + scrollY;
    let pointer = e.clientY;
    let to = from;
    let frame;
    handle.setPointerCapture(e.pointerId);
    node.classList.add('is-dragged');

    const place = () => {
      node.style.transform = `translateY(${pointer + scrollY - start}px)`;
      to = others.filter((n) => {
        const box = n.getBoundingClientRect();
        return box.top + box.height / 2 < pointer;
      }).length;
      others.forEach((n, i) => {
        n.classList.toggle('drop-before', to !== from && i === to);
        n.classList.toggle('drop-after', to !== from && to === others.length && i === to - 1);
      });
    };
    // Près d'un bord de l'écran, la page défile toute seule.
    const tick = () => {
      const speed = pointer < 110 ? -10 : pointer > innerHeight - 60 ? 10 : 0;
      if (speed) {
        scrollBy({ top: speed, behavior: 'instant' });
        place();
      }
      frame = requestAnimationFrame(tick);
    };
    const move = (event) => {
      pointer = event.clientY;
      place();
    };
    const end = (event) => {
      cancelAnimationFrame(frame);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      node.classList.remove('is-dragged');
      node.style.transform = '';
      others.forEach((n) => n.classList.remove('drop-before', 'drop-after'));
      if (event.type === 'pointerup' && to !== from) onMove(from, to);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
    tick();
  });
}
