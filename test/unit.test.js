import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as h from '../src/helpers.js';
import { createAuth } from '../src/auth.js';
import { createImageSizer } from '../src/images.js';
import { createStore } from '../src/store.js';
import { structuredData, visibleContent } from '../src/seo.js';
import { sectionGroups, siteLayout, stepGroups, stepKind } from '../src/layout.js';
import { createHistory } from '../public/js/history.js';
import { isNewer, releaseUrl } from '../src/version.js';
import {
  MIN_NEIGHBOUR_DISTANCE,
  analyzePixels,
  contrast,
  distance,
  leavesHalo,
  suggestMiniThemes,
  suggestThemes,
  themeFor
} from '../public/js/palette.js';
import {
  guessPlatforms,
  guessStack,
  isPrivateAddress,
  parseRepoUrl,
  readmeImages,
  readmeSummary,
  repoLogos,
  logoFiles,
  isSvg,
  svgToPng,
  RepoError
} from '../src/repo.js';
import zlib from 'node:zlib';
import { createZip, crc32, readZip, ZipError } from '../src/zip.js';
import { cardSvg, headlineWords, measure, renderCard, wrap } from '../src/share-card.js';

test('siteTheme : seuls les thèmes connus passent, sinon le thème par défaut', () => {
  for (const name of h.siteThemes) assert.equal(h.siteTheme(name), name);
  for (const bad of [undefined, '', 'inconnu', '" onload="x', 42, null]) assert.equal(h.siteTheme(bad), 'folichon');
});

