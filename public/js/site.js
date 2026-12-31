// Menu latéral : met en valeur la section visible pendant le défilement.
// Si deux sections se trouvent côte à côte, elles peuvent être actives ensemble.

const links = (selector) =>
  [...document.querySelectorAll(selector)]
    .map((a) => ({
      a,
      li: a.parentElement,
      top: document.querySelector(`.topnav a[href="${a.hash}"]`),
      section: document.getElementById(a.hash.slice(1))
    }))
    .filter((it) => it.section);

const items = links('.sidenav > ol > li > a[href^="#"]');
// Sous-menu : un lien par grand projet.
const subs = links('.sn-sub a[href^="#"]');

function updateSubs(line) {
  subs.forEach((it) => {
    const r = it.section.getBoundingClientRect();
    const on = r.top <= line && r.bottom > line;
    it.li.classList.toggle('is-active', on);
    it.li.classList.toggle('is-passed', r.top <= line);
    if (on) it.a.setAttribute('aria-current', 'true');
    else it.a.removeAttribute('aria-current');
  });
}

function update() {
  const line = innerHeight * 0.4;
  const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  updateSubs(line);
  const active = [];
  if (atBottom) {
    active.push(items.length - 1);
  } else {
    items.forEach((it, i) => {
      const r = it.section.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) active.push(i);
    });
  }
  // Entre deux sections (marges), on garde l'état précédent.
  if (!active.length) return;
  const last = Math.max(...active);
  items.forEach((it, i) => {
    const on = active.includes(i);
    it.li.classList.toggle('is-active', on);
    it.li.classList.toggle('is-passed', i <= last);
    it.top?.classList.toggle('is-active', on);
    if (on) it.a.setAttribute('aria-current', 'true');
    else it.a.removeAttribute('aria-current');
  });
}

let ticking = false;
addEventListener(
  'scroll',
  () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      update();
    });
  },
  { passive: true }
);
addEventListener('resize', update);
update();

// Animation au clic : onde sur le point, puis la section « arrive » une fois le défilement fini.
function replay(el, cls, ms) {
  el.classList.remove(cls);
  void el.offsetWidth; // relance l'animation même si on reclique sur le même lien
  el.classList.add(cls);
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove(cls), ms);
}

// Défilement animé vers une section : départ doux, accélération, arrivée en douceur.
// Fait en JS pour être identique partout (le défilement « smooth » du navigateur
// est coupé quand le système demande de réduire les animations).
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
let scrollAnim = null;

function stopScroll() {
  if (!scrollAnim) return;
  cancelAnimationFrame(scrollAnim.frame);
  scrollAnim = null;
}

function scrollToSection(section, onDone) {
  stopScroll();
  const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
  const max = document.documentElement.scrollHeight - innerHeight;
  const from = scrollY;
  const to = Math.max(0, Math.min(max, section.getBoundingClientRect().top + scrollY - margin));
  const distance = to - from;
  if (Math.abs(distance) < 2) return onDone();
  // De 0,45 s pour un petit saut à 1,1 s pour toute la page.
  const duration = Math.min(1100, 450 + Math.abs(distance) * 0.12);
  const start = performance.now();
  const anim = { frame: 0 };
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    scrollTo({ top: from + distance * ease(t), behavior: 'instant' });
    if (t < 1) anim.frame = requestAnimationFrame(step);
    else {
      scrollAnim = null;
      onDone();
    }
  };
  scrollAnim = anim;
  anim.frame = requestAnimationFrame(step);
}

// Si on reprend la main (molette, doigt, clavier), l'animation s'arrête.
['wheel', 'touchstart', 'keydown'].forEach((type) => addEventListener(type, stopScroll, { passive: true }));

// Bouton clair / sombre (le thème de départ est posé par theme.js dans <head>).
const themeToggle = document.querySelector('.theme-toggle');
if (themeToggle) {
  const root = document.documentElement;
  const label = () => {
    // Libellés fournis par la page, dans la langue du site.
    const text = root.dataset.theme === 'dark' ? themeToggle.dataset.toLight : themeToggle.dataset.toDark;
    themeToggle.setAttribute('aria-label', text);
    themeToggle.title = text;
  };
  label();
  new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  themeToggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* stockage indisponible : le choix vaut pour cette visite */
    }
  });
}

