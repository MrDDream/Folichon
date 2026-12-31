// Disposition de la page publique, réglée dans l'admin (content.layout). Une valeur absente ou
// inconnue prend la première de sa liste.
import { list } from './helpers.js';

export const layoutOptions = {
  radius: ['soft', 'square', 'round'],
  density: ['airy', 'compact'],
  menu: ['side', 'top', 'none'],
  hero: ['right', 'left', 'center', 'compact'],
  projects: ['rows', 'grid', 'mosaic', 'carousel', 'list']
};
export const SECTIONS = ['projets', 'parcours', 'competences'];

export function siteLayout(content) {
  const saved = content?.layout && typeof content.layout === 'object' ? content.layout : {};
  const layout = Object.fromEntries(
    Object.entries(layoutOptions).map(([key, values]) => [key, values.includes(saved[key]) ? saved[key] : values[0]])
  );
  const hidden = list(saved.hidden);
  // Ordre choisi, complété par les sections qui n'y sont pas ; sans doublon.
  const order = [...new Set([...list(saved.order), ...SECTIONS])].filter((id) => SECTIONS.includes(id));
  return {
    ...layout,
    heroStats: saved.heroStats === true,
    duo: saved.duo === true,
    reveal: saved.reveal !== false,
    sections: order.filter((id) => !hidden.includes(id))
  };
}

// Sections groupées pour l'affichage : Parcours et Compétences partagent un cadre quand elles
// se suivent, pour pouvoir être côte à côte.
export function sectionGroups(sections) {
  const groups = [];
  for (const id of sections) {
    const last = groups.at(-1);
    if (id !== 'projets' && last && last[0] !== 'projets') last.push(id);
    else groups.push([id]);
  }
  return groups;
}