test('fontCss : polices de la liste ou fichier envoyé, rien d’autre', () => {
  assert.equal(h.fontCss({}), '');
  assert.equal(h.fontCss({ fontDisplay: 'inconnue' }), '');
  assert.match(h.fontCss({ fontDisplay: 'mono' }), /--f-display:'JetBrains Mono'/);
  const custom = h.fontCss({ fontBody: 'custom', fontBodyFile: '/uploads/abc-123.woff2' });
  assert.match(
    custom,
    /@font-face\{font-family:'Folichon Texte';src:url\('\/uploads\/abc-123\.woff2'\) format\('woff2'\)/
  );
  assert.match(custom, /--f-body:'Folichon Texte'/);
  for (const bad of [
    "/uploads/x.woff2');}body{display:none",
    'https://evil.example/x.woff2',
    '/uploads/../x.ttf',
    '/uploads/x.svg'
  ]) {
    assert.equal(h.fontCss({ fontBody: 'custom', fontBodyFile: bad }), '');
  }
});

test('safeUrl : seuls les liens sûrs passent', () => {
  for (const ok of [
    'https://a.fr',
    'http://a.fr/x',
    'mailto:a@b.fr',
    'tel:+33600000000',
    '#projets',
    '/uploads/a.png'
  ]) {
    assert.equal(h.safeUrl(ok), ok);
  }
  for (const bad of [
    'javascript:alert(1)',
    ' JaVaScRiPt:x',
    'data:text/html,x',
    '//evil.fr',
    '/\\evil.fr',
    'ftp://a',
    42,
    null
  ]) {
    assert.equal(h.safeUrl(bad), '', String(bad));
  }
});

test('helpers : cas limites', () => {
  assert.equal(h.slug('Élise Ça Va !'), 'elise-ca-va');
  assert.deepEqual(h.bulletLines('- un\n\n• deux\n  * trois  '), ['un', 'deux', 'trois']);
  assert.equal(h.brandOf('https://www.linkedin.com/in/x'), 'linkedin');
  assert.equal(h.brandOf('https://github.com.evil.fr/'), '');
  assert.equal(h.brandOf('pas une adresse'), '');
  assert.equal(h.social('__proto__'), h.social('website'));
  assert.equal(h.icon('constructor'), h.icon('code'));
  assert.equal(h.color('red', '#000'), '#000');
  assert.match(h.highlight('<b>*x*</b>'), /^&lt;b&gt;<span class="hl">x<\/span>&lt;\/b&gt;$/);
});

function fakeReq(cookie = '') {
  return { headers: { cookie }, secure: false };
}
function fakeRes() {
  const res = { headers: {} };
  res.setHeader = (k, v) => (res.headers[k] = v);
  return res;
}
const cookieOf = (res, name) =>
  [res.headers['Set-Cookie']]
    .flat()
    .find((c) => c.startsWith(`${name}=`))
    .split(';')[0];

test('auth : la session change avec le mot de passe ou la clé 2FA, et la déconnexion la révoque', () => {
  let version = 'cle-1';
  const opts = { secret: 's', cookiePath: '/adm', sessionVersion: () => version };
  const auth = createAuth({ ...opts, password: 'mot-de-passe-1' });
  const res = fakeRes();
  auth.login(fakeReq(), res);
  const cookie = cookieOf(res, 'pf_admin');
  assert.ok(auth.isLoggedIn(fakeReq(cookie)));

  // Autre mot de passe → l'ancien cookie ne vaut plus rien.
  assert.equal(createAuth({ ...opts, password: 'mot-de-passe-2' }).isLoggedIn(fakeReq(cookie)), false);
  // Nouvelle clé 2FA → idem.
  version = 'cle-2';
  assert.equal(auth.isLoggedIn(fakeReq(cookie)), false);
  version = 'cle-1';

  auth.logout(fakeReq(cookie), fakeRes());
  assert.equal(auth.isLoggedIn(fakeReq(cookie)), false);
  // Jetons trafiqués ou mal formés.
  assert.equal(auth.isLoggedIn(fakeReq('pf_admin=a.b.c')), false);
  assert.equal(auth.isLoggedIn(fakeReq('pf_admin=%E0%A4%A')), false);
});

test('auth : limite par IP et limite globale (contre les IP qui changent sans cesse)', () => {
  const auth = createAuth({ password: 'mot-de-passe', secret: 's', cookiePath: '/adm' });
  for (let i = 0; i < 5; i++) auth.check('1.1.1.1', 'faux');
  assert.ok(auth.blocked('1.1.1.1'));
  assert.equal(auth.blocked('2.2.2.2'), false);
  for (let i = 0; i < 30; i++) auth.check(`10.0.0.${i}`, 'faux');
  assert.ok(auth.blocked('3.3.3.3'), 'au-delà de 30 échecs au total, tout le monde attend');
});

test('images : dimensions lues dans les fichiers, sans sortir du dossier', () => {
  const size = createImageSizer({ '/assets/': path.resolve('public') });
  // Images d'exemple (SVG) et logo (PNG).
  assert.deepEqual(size('/assets/img/example-phone-home.svg'), { width: 390, height: 844 });
  assert.deepEqual(size('/assets/img/example-browser.svg'), { width: 1600, height: 960 });
  const png = createImageSizer({ '/docs/': path.resolve('docs') })('/docs/logo.png');
  assert.deepEqual(png, { width: 512, height: 512 });
  assert.equal(size('/assets/../package.json'), null);
  assert.equal(size('/assets/%2e%2e/package.json'), null);
  assert.equal(size('/ailleurs/x.png'), null);
  assert.equal(size('/assets/img/absente.png'), null);
});

test('store : les éléments vides sont retirés, le reste est gardé', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'folichon-store-'));
  try {
    const store = createStore(dir);
    store.write({ projects: [null, { name: 'A', bullets: ['x', null] }], stats: [null] });
    const saved = store.read();
    assert.deepEqual(saved, { projects: [{ name: 'A', bullets: ['x'] }], stats: [] });
    assert.throws(() => store.write([]));
    // Révision : une version périmée est refusée, et un changement fait à la main est relu.
    const rev = store.revision();
    assert.throws(() => store.write({ a: 1 }, 'perimee'), /modifié ailleurs/);
    fs.writeFileSync(path.join(dir, 'content.json'), JSON.stringify({ site: { title: 'À la main' } }));
    fs.utimesSync(path.join(dir, 'content.json'), new Date(), new Date(Date.now() + 5000));
    assert.equal(store.read().site.title, 'À la main');
    assert.notEqual(store.revision(), rev);
    assert.ok(fs.existsSync(path.join(dir, 'content.backup.json')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('versions : comparaison nombre par nombre', () => {
  assert.equal(isNewer('1.10.0', '1.9.2'), true);
  assert.equal(isNewer('v2.0.0', '1.99.99'), true);
  assert.equal(isNewer('1.0.0', '1.0.0'), false);
  assert.equal(isNewer('1.0.0', '1.0.1'), false);
});

test('versions : le lien de la note de version reste sur le dépôt Folichon', () => {
  const ok = 'https://github.com/MrDDream/Folichon/releases/tag/v0.2.0';
  assert.equal(releaseUrl(ok), ok);
  for (const bad of [
    'javascript:alert(1)',
    'https://evil.example/MrDDream/Folichon/',
    'https://github.com/autre/depot/',
    null
  ]) {
    assert.equal(releaseUrl(bad), 'https://github.com/MrDDream/Folichon/releases');
  }
});

test('zip : aller-retour, fichiers compressés (deflate) et archives abîmées', () => {
  const files = [
    { name: 'content.json', data: Buffer.from('{"a":"é"}') },
    { name: 'uploads/photo.png', data: Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]) }
  ];
  const zip = createZip(files);
  assert.deepEqual(readZip(zip), files);
  assert.equal(crc32(Buffer.from('123456789')), 0xcbf43926);

  // Même archive, mais le premier fichier compressé comme le font les outils du système.
  const text = Buffer.from('bonjour '.repeat(50));
  const packed = zlib.deflateRawSync(text);
  const deflated = createZip([{ name: 'a.txt', data: packed }]);
  deflated.writeUInt16LE(8, 8); // méthode, en-tête local
  deflated.writeUInt32LE(crc32(text), 14);
  deflated.writeUInt32LE(text.length, 22);
  const central = deflated.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]));
  deflated.writeUInt16LE(8, central + 10);
  deflated.writeUInt32LE(crc32(text), central + 16);
  deflated.writeUInt32LE(text.length, central + 24);
  assert.deepEqual(readZip(deflated), [{ name: 'a.txt', data: text }]);
  assert.throws(() => readZip(deflated, { maxEntrySize: 100 }), ZipError);

  const broken = Buffer.from(zip);
  broken[44] ^= 0xff; // un octet du contenu change : le CRC ne correspond plus
  assert.throws(() => readZip(broken), ZipError);
  assert.throws(() => readZip(Buffer.from('pas une archive')), ZipError);
  assert.throws(() => readZip(Buffer.alloc(0)), ZipError);
});

