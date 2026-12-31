// Disposition de la page publique, réglée dans l'admin (content.layout). Une valeur absente ou
// inconnue prend la première de sa liste.
import { list } from './helpers.js';

export const layoutOptions = {
  radius: ['soft', 'square', 'round'],
  density: ['airy', 'compact'],
  menu: ['side', 'top', 'none'],
  hero: ['right', 'left', 'center', 'compact'],
  projects: ['rows', 'grid', 'mosaic', 'carousel', 'list'],
  timeline: ['list', 'columns', 'rows', 'cards', 'fold'],
  reveal: ['up', 'fade', 'side', 'zoom', 'flip', 'blur', 'bounce', 'none'],
  hover: ['none', 'lift', 'grow', 'glow']
};
export const SECTIONS = ['projets', 'parcours', 'competences'];

export function siteLayout(content) {
  let saved = content?.layout && typeof content.layout === 'object' ? content.layout : {};
  // Avant la 0.8.0, l'apparition était une case à cocher.
  if (saved.reveal === false) saved = { ...saved, reveal: 'none' };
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
    minis: !hidden.includes('minis'),
    stats: !hidden.includes('chiffres'),
    contact: !hidden.includes('contact'),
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

// Étape du parcours : expérience ('work') ou formation ('study'). Sans choix dans l'admin,
// c'est deviné d'après l'intitulé, puis l'établissement.
const STUDY_TITLE =
  /^(formation|certification|certificat|certificate)\b|\b(diplomes?|licence|(?<!scrum )master|mastere|bachelor|bts|dut|bac|baccalaureat|doctorat|phd|cap|bep|degree|titre pro|titre professionnel)\b/;
const STUDY_ORG = /\b(ecole|universite|university|lycee|iut|school|college|cfa|afpa|openclassrooms)\b/;
export function stepKind(step) {
  if (['work', 'study'].includes(step?.kind)) return step.kind;
  const plain = (value) =>
    String(value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  return STUDY_TITLE.test(plain(step?.title)) || STUDY_ORG.test(plain(step?.org)) ? 'study' : 'work';
}
// Étapes groupées par type, avec leur rang d'origine ; un groupe vide n'apparaît pas.
export function stepGroups(steps) {
  const all = list(steps).map((step, index) => ({ step, index, kind: stepKind(step) }));
  return ['work', 'study']
    .map((kind) => ({ kind, steps: all.filter((s) => s.kind === kind) }))
    .filter((group) => group.steps.length);
}
