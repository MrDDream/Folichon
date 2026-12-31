// Ce que la page publique montre, et sa description pour les moteurs de recherche.
import { list, projectStack, safeUrl, siteText, text } from './helpers.js';

const isShown = (item) => item?.hidden !== true;

// Contenu public : sans les projets masqués, dont rien ne doit paraître dans la page.
export function visibleContent(content) {
  return {
    ...content,
    projects: list(content.projects).filter(isShown),
    miniProjects: list(content.miniProjects).filter(isShown)
  };
}

// Données structurées schema.org (JSON-LD) : la personne et ses projets.
// L'adresse e-mail n'y figure pas : la page la cache aux robots.
export function structuredData(content, pageUrl) {
  const web = (url) => (/^https?:\/\//i.test(safeUrl(url)) ? safeUrl(url) : undefined);
  const absolute = (url) => {
    const safe = safeUrl(url);
    if (!safe || /^(mailto:|tel:|#)/i.test(safe)) return undefined;
    try {
      return new URL(safe, pageUrl).href;
    } catch {
      return undefined;
    }
  };
  const filled = (values) => (values.length ? values : undefined);
  const profile = content.profile || {};
  const projects = [...list(content.projects), ...list(content.miniProjects)].filter((p) => isShown(p) && text(p.name));
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: pageUrl,
    name: text(content.site?.title || profile.name) || undefined,
    inLanguage: siteText(content.site?.lang) === siteText('en') ? 'en' : 'fr',
    mainEntity: {
      '@type': 'Person',
      name: text(profile.name) || undefined,
      url: pageUrl,
      description: text(profile.headline).replace(/\*/g, '') || text(profile.intro) || undefined,
      image: absolute(profile.photo),
      sameAs: filled(
        list(content.socials)
          .map((s) => web(s.url))
          .filter(Boolean)
      ),
      knowsAbout: filled(
        list(content.skills)
          .flatMap((g) => list(g.items))
          .map(text)
          .filter(Boolean)
      )
    },
    hasPart: filled(
      projects.map((p) => {
        const code = web(p.codeUrl);
        const stack = Array.isArray(p.stack) ? projectStack(p.stack).map((s) => s.name) : [];
        return {
          '@type': code ? 'SoftwareSourceCode' : 'CreativeWork',
          name: text(p.name),
          description: text(p.tagline || p.description) || undefined,
          url: web(p.siteUrl) || web(p.url) || code,
          codeRepository: code,
          image: absolute(list(p.media?.images)[0]),
          keywords: filled(stack)
        };
      })
    )
  };
  // « < » échappé : un texte ne peut pas refermer la balise <script>.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
