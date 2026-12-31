// Aperçu en direct : la page publique dessinée par le serveur avec le contenu en cours de
// modification, dans un cadre à côté du formulaire. Rien n'est enregistré.

const PAGE_WIDTH = 1200; // largeur d'écran simulée, réduite à la place disponible
const PHONE_WIDTH = 390;
const KEY = 'folichon-admin-preview';

// load : renvoie le HTML de la page ; target : { selector, index } du bloc en cours de modification.
export function setupPreview({ button, panel, load, target }) {
  const root = document.documentElement;
  const frame = panel.querySelector('iframe');
  const stage = panel.querySelector('.preview-stage');
  const devices = panel.querySelectorAll('[data-device]');
  const message = panel.querySelector('.preview-error');
  let open = false;
  let phone = false;
  let timer;
  let request = 0;
  let head = ''; // <head> affiché : s'il change (thème, polices), le cadre est rechargé
  let shown = ''; // bloc vers lequel l'aperçu a défilé

  function fit() {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width) return;
    const small = innerWidth < 860;
    const page = phone && !small ? PHONE_WIDTH : small ? width : Math.max(width, PAGE_WIDTH);
    const scale = Math.min(1, width / page);
    frame.style.width = `${page}px`;
    frame.style.height = `${height / scale}px`;
    frame.style.transform = `scale(${scale})`;
  }

  // Défile jusqu'au bloc modifié, seulement quand on change de bloc.
  function follow() {
    const doc = frame.contentDocument;
    const { selector, index } = target();
    const key = `${selector}/${index}`;
    if (!open || !doc?.body || !selector || key === shown) return;
    const found = doc.querySelectorAll(selector);
    const node = [...found].find((n) => n.dataset.index === String(index)) || found[index] || found[0];
    if (!node) return;
    shown = key;
    // Projet replié dans la liste, ou hors champ dans le carrousel.
    const fold = node.querySelector(':scope > details');
    if (fold) fold.open = true;
    if (node.parentElement.matches('.project-list')) {
      node.parentElement.scrollLeft = node.offsetLeft - node.parentElement.offsetLeft;
    }
    frame.contentWindow.scrollTo({ top: node.getBoundingClientRect().top + frame.contentWindow.scrollY - 24 });
  }

  // Les scripts de la page ne tournent pas ici : l'apparition choisie est rejouée sur les projets.
  function replay(doc) {
    if (!doc.documentElement.dataset.reveal || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const blocks = doc.querySelectorAll('.project, .mini');
    if (!blocks.length) return;
    frame.contentWindow.scrollTo({ top: blocks[0].getBoundingClientRect().top + frame.contentWindow.scrollY - 60 });
    blocks.forEach((block, i) => {
      block.style.setProperty('--wait', `${Math.min(i, 5) * 90}ms`);
      block.classList.add('to-reveal', 'is-in');
      setTimeout(() => block.classList.remove('to-reveal', 'is-in'), 1400);
    });
  }

  async function update() {
    const current = ++request;
    let html;
    try {
      html = await load();
    } catch (err) {
      if (current === request) {
        message.textContent = err.message;
        message.hidden = false;
      }
      return;
    }
    if (current !== request || !open) return; // une modification plus récente est en route
    message.hidden = true;
    const page = new DOMParser().parseFromString(html, 'text/html');
    page.querySelectorAll('script').forEach((script) => script.remove());
    page.documentElement.dataset.theme = root.dataset.theme || 'light';
    const doc = frame.contentDocument;
    // Les titres et descriptions du <head> ne se voient pas : seul le style compte.
    const style =
      page.documentElement.dataset.style + [...page.querySelectorAll('style, link')].map((n) => n.outerHTML);
    if (head === style && doc?.body) {
      const top = frame.contentWindow.scrollY;
      const from = page.documentElement;
      const moved = doc.documentElement.dataset.reveal !== from.dataset.reveal;
      // Réglages posés sur <html> : langue, disposition…
      for (const attribute of [...doc.documentElement.attributes]) {
        if (!from.hasAttribute(attribute.name)) doc.documentElement.removeAttribute(attribute.name);
      }
      for (const { name, value } of from.attributes) doc.documentElement.setAttribute(name, value);
      const list = doc.querySelector('.project-list')?.scrollLeft;
      const unfolded = [...doc.querySelectorAll('.project')].map((p) => p.querySelector(':scope > details')?.open);
      doc.body.replaceWith(doc.adoptNode(page.body));
      unfolded.forEach((isOpen, i) => {
        const fold = doc.querySelectorAll('.project')[i]?.querySelector(':scope > details');
        if (fold) fold.open = Boolean(isOpen);
      });
      if (list) doc.querySelector('.project-list').scrollLeft = list;
      frame.contentWindow.scrollTo({ top });
      follow();
      if (moved) replay(doc);
    } else {
      head = style;
      shown = '';
      frame.srcdoc = `<!doctype html>${page.documentElement.outerHTML}`;
    }
  }

  frame.addEventListener('load', () => {
    // Les liens de la page ne doivent pas faire quitter l'aperçu.
    frame.contentDocument?.addEventListener('click', (e) => e.preventDefault(), true);
    follow();
  });

  function changed() {
    if (!open) return;
    clearTimeout(timer);
    timer = setTimeout(update, 350);
  }

  function toggle(value) {
    open = value;
    panel.hidden = !open;
    document.body.classList.toggle('has-preview', open);
    button.setAttribute('aria-pressed', String(open));
    try {
      localStorage.setItem(KEY, open ? '1' : '');
    } catch {
      /* le choix vaut pour cette visite */
    }
    if (!open) return;
    fit();
    update();
  }

  button.addEventListener('click', () => toggle(!open));
  for (const device of devices) {
    device.addEventListener('click', () => {
      phone = device.dataset.device === 'phone';
      for (const other of devices) other.setAttribute('aria-pressed', String(other === device));
      fit();
      shown = '';
      follow();
    });
  }
  new ResizeObserver(() => open && fit()).observe(stage);
  new MutationObserver(() => {
    const page = frame.contentDocument?.documentElement;
    if (page) page.dataset.theme = root.dataset.theme;
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  let remembered = false;
  try {
    remembered = Boolean(localStorage.getItem(KEY));
  } catch {
    /* stockage indisponible */
  }
  return { changed, follow, start: () => remembered && toggle(true) };
}