// Bouton Partager : le menu du téléphone (toutes ses applis) quand le navigateur le propose,
// sinon le menu du site (WhatsApp, Telegram, SMS, e-mail, réseaux, copie du lien).
// Le menu du téléphone n'existe qu'en HTTPS.
const shareBtn = document.querySelector('.share-btn');
const sheet = document.querySelector('.share-sheet');
if (shareBtn && sheet) {
  // Même adresse que celle des liens du menu, calculée par le serveur.
  const url = document.querySelector('link[rel="canonical"]')?.href || location.origin + location.pathname;
  const title = document.title;
  const description = document.querySelector('meta[name="description"]')?.content || '';

  // Le presse-papiers moderne n'existe qu'en HTTPS : on garde l'ancienne méthode en secours.
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const field = Object.assign(document.createElement('textarea'), { value: text });
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;opacity:0';
      document.body.append(field);
      field.select();
      const ok = document.execCommand('copy');
      field.remove();
      return ok;
    }
  };
  const copyButton = sheet.querySelector('[data-share="copy"]');
  const copyLabel = copyButton.querySelector('.copy-label');
  const copyText = copyLabel.textContent;
  copyButton.addEventListener('click', async () => {
    if (!(await copy(url))) return prompt(copyButton.dataset.prompt, url);
    copyLabel.textContent = copyButton.dataset.copied;
    setTimeout(() => {
      sheet.close();
      copyLabel.textContent = copyText;
    }, 900);
  });
  sheet.querySelector('.share-close').addEventListener('click', () => sheet.close());
  // Un clic sur le fond assombri ferme le menu.
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) sheet.close();
  });
  sheet.querySelectorAll('a[data-share]').forEach((a) => a.addEventListener('click', () => sheet.close()));

  shareBtn.hidden = false;
  shareBtn.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: description, url });
        return;
      } catch (err) {
        if (err.name === 'AbortError') return; // partage annulé par la personne
      }
    }
    sheet.showModal();
  });
}

// Captures des projets : un clic (ou Entrée) les ouvre en grand.
const lightbox = document.querySelector('.lightbox');
if (lightbox?.showModal) {
  const count = lightbox.querySelector('.lightbox-count');
  const steps = lightbox.querySelectorAll('[data-step]');
  let gallery = [];
  let position = 0;
  const show = (index) => {
    position = (index + gallery.length) % gallery.length;
    large.src = gallery[position].src;
    large.getAnimations().forEach((animation) => {
      animation.currentTime = 0;
      animation.play();
    });
    large.alt = gallery[position].alt;
    count.textContent = `${position + 1} / ${gallery.length}`;
  };
  const large = lightbox.querySelector('img');
  // Toutes les images du projet, y compris celles que le bloc n'affiche pas.
  const open = (img) => {
    const media = img.closest('.project-media');
    gallery = JSON.parse(media.dataset.gallery);
    show([...media.querySelectorAll('img')].indexOf(img));
    for (const node of [count, ...steps]) node.hidden = gallery.length < 2;
    lightbox.showModal();
  };
  document.querySelectorAll('.project-media img').forEach((img) => {
    img.classList.add('is-zoomable');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute(
      'aria-label',
      lightbox.dataset.enlarge.replace('{name}', () => img.alt)
    );
    img.addEventListener('click', () => open(img));
    img.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open(img);
    });
  });
  // Un clic hors des flèches referme ; Échap est géré par le navigateur.
  lightbox.addEventListener('click', (e) => {
    const step = e.target.closest('[data-step]');
    if (step) show(position + Number(step.dataset.step));
    else lightbox.close();
  });
  lightbox.addEventListener('keydown', (e) => {
    if (gallery.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    show(position + (e.key === 'ArrowLeft' ? -1 : 1));
  });
  // Glissement au doigt.
  let startX = null;
  lightbox.addEventListener('touchstart', (e) => (startX = e.touches.length === 1 ? e.touches[0].clientX : null), {
    passive: true
  });
  lightbox.addEventListener('touchend', (e) => {
    const moved = startX === null ? 0 : e.changedTouches[0].clientX - startX;
    if (gallery.length < 2 || Math.abs(moved) < 50) return;
    e.preventDefault(); // sinon le doigt levé compterait comme un clic, qui referme
    show(position + (moved > 0 ? -1 : 1));
  });
}