test("carte d'aperçu : mots colorés, retour à la ligne, texte échappé", () => {
  assert.deepEqual(headlineWords('Je crée des *apps Android* ici'), [
    { text: 'Je', hl: false },
    { text: 'crée', hl: false },
    { text: 'des', hl: false },
    { text: 'apps', hl: true },
    { text: 'Android', hl: true },
    { text: 'ici', hl: false }
  ]);
  const font = ['Inter', 700];
  assert.ok(measure('MMMM', font, 32) > measure('iiii', font, 32));
  const long = headlineWords('un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze');
  const lines = wrap(long, font, 32, 300, 2);
  assert.equal(lines.length, 2);
  assert.ok(lines.every((l) => measure(l.map((w) => w.text).join(' '), font, 32) <= 300));
  assert.match(lines[1].at(-1).text, /…$/);

  const svg = cardSvg({ name: 'Ada <script>', headline: 'a & b', kicker: '"x"', accent: '#4F3BF5', stats: [] });
  assert.doesNotMatch(svg, /<script>/);
  assert.match(svg, /Ada &lt;script&gt;/);
  assert.match(svg, /a &amp; b/);
  // Sans photo : les initiales dans le rond.
  assert.match(svg, />AS<\/text>/);
  const png = renderCard({
    name: 'Ada Lovelace',
    accent: '#4F3BF5',
    stats: [{ value: '3', label: 'apps', bg: '#FFD84D', text: '#2B2200' }]
  });
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});

test('dépôts : liens GitHub, GitLab, Gitea, SSH et pages internes ramenés au dépôt', () => {
  const cases = [
    ['https://github.com/moi/projet', 'github.com', ['moi', 'projet']],
    ['github.com/moi/projet/tree/main/src', 'github.com', ['moi', 'projet']],
    ['git@github.com:moi/projet.git', 'github.com', ['moi', 'projet']],
    ['https://gitlab.com/groupe/sous-groupe/projet/-/tree/main', 'gitlab.com', ['groupe', 'sous-groupe', 'projet']],
    ['https://codeberg.org/moi/projet/src/branch/main', 'codeberg.org', ['moi', 'projet']],
    ['https://git.maison.fr/moi/projet/releases', 'git.maison.fr', ['moi', 'projet']]
  ];
  for (const [url, host, path] of cases) assert.deepEqual(parseRepoUrl(url), { host, path }, url);
  for (const bad of ['', 'https://github.com/moi', 'ftp://github.com/a/b', 'pas un lien', 'https://x.fr/a/<b>']) {
    assert.throws(() => parseRepoUrl(bad), RepoError, bad);
  }
});

