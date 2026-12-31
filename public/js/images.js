// Allègement des images avant leur envoi : réduites et converties par le navigateur, sans
// rien à installer sur le serveur.

const MAX_WIDTH = 2000;
const MAX_HEIGHT = 4000; // une capture de téléphone ou de page entière reste lisible
const QUALITY = 0.88;
const MIN_BYTES = 20 * 1024; // en dessous, rien d'utile à gagner

// Une image animée (WebP, PNG) serait figée par la conversion.
async function isAnimated(file) {
  const head = new TextDecoder('latin1').decode(await file.slice(0, 4096).arrayBuffer());
  return /^RIFF[\s\S]{4}WEBP[\s\S]*ANIM/.test(head) || (head.includes('PNG') && head.includes('acTL'));
}

// Renvoie un fichier plus léger, ou celui d'origine s'il n'y a rien à gagner (déjà léger, format
// non pris en charge, navigateur qui ne sait pas écrire du WebP…).
export async function lighten(file, type = 'image/webp') {
  if (file.size < MIN_BYTES || !/^image\/(png|jpeg|webp)$/.test(file.type)) return file;
  try {
    if (await isAnimated(file)) return file;
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_WIDTH / bitmap.width, MAX_HEIGHT / bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (type === 'image/jpeg') {
      // Pas de transparence en JPEG : sans fond, elle deviendrait noire.
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));
    if (!blob || blob.type !== type || blob.size > file.size * 0.9) return file;
    return new File([blob], type === 'image/jpeg' ? 'image.jpg' : 'image.webp', { type });
  } catch {
    return file;
  }
}