// Carrousel de projets : flèches, qui s'effacent aux deux bouts.
const carousel = document.querySelector('[data-projects="carousel"] .project-list');
const arrows = document.querySelector('.carousel-nav');
if (carousel && arrows) {
  const refresh = () => {
    const max = carousel.scrollWidth - carousel.clientWidth;
    arrows.hidden = max < 4;
    const [previous, next] = arrows.children;
    previous.disabled = carousel.scrollLeft < 4;
    next.disabled = carousel.scrollLeft > max - 4;
  };
  arrows.addEventListener('click', (e) => {
    const step = Number(e.target.closest('[data-step]')?.dataset.step || 0);
    const width = carousel.firstElementChild.getBoundingClientRect().width + 20;
    carousel.scrollBy({ left: step * width, behavior: 'smooth' });
  });
  carousel.addEventListener('scroll', refresh, { passive: true });
  new ResizeObserver(refresh).observe(carousel);
}

// Projets à déplier : la hauteur glisse au lieu de sauter. On peut changer d'avis en route.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function setFold(details, open) {
  if (calm.matches) {
    details.open = open;
    return;
  }
  const from = details.offsetHeight;
  details.getAnimations().forEach((animation) => animation.cancel());
  details.classList.toggle('is-closing', !open);
  if (open) details.open = true;
  const to = open ? details.offsetHeight : details.firstElementChild.offsetHeight;
  details.style.overflow = 'hidden';
  const animation = details.animate([{ height: `${from}px` }, { height: `${to}px` }], {
    duration: Math.min(620, 320 + Math.abs(to - from) * 0.4),
    easing: 'cubic-bezier(.22, .8, .26, 1)'
  });
  animation.onfinish = () => {
    details.open = open;
    details.classList.remove('is-closing');
    details.style.overflow = '';
  };
}
document.querySelectorAll('.is-fold > details').forEach((details) => {
  details.firstElementChild.addEventListener('click', (e) => {
    e.preventDefault();
    setFold(details, !details.open || details.classList.contains('is-closing'));
  });
});

// Projet visé par un lien : montré dans le carrousel, déplié dans la liste.
function showProject(section) {
  const fold = section?.querySelector(':scope > details');
  if (fold && !fold.open) setFold(fold, true);
  if (carousel?.contains(section)) carousel.scrollTo({ left: section.offsetLeft - carousel.offsetLeft });
}
if (location.hash.startsWith('#projet-')) showProject(document.getElementById(location.hash.slice(1)));

// Apparition des blocs situés plus bas que l'écran. Sans JavaScript, ou si le système
// demande moins d'animations, tout est visible d'emblée.
if ('reveal' in document.documentElement.dataset && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      // Les blocs qui arrivent ensemble se suivent en cascade.
      let rank = 0;
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        const wait = Math.min(rank++, 5) * 90;
        target.style.setProperty('--wait', `${wait}ms`);
        target.classList.add('is-in');
        observer.unobserve(target);
        setTimeout(() => target.classList.remove('to-reveal', 'is-in'), 800 + wait);
      }
    },
    { rootMargin: '0px 0px -6% 0px' }
  );
  document.querySelectorAll('.project, .mini, .card, .contact').forEach((block) => {
    if (block.getBoundingClientRect().top < innerHeight) return;
    block.classList.add('to-reveal');
    observer.observe(block);
  });
}

// Bouton e-mail : l'adresse est stockée inversée et en base64 (voir hideEmail côté serveur).
document.querySelectorAll('[data-mail]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const bytes = Uint8Array.from(atob(btn.dataset.mail), (ch) => ch.charCodeAt(0));
    const address = [...new TextDecoder().decode(bytes)].reverse().join('');
    location.href = `mailto:${address}`;
  });
});

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  const section = a && a.hash.length > 1 && document.getElementById(a.hash.slice(1));
  if (!section || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  if (a.closest('.sidenav')) replay(a.parentElement, 'is-pinged', 700);
  history.pushState(null, '', a.hash);
  showProject(section);
  scrollToSection(section, () => replay(section, 'is-arrived', 1300));
});