test('dépôts : les adresses du réseau local sont reconnues', () => {
  for (const ip of [
    '127.0.0.1',
    '10.1.2.3',
    '172.20.0.5',
    '192.168.1.1',
    '169.254.169.254',
    '::1',
    'fd00::1',
    '::ffff:192.168.0.1'
  ]) {
    assert.equal(isPrivateAddress(ip), true, ip);
  }
  for (const ip of ['140.82.121.4', '2606:4700::1111', '::ffff:8.8.8.8']) assert.equal(isPrivateAddress(ip), false, ip);
});

test('dépôts et plateformes : devinées d’après les sujets, affichées avec leur logo', () => {
  assert.deepEqual(guessPlatforms(['Android', 'jetpack-compose', 'ios', 'kotlin']), ['android', 'ios']);
  assert.deepEqual(guessPlatforms(['docker'], { Vue: 10 }), ['web']);
  const shown = h.projectPlatforms(['ios', 'inconnue', 'android', 42, 'docker']);
  assert.deepEqual(
    shown.map((p) => [p.id, p.name, p.icon]),
    [
      ['android', 'Android', '/assets/img/platforms/android.svg'],
      ['ios', 'iPhone', '/assets/img/platforms/ios.svg']
    ]
  );
  assert.deepEqual(h.projectPlatforms(undefined), []);
  assert.deepEqual(
    h.platforms.map((p) => p.id),
    ['android', 'ios', 'windows', 'linux', 'macos', 'raspberry-pi', 'web']
  );
  for (const p of h.platforms) assert.ok(fs.existsSync(`public/img/platforms/${p.id}.svg`), p.id);
  // Anciennes étiquettes → plateformes.
  assert.deepEqual(h.platformsFromTag('Android · iOS'), ['android', 'ios']);
  assert.deepEqual(h.platformsFromTag('Web · Docker'), ['web']);
  assert.deepEqual(h.platformsFromTag(''), []);
});

test('technologies : logo trouvé quel que soit le nom saisi, sinon pastille simple', () => {
  for (const [name, id] of [
    ['Kotlin', 'kotlin'],
    ['node.js', 'nodejs'],
    ['Shell', 'bash'],
    ['C++', 'cpp'],
    ['golang', 'go'],
    ['Jetpack Compose', 'compose']
  ]) {
    assert.equal(h.techFor(name)?.id, id, name);
  }
  assert.equal(h.techFor('Truc maison'), null);
  assert.deepEqual(h.projectStack(['Kotlin', '', 'SFTP', null]), [
    { name: 'Kotlin', icon: '/assets/img/tech/kotlin.svg' },
    { name: 'SFTP', icon: '' }
  ]);
  for (const t of h.techs) assert.ok(fs.existsSync(`public/img/tech/${t.id}.svg`), t.id);
  // Langages et sujets du dépôt : noms habituels, sans doublon ni plateforme répétée.
  assert.deepEqual(
    guessStack(['android', 'jetpack-compose', 'docker', 'truc'], { Kotlin: 90, Dockerfile: 1, Shell: 9 }),
    ['Kotlin', 'Bash', 'Docker', 'Jetpack Compose']
  );
});

