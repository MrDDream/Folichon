// Couleurs proposées pour le bloc d'un projet, d'après ses images et les blocs voisins.
// Calculs purs (sans page ni canvas), en OKLCH : à clarté égale, deux teintes y paraissent
// vraiment aussi claires l'une que l'autre.

const RAD = Math.PI / 180;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

function rgbToLab(r, g, b) {
  const [lr, lg, lb] = [r, g, b].map((v) => toLinear(v / 255));
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  };
}

function hexToRgb(hex) {
  let h = String(hex ?? '')
    .trim()
    .replace(/^#/, '');
  if (/^[0-9a-f]{3,4}$/i.test(h)) h = [...h].map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) return null;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

const hexToLab = (hex) => {
  const rgb = hexToRgb(hex);
  return rgb && rgbToLab(...rgb);
};
const chroma = (lab) => Math.hypot(lab.a, lab.b);
const hue = (lab) => (Math.atan2(lab.b, lab.a) / RAD + 360) % 360;
const hueGap = (h1, h2) => Math.abs(((h1 - h2 + 540) % 360) - 180);

// Couleur OKLCH → #RRGGBB ; la saturation est réduite si l'écran ne peut pas l'afficher.
function hex(L, C, H) {
  for (let c = C; ; c = Math.max(0, c - 0.004)) {
    const a = c * Math.cos(H * RAD);
    const b = c * Math.sin(H * RAD);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
    ];
    if (c === 0 || rgb.every((v) => v >= -0.0005 && v <= 1.0005)) {
      const byte = (v) => Math.round(toGamma(clamp(v, 0, 1)) * 255);
      return `#${rgb.map((v) => byte(v).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
    }
  }
}

// Vrai si la valeur est une couleur #RGB, #RRGGBB… lisible.
export const isColor = (value) => Boolean(hexToRgb(value));

// Contraste WCAG entre deux couleurs (de 1 à 21).
export function contrast(hex1, hex2) {
  const [x, y] = [hex1, hex2].map((h) => {
    const [r, g, b] = hexToRgb(h).map((v) => toLinear(v / 255));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  });
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// Écart visible entre deux fonds. La teinte compte plus que la clarté : deux fonds pastel
// de teintes différentes doivent être reconnus comme différents.
const labDistance = (x, y) => Math.hypot(x.L - y.L, 1.5 * (x.a - y.a), 1.5 * (x.b - y.b));
export function distance(hex1, hex2) {
  return labDistance(hexToLab(hex1), hexToLab(hex2));
}

export const MIN_NEIGHBOUR_DISTANCE = 0.05;

// Une grande image fondue dans un bloc y laisse un halo si ses bords et le fond sont trop
// différents.
export const leavesHalo = (edge, bg) => distance(edge, bg) > 0.15;

// Ce qu'il faut savoir d'une image, à partir de ses pixels RGBA :
// edge : couleur dominante des bords (null si l'image est détourée) ;
// lightness : clarté moyenne ; hues : force de chaque teinte, par tranches de 10°.
export function analyzePixels(data, width, height) {
  const band = Math.max(1, Math.round(Math.min(width, height) * 0.08));
  const hues = new Array(36).fill(0);
  const border = [];
  let borderCount = 0;
  let visible = 0;
  let lightness = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const onEdge = x < band || y < band || x >= width - band || y >= height - band;
      if (onEdge) borderCount++;
      if (data[i + 3] < 128) continue;
      const lab = rgbToLab(data[i], data[i + 1], data[i + 2]);
      visible++;
      lightness += lab.L;
      const c = chroma(lab);
      if (c > 0.06) hues[Math.floor(hue(lab) / 10) % 36] += c;
      if (onEdge) border.push(lab);
    }
  }
  return {
    edge: border.length > borderCount * 0.6 ? dominant(border) : null,
    lightness: visible ? lightness / visible : 1,
    hues: hues.map((v) => v / Math.max(1, visible))
  };
}

// Couleur la plus présente : la case la mieux remplie, puis la moyenne des couleurs proches.
function dominant(labs) {
  const bins = new Map();
  for (const lab of labs) {
    const key = [lab.L, lab.a, lab.b].map((v) => Math.round(v / 0.05)).join();
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(lab);
  }
  const mean = (list) => {
    const sum = (k) => list.reduce((acc, lab) => acc + lab[k], 0) / list.length;
    return { L: sum('L'), a: sum('a'), b: sum('b') };
  };
  const center = mean([...bins.values()].reduce((best, bin) => (bin.length > best.length ? bin : best)));
  const { L, a, b } = mean(labs.filter((lab) => labDistance(lab, center) < 0.08));
  return hex(L, Math.hypot(a, b), hue({ a, b }));
}

// Teintes marquantes de plusieurs images, de la plus forte à la plus faible.
function mainHues(analyses) {
  const total = new Array(36).fill(0);
  for (const { hues } of analyses) hues.forEach((v, i) => (total[i] += v));
  const smooth = total.map((v, i) => v + (total[(i + 35) % 36] + total[(i + 1) % 36]) / 2);
  const picked = [];
  for (const { v, h } of smooth.map((v, i) => ({ v, h: i * 10 + 5 })).sort((x, y) => y.v - x.v)) {
    if (v < 0.001 || picked.length === 3) break;
    if (picked.every((p) => hueGap(p, h) >= 40)) picked.push(h);
  }
  return picked;
}

// Première clarté, en partant de L vers le clair ou le sombre, assez contrastée avec le fond.
function readable(bg, L, C, H, ratio, lighter) {
  for (let l = L; l > 0 && l < 1; l += lighter ? 0.01 : -0.01) {
    const candidate = hex(l, C, H);
    if (contrast(candidate, bg) >= ratio) return candidate;
  }
  return lighter ? '#FFFFFF' : '#000000';
}

// Les sept couleurs d'un bloc à partir de son fond : textes lisibles (contraste WCAG AA).
export function themeFor(bg, accentHue) {
  const lab = hexToLab(bg);
  const H = chroma(lab) > 0.008 ? hue(lab) : (accentHue ?? 285);
  const A = accentHue ?? H;
  // Fond moyen : le texte est clair ou sombre selon ce qui se lit le mieux.
  const light = contrast(bg, '#FFFFFF') > contrast(bg, '#000000');
  const ink = light ? '#FFFFFF' : readable(bg, 0.3, 0.09, H, 7, false);
  const text = readable(bg, light ? 0.82 : 0.42, light ? 0.025 : 0.05, H, 5, light);
  const slogan = readable(bg, light ? 0.86 : 0.38, light ? 0.08 : 0.12, A, 5, light);
  const accent = readable(bg, light ? 0.72 : 0.54, 0.17, A, 3, light);
  const onAccent = ['#FFFFFF', hex(0.2, 0.04, A), '#000000'].find((c) => contrast(c, accent) >= 4.5);
  const surfaces = light
    ? [hex(lab.L + 0.07, chroma(lab), H), hex(Math.max(0, lab.L - 0.08), chroma(lab), H)]
    : [lab.L > 0.8 ? '#FFFFFF' : hex(lab.L + 0.08, chroma(lab), H)];
  const surface = surfaces.find((c) => contrast(c, ink) >= 4.5) || bg;
  return { bg, ink, text, slogan, accent, onAccent, surface };
}

const TONES = {
  light: { L: 0.93, C: 0.04, label: 'Clair' },
  medium: { L: 0.84, C: 0.085, label: 'Soutenu' },
  dark: { L: 0.27, C: 0.05, label: 'Sombre' }
};

// Propositions pour un projet, la meilleure d'abord.
// images, logo : résultats d'analyzePixels ; type : présentation des visuels ;
// neighbours : fonds du projet précédent et du suivant, à éviter ;
// others : fonds de tous les autres projets, pour choisir une teinte encore peu utilisée.
export function suggestThemes({ images = [], logo = null, type = 'phones', neighbours = [], others = [] }, max = 6) {
  const avoid = neighbours.map(hexToLab).filter(Boolean);
  const fromImages = mainHues([...images, logo].filter(Boolean));
  const usedHues = [...others, ...neighbours]
    .map(hexToLab)
    .filter((lab) => lab && chroma(lab) > 0.015)
    .map(hue);
  const isolation = (h) => Math.min(180, ...usedHues.map((u) => hueGap(u, h)));
  const spare = Array.from({ length: 12 }, (_, i) => i * 30 + 15)
    .filter((h) => fromImages.every((p) => hueGap(p, h) >= 30))
    .sort((x, y) => isolation(y) - isolation(x));
  const hues = [...fromImages.map((h) => [h, true]), ...spare.map((h) => [h, false])];

  const candidates = [];
  const edge = type === 'wide' ? images[0]?.edge : null;
  if (edge) {
    // Image fondue dans le bloc : le fond garde la clarté de ses bords, sinon un halo apparaît.
    const lab = hexToLab(edge);
    candidates.push({ label: 'Fond de l’image', bg: edge, hue: fromImages[0] });
    const C = Math.max(chroma(lab), 0.035);
    for (const [h, own] of hues) {
      candidates.push({ label: own ? 'Teinte de l’image' : 'Autre teinte', bg: hex(lab.L, C, h), hue: h });
    }
  } else {
    // Captures posées sur le bloc : le fond doit s'en détacher.
    const lightness = images.length ? images.reduce((acc, img) => acc + img.lightness, 0) / images.length : 1;
    const tones = lightness < 0.5 ? ['light', 'medium'] : ['light', 'dark', 'medium'];
    const add = (tone, h) =>
      candidates.push({ label: TONES[tone].label, bg: hex(TONES[tone].L, TONES[tone].C, h), hue: h });
    const own = hues.filter(([, isOwn]) => isOwn);
    // D'abord chaque teinte de l'image dans un ton différent, puis les autres combinaisons.
    for (let shift = 0; shift < tones.length; shift++) {
      own.forEach(([h], i) => add(tones[(i + shift) % tones.length], h));
    }
    hues.slice(own.length).forEach(([h], i) => add(tones[i % tones.length], h));
  }

  const chosen = [];
  for (const candidate of candidates) {
    if (chosen.length === max) break;
    const lab = hexToLab(candidate.bg);
    if (avoid.some((other) => labDistance(lab, other) < MIN_NEIGHBOUR_DISTANCE)) continue;
    if (chosen.some((c) => distance(c.theme.bg, candidate.bg) < 0.03)) continue;
    chosen.push({ label: candidate.label, hue: candidate.hue, theme: themeFor(candidate.bg, candidate.hue) });
  }
  return chosen;
}

// Propositions pour un mini projet : quatre couleurs seulement, et pas d'image. L'icône est posée
// sur un carré blanc, sa couleur est donc choisie sur du blanc.
export function suggestMiniThemes({ neighbours = [], others = [] }, max = 6) {
  return suggestThemes({ neighbours, others }, max).map(({ label, hue: h, theme }) => ({
    label,
    theme: { bg: theme.bg, ink: theme.ink, text: theme.text, iconColor: themeFor('#FFFFFF', h).accent }
  }));
}
