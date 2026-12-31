// Lecture / écriture du contenu de la page dans DATA_DIR/content.json.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { platformsFromTag } from './helpers.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_FILE = path.join(here, 'default-content.json');

// Retire des listes les éléments vides (null) : un seul suffirait à faire planter la
// page publique (import d'un fichier abîmé, modification à la main…).
export function clean(value) {
  if (Array.isArray(value)) return value.filter((item) => item != null).map(clean);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clean(item)]));
  }
  return value;
}

// Avant 0.5.0, les plateformes d'un grand projet s'écrivaient dans son étiquette
// (« Android · iOS ») : elles deviennent des plateformes avec logo. L'étiquette est gardée
// dans le fichier, mais n'est plus affichée.
function migrate(content) {
  if (!Array.isArray(content?.projects)) return content;
  for (const project of content.projects) {
    if (project && typeof project === 'object' && !Array.isArray(project.platforms) && project.tag) {
      project.platforms = platformsFromTag(project.tag);
    }
  }
  return content;
}

function revisionOf(content) {
  return crypto.createHash('sha256').update(JSON.stringify(content)).digest('hex').slice(0, 16);
}

// Versions précédentes gardées dans DATA_DIR/history, une par enregistrement.
const HISTORY_LIMIT = 20;
const HISTORY_ID = /^(\d{10,16})-[0-9a-f]{16}$/;

export class ConflictError extends Error {}

export function createStore(dataDir) {
  const file = path.join(dataDir, 'content.json');
  const backup = path.join(dataDir, 'content.backup.json');
  const historyDir = path.join(dataDir, 'history');
  fs.mkdirSync(dataDir, { recursive: true });

  if (!fs.existsSync(file)) {
    fs.copyFileSync(DEFAULT_FILE, file);
    console.log(`[contenu] Contenu par défaut créé dans ${file}`);
  }

  let cache = null;
  let cacheMtime = -1;
  let revision = '';

  function mtimeOf() {
    try {
      return fs.statSync(file).mtimeMs;
    } catch {
      return 0;
    }
  }

  // Relit le fichier s'il a changé sur le disque (modifié à la main, restauré…).
  function read() {
    const mtime = mtimeOf();
    if (cache && mtime === cacheMtime) return cache;
    try {
      cache = migrate(clean(JSON.parse(fs.readFileSync(file, 'utf8'))));
    } catch (err) {
      console.error(`[contenu] ${file} illisible (${err.message}), contenu par défaut utilisé.`);
      cache = JSON.parse(fs.readFileSync(DEFAULT_FILE, 'utf8'));
    }
    if (!cache || typeof cache !== 'object' || Array.isArray(cache)) cache = {};
    cacheMtime = mtime;
    revision = revisionOf(cache);
    return cache;
  }

  // Empreinte du contenu actuel : l'admin la renvoie à l'enregistrement pour ne pas
  // écraser une version plus récente (autre onglet, fichier modifié entre-temps).
  function currentRevision() {
    read();
    return revision;
  }

  // Versions gardées, de la plus récente à la plus ancienne. La date est celle où la version
  // avait été enregistrée.
  function history() {
    let names = [];
    try {
      names = fs.readdirSync(historyDir);
    } catch {
      /* aucun enregistrement pour l'instant */
    }
    return names
      .map((name) => name.replace(/\.json$/, ''))
      .filter((id) => HISTORY_ID.test(id))
      .map((id) => ({ id, savedAt: Number(HISTORY_ID.exec(id)[1]) }))
      .sort((a, b) => b.savedAt - a.savedAt);
  }

  // Contenu d'une version gardée, ou null.
  function version(id) {
    if (!HISTORY_ID.test(id)) return null;
    try {
      return migrate(clean(JSON.parse(fs.readFileSync(path.join(historyDir, `${id}.json`), 'utf8'))));
    } catch {
      return null;
    }
  }

  // Range la version en place avant qu'elle soit remplacée. L'historique est un confort :
  // s'il ne peut pas être écrit, l'enregistrement a lieu quand même.
  function archive() {
    try {
      fs.mkdirSync(historyDir, { recursive: true });
      const id = `${Math.round(mtimeOf())}-${currentRevision()}`;
      fs.copyFileSync(file, path.join(historyDir, `${id}.json`));
      for (const old of history().slice(HISTORY_LIMIT)) fs.rmSync(path.join(historyDir, `${old.id}.json`));
    } catch (err) {
      console.error(`[contenu] Historique impossible à écrire : ${err.message}`);
    }
  }

  function write(content, expectedRevision) {
    if (!content || typeof content !== 'object' || Array.isArray(content)) {
      throw new Error('Le contenu doit être un objet JSON.');
    }
    if (expectedRevision && expectedRevision !== currentRevision()) {
      throw new ConflictError('Le contenu a été modifié ailleurs depuis le chargement de cette page.');
    }
    const cleaned = clean(content);
    if (fs.existsSync(file)) {
      if (revisionOf(cleaned) !== currentRevision()) archive();
      fs.copyFileSync(file, backup);
    }
    // Écriture dans un fichier temporaire puis renommage : jamais de fichier à moitié écrit.
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(cleaned, null, 2));
    fs.renameSync(tmp, file);
    cache = cleaned;
    cacheMtime = mtimeOf();
    revision = revisionOf(cleaned);
    return revision;
  }

  return { read, write, history, version, modifiedAt: mtimeOf, revision: currentRevision };
}