test('README : premier vrai paragraphe et images utiles', () => {
  const md = [
    '<p align="center"><img src="docs/logo.png"></p>',
    '# Mon projet',
    '[![CI](https://img.shields.io/badge/ci-ok-green)](https://x) ![build](https://github.com/a/b/actions/workflows/ci.yml/badge.svg)',
    '[Site](https://x.fr) · [Installer](#install) · [English](README.en.md)',
    '> [!NOTE]\n> Une note qui ne décrit pas le projet du tout.',
    'Mon projet **range** tes [photos](https://x.fr) et tes vidéos, sur ton propre serveur.',
    '```\nnpm install\n```',
    '![Capture](./docs/screen.webp "Écran") <img src="https://cdn.x.fr/a.png" width=200>',
    '![logo](logo.svg) ![](https://github.com/a/b/blob/main/shot.jpg)'
  ].join('\n\n');
  assert.equal(readmeSummary(md), 'Mon projet range tes photos et tes vidéos, sur ton propre serveur.');
  assert.equal(readmeSummary(md, 'Mon projet range tes photos et tes vidéos, sur ton propre serveur.'), '');
  assert.deepEqual(readmeImages(md, { rawBase: 'https://raw.githubusercontent.com/a/b/main/' }), [
    'https://raw.githubusercontent.com/a/b/main/docs/screen.webp',
    'https://raw.githubusercontent.com/a/b/main/shot.jpg',
    'https://raw.githubusercontent.com/a/b/main/docs/logo.png',
    'https://cdn.x.fr/a.png'
  ]);
  assert.equal(readmeSummary(undefined), '');
  assert.deepEqual(readmeImages(null), []);
});

test('store : les anciennes étiquettes deviennent des plateformes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'folichon-migrate-'));
  try {
    const store = createStore(dir);
    store.write({
      projects: [
        { name: 'A', tag: 'Android · iOS' },
        { name: 'B', tag: 'Web', platforms: ['linux'] }
      ]
    });
    const [a, b] = createStore(dir).read().projects;
    assert.deepEqual(a.platforms, ['android', 'ios']);
    assert.deepEqual(b.platforms, ['linux']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('repoLogos : logo du README, avatar du projet ou de l’organisation, jamais une personne d’office', () => {
  const images = [
    'https://raw.githubusercontent.com/a/b/main/docs/screenshot.png',
    'https://raw.githubusercontent.com/a/b/main/assets/app-logo.png',
    'https://raw.githubusercontent.com/a/b/main/icon.webp'
  ];
  assert.deepEqual(repoLogos(images, { person: ['https://avatars.example/u/1'] }), {
    best: images[1],
    all: [images[1], images[2], 'https://avatars.example/u/1']
  });
  assert.deepEqual(
    repoLogos([images[0]], { owner: ['https://avatars.example/o/2'] }).best,
    'https://avatars.example/o/2'
  );
  assert.deepEqual(repoLogos([images[0]], { project: [''], person: ['https://avatars.example/u/1'] }), {
    best: '',
    all: ['https://avatars.example/u/1']
  });
  assert.deepEqual(repoLogos(), { best: '', all: [] });
});

test('logoFiles : « logo.* » d’abord, puis les grandes icônes, près de la racine', () => {
  assert.deepEqual(
    logoFiles([
      'README.md',
      'node_modules/pkg/logo.png',
      'static/icone-32.png',
      'static/icone-512.png',
      'docs/logo.svg',
      'src/assets/app-logo-dark.png',
      'public/favicon.ico',
      'docs/screenshot.png'
    ]),
    ['docs/logo.svg', 'src/assets/app-logo-dark.png', 'static/icone-512.png', 'static/icone-32.png']
  );
  assert.deepEqual(logoFiles(null), []);
});

test('SVG : reconnu puis converti en PNG, sans charger les images qu’il appelle', () => {
  const svg = Buffer.from(
    '<?xml version="1.0"?>\n<!-- logo --><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10"><image xlink:href="file:///etc/passwd" width="10" height="10"/><circle cx="5" cy="5" r="4" fill="red"/></svg>'
  );
  assert.ok(isSvg(svg));
  assert.ok(!isSvg(Buffer.from('<html><svg></svg></html>')));
  const png = svgToPng(svg, 64);
  assert.deepEqual([...png.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
  assert.throws(() => svgToPng(Buffer.from('<svg')), RepoError);
});

// Image unie, avec un carré d'une autre couleur au centre (RGBA).
function picture(edge, center, size = 60, alpha = 255) {
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inside = Math.abs(x - size / 2) < size / 4 && Math.abs(y - size / 2) < size / 4;
      data.set(inside ? [...center, 255] : [...edge, alpha], (y * size + x) * 4);
    }
  }
  return analyzePixels(data, size, size);
}

const assertReadable = (c) => {
  assert.ok(contrast(c.ink, c.bg) >= 4.5, `titre sur ${c.bg}`);
  assert.ok(contrast(c.text, c.bg) >= 4.5, `texte sur ${c.bg}`);
  assert.ok(contrast(c.slogan, c.bg) >= 4.5, `accroche sur ${c.bg}`);
  assert.ok(contrast(c.accent, c.bg) >= 3, `accent sur ${c.bg}`);
  assert.ok(contrast(c.onAccent, c.accent) >= 4.5, `texte sur l'accent, fond ${c.bg}`);
  assert.ok(contrast(c.ink, c.surface) >= 4.5, `pastilles sur ${c.bg}`);
};

test('couleurs proposées : textes lisibles sur n’importe quel fond', () => {
  for (let i = 0; i <= 0xffffff; i += 0x0a1b3f)
    assertReadable(themeFor(`#${i.toString(16).padStart(6, '0')}`, i % 360));
  for (const bg of ['#000000', '#FFFFFF', '#777777', '#D8D8CE', '#2B2E3D']) assertReadable(themeFor(bg));
});

test('couleurs proposées : une grande image claire garde un fond de la même clarté', () => {
  const beige = picture([216, 216, 206], [240, 100, 60]);
  assert.equal(beige.edge, '#D8D8CE');
  const found = suggestThemes({ images: [beige], type: 'wide', neighbours: ['#FFFFFF'] });
  assert.equal(found[0].theme.bg, '#D8D8CE');
  assert.ok(found.length >= 4);
  for (const { theme } of found) assert.ok(contrast(theme.bg, beige.edge) < 1.15, theme.bg);
});

test('couleurs proposées : jamais celles des projets voisins', () => {
  const beige = picture([216, 216, 206], [240, 100, 60]);
  for (const type of ['wide', 'phones', 'browser']) {
    const input = { images: [beige], type };
    for (const { theme } of suggestThemes(input)) {
      const neighbours = [theme.bg, '#FFFFFF'];
      const found = suggestThemes({ ...input, neighbours });
      assert.ok(found.length >= 3, `${type} ${theme.bg}`);
      for (const s of found) {
        for (const n of neighbours) assert.ok(distance(s.theme.bg, n) >= MIN_NEIGHBOUR_DISTANCE);
      }
    }
  }
});

test('couleurs proposées : image détourée ou projet sans image', () => {
  assert.equal(picture([0, 0, 0], [20, 90, 220], 60, 0).edge, null);
  assert.ok(suggestThemes({}).length >= 4);
});

test('couleurs proposées : jamais de halo, contrairement à un fond sombre sous une image claire', () => {
  const beige = picture([216, 216, 206], [240, 100, 60]);
  assert.ok(leavesHalo(beige.edge, '#2A2E3D'));
  for (const { theme } of suggestThemes({ images: [beige], type: 'wide' })) {
    assert.equal(leavesHalo(beige.edge, theme.bg), false, theme.bg);
  }
});

test('couleurs proposées pour un mini projet : lisibles, icône visible sur son carré blanc', () => {
  const found = suggestMiniThemes({ neighbours: ['#E8E6F0'], others: ['#EDE8FD', '#DCE9FF'] });
  assert.ok(found.length >= 4);
  for (const { theme: c } of found) {
    assert.deepEqual(Object.keys(c), ['bg', 'ink', 'text', 'iconColor']);
    assert.ok(contrast(c.text, c.bg) >= 4.5 && contrast(c.ink, c.bg) >= 4.5, c.bg);
    assert.ok(contrast(c.iconColor, '#FFFFFF') >= 3, c.iconColor);
    assert.ok(distance(c.bg, '#E8E6F0') >= MIN_NEIGHBOUR_DISTANCE);
  }
});

test('historique : 20 versions au plus, rien si le contenu n’a pas changé', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'folichon-history-'));
  const store = createStore(dir);
  for (let i = 0; i < 24; i++) {
    store.write({ n: i });
    // Dates d'enregistrement espacées, sans attendre.
    fs.utimesSync(path.join(dir, 'content.json'), 1_700_000_000 + i, 1_700_000_000 + i);
  }
  assert.equal(store.history().length, 20);
  store.write({ n: 23 });
  assert.equal(store.history().length, 20);
  assert.ok(!store.history().some(({ id }) => store.version(id).n === 23));
  assert.equal(store.version('../content'), null);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('données structurées : un texte ne peut pas refermer la balise script', () => {
  const json = structuredData(
    { profile: { name: '</script><script>alert(1)' }, socials: [{ url: 'mailto:a@b.fr' }, { url: 'https://x.fr' }] },
    'https://exemple.fr/'
  );
  assert.ok(!json.includes('<'));
  assert.deepEqual(JSON.parse(json).mainEntity.sameAs, ['https://x.fr']);
});

test('disposition : valeurs inconnues ignorées, sections complétées et sans doublon', () => {
  const normal = siteLayout({});
  assert.equal(normal.radius, 'soft');
  assert.equal(normal.projects, 'rows');
  assert.equal(normal.reveal, 'up');
  assert.equal(siteLayout({ layout: { reveal: true } }).reveal, 'up'); // case à cocher d'avant la 0.8.0
  assert.equal(siteLayout({ layout: { reveal: false } }).reveal, 'none');
  assert.deepEqual(normal.sections, ['projets', 'parcours', 'competences']);
  for (const layout of [null, 'x', [], { radius: '"><script>', projects: 3, order: 'projets', hidden: {} }]) {
    assert.deepEqual(siteLayout({ layout }), normal);
  }
  const custom = siteLayout({ layout: { order: ['competences', 'inconnue', 'competences'], hidden: ['parcours'] } });
  assert.deepEqual(custom.sections, ['competences', 'projets']);
});

test('disposition : Parcours et Compétences partagent un cadre seulement s’ils se suivent', () => {
  assert.deepEqual(sectionGroups(['projets', 'parcours', 'competences']), [['projets'], ['parcours', 'competences']]);
  assert.deepEqual(sectionGroups(['parcours', 'projets', 'competences']), [['parcours'], ['projets'], ['competences']]);
  assert.deepEqual(sectionGroups([]), []);
});

test('section masquée : son contenu ne sort pas du serveur', () => {
  const shown = visibleContent({
    skills: [{ items: ['Go'] }],
    projects: [{ name: 'A' }],
    layout: { hidden: ['competences'] }
  });
  assert.deepEqual(shown.skills, []);
  assert.equal(shown.projects.length, 1);
});

test('blocs masqués : chiffres clés, mini projets et contact ne sortent pas du serveur', () => {
  const content = {
    stats: [{ value: 1 }],
    projects: [{ name: 'A' }],
    miniProjects: [{ name: 'B' }],
    contact: { email: 'a@b.fr' }
  };
  const shown = visibleContent({ ...content, layout: { hidden: ['chiffres', 'minis', 'contact'] } });
  assert.deepEqual([shown.stats, shown.miniProjects, shown.contact], [[], [], {}]);
  assert.equal(shown.projects.length, 1);
  assert.deepEqual(visibleContent(content).contact, content.contact);
});

test('parcours : type choisi, sinon deviné', () => {
  const kind = (title, org = '') => stepKind({ title, org });
  for (const title of ['Master informatique', 'BTS SIO', 'Diplôme d’ingénieur', 'Certification AWS'])
    assert.equal(kind(title), 'study', title);
  for (const title of ['Scrum Master', 'Développeur', 'Chargé de formation', 'Webmaster'])
    assert.equal(kind(title), 'work', title);
  assert.equal(kind('Informatique', 'Université de Lyon'), 'study');
  assert.equal(stepKind({ title: 'Professeur', org: 'Lycée', kind: 'work' }), 'work');
  const groups = stepGroups([{ title: 'BTS' }, { title: 'Dev' }]);
  assert.deepEqual(
    groups.map((g) => [g.kind, g.steps[0].index]),
    [
      ['work', 1],
      ['study', 0]
    ]
  );
  assert.deepEqual(stepGroups([]), []);
});

test('annuler / rétablir : retour exact, et une nouvelle modification efface « rétablir »', () => {
  let content = { n: 0 };
  const history = createHistory({ read: () => content, restore: (c) => (content = c), changed: () => {} });
  history.start();
  history.undo();
  assert.deepEqual(content, { n: 0 });
  content = { n: 1 };
  history.undo(); // la modification en cours est prise en compte
  assert.deepEqual(content, { n: 0 });
  history.redo();
  assert.deepEqual(content, { n: 1 });
  history.undo();
  content = { n: 2 };
  history.redo();
  assert.deepEqual(content, { n: 2 });
  assert.equal(history.canRedo(), false);
});
