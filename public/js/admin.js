// Éditeur de contenu : un formulaire généré à partir d'un schéma qui décrit
// chaque champ de content.json. Aucune dépendance.

import { currentLang, t } from './i18n.js';
import { setupControls } from './controls.js';
import { lighten } from './images.js';
import { analyzePixels, contrast, isColor, leavesHalo, suggestMiniThemes, suggestThemes } from './palette.js';
import { setupPreview } from './preview.js';
import { createHistory } from './history.js';
import { sortable } from './sortable.js';

const body = document.body;
const BASE = body.dataset.base;
const SOCIAL_TYPES = body.dataset.socialTypes.split(',');
const ICONS = body.dataset.iconNames.split(',');
const FONT_PRESETS = JSON.parse(body.dataset.fontPresets || '[]');
const PLATFORMS = JSON.parse(body.dataset.platforms || '[]');
const TECHS = JSON.parse(body.dataset.techs || '[]');
const TECH_INDEX = JSON.parse(body.dataset.techIndex || '{}');
const $status = document.getElementById('status');
const $save = document.getElementById('save');
const $editor = document.getElementById('editor');
const $sidenav = document.getElementById('sidenav');

// ---------- Schéma ----------
const text = (label, o = {}) => ({ kind: 'text', label, ...o });
const area = (label, o = {}) => ({ kind: 'area', label, ...o });
const color = (label, o = {}) => ({ kind: 'color', label, ...o });
const image = (label, o = {}) => ({ kind: 'image', label, ...o });
const select = (label, options, o = {}) => ({ kind: 'select', label, options, ...o });
const bool = (label, o = {}) => ({ kind: 'bool', label, ...o });
const lines = (label, o = {}) => ({ kind: 'lines', label, ...o });
const group = (label, fields, o = {}) => ({ kind: 'group', label, fields, ...o });
const list = (label, item, o = {}) => ({ kind: 'list', label, item, ...o });
const themes = (label, o = {}) => ({ kind: 'themes', label, ...o });
const font = (label, o = {}) => ({ kind: 'font', label, ...o });
const platforms = (label, o = {}) => ({ kind: 'platforms', label, ...o });
const repoImport = (label, o = {}) => ({ kind: 'repoImport', label, ...o });
const techList = (label, o = {}) => ({ kind: 'techs', label, ...o });
const repoImages = (label, o = {}) => ({ kind: 'repoImages', label, ...o });
const choices = (label, options, o = {}) => ({ kind: 'choices', label, options, ...o });
const blockShown = (block, label) => ({ kind: 'blockShown', block, label });
const sectionOrder = (label, o = {}) => ({ kind: 'sectionOrder', label, ...o });
const palettes = (label, o = {}) => ({ kind: 'palettes', label, ...o });

// Thèmes de la page publique (même liste que siteThemes dans src/helpers.js).
// Les vignettes de l'admin sont dessinées en CSS (.tp-<id> dans admin.css).
const SITE_THEMES = [
  {
    id: 'folichon',
    name: 'Folichon',
    description: 'Le thème d’origine : blocs arrondis et colorés, titres expressifs.'
  },
  {
    id: 'magazine',
    name: 'Magazine',
    description: 'Mise en page de journal : grands titres à empattements, filets, pas de blocs.'
  },
  { id: 'terminal', name: 'Terminal', description: 'Fenêtres de console, police à chasse fixe, curseur qui clignote.' },
  {
    id: 'retro',
    name: 'Rétro',
    description: 'Fenêtres années 90 : reliefs gris, barres de titre bleues, fond vert d’eau.'
  },
  { id: 'neon', name: 'Néon', description: 'Halos de couleur en fond et cartes en verre dépoli.' },
  { id: 'pop', name: 'Pop', description: 'Néo-brutalisme : gros contours, ombres franches, autocollants penchés.' },
  { id: 'cv', name: 'CV sobre', description: 'Une seule colonne, comme un CV imprimé ; les captures sont masquées.' }
];

const theme = group(
  'Couleurs du bloc',
  [
    ['bg', color('Fond')],
    ['ink', color('Titres')],
    ['text', color('Texte')],
    ['slogan', color('Accroche')],
    ['accent', color('Accent (étiquette, bouton principal)')],
    ['onAccent', color('Texte sur l’accent')],
    ['surface', color('Bouton secondaire / pastilles')]
  ],
  {
    grid: true,
    contrast: [
      ['ink', 'bg', 'Titres', 'Fond'],
      ['text', 'bg', 'Texte', 'Fond'],
      ['slogan', 'bg', 'Accroche', 'Fond'],
      ['onAccent', 'accent', 'Texte sur l’accent', 'Accent'],
      ['ink', 'surface', 'Titres', 'Pastilles']
    ],
    colourDefaults: {
      bg: '#FFFFFF',
      ink: '#15131F',
      text: '#4A4659',
      slogan: '#15131F',
      onAccent: '#FFFFFF',
      surface: '#FFFFFF'
    }
  }
);

const hiddenField = ['hidden', bool('Masqué (brouillon) : gardé ici, absent de la page publique')];
const draftTitle = (it) => (it.hidden ? t('{name} · masqué', { name: it.name || '' }) : it.name);

// Vignette des animations : trois blocs, animés au survol (admin.css).
const MOTION_SKETCH = [
  [4, 6, 15, 28, 'accent', 2.5],
  [22.5, 6, 15, 28, 'accent', 2.5],
  [41, 6, 15, 28, 'accent', 2.5]
];

const SECTIONS = [
  {
    id: 'haut',
    title: 'Haut de page',
    fields: [
      [
        'site',
        group('Réglages du site', [
          ['title', text('Titre de l’onglet')],
          ['description', area('Description (moteurs de recherche, partages)')]
        ])
      ],
      [
        'nav',
        group(
          'Menu',
          [
            ['home', text('Accueil (menu latéral)')],
            ['projects', text('Projets')],
            ['timeline', text('Parcours')],
            ['skills', text('Compétences')],
            ['contact', text('Contact')]
          ],
          { grid: true }
        )
      ],
      [
        'profile',
        group('Présentation', [
          ['kicker', text('Petite phrase au-dessus du nom')],
          ['name', text('Prénom et nom')],
          ['headline', text('Accroche', { help: 'Entoure des mots d’astérisques pour les colorer : *apps Android*' })],
          ['intro', area('Texte de présentation')],
          ['photo', image('Photo', { accept: 'image/*', format: 'image/jpeg' })],
          ['primaryButton', text('Bouton principal')],
          ['cvLabel', text('Texte du bouton CV')],
          [
            'cvUrl',
            image('Fichier ou lien du CV (PDF)', {
              accept: 'application/pdf',
              file: true,
              help: 'Vide = bouton masqué'
            })
          ],
          ['socialsLabel', text('Titre des réseaux')]
        ])
      ],
      [
        'socials',
        list(
          'Réseaux',
          group(
            '',
            [
              ['type', select('Service', SOCIAL_TYPES)],
              ['label', text('Libellé')],
              ['url', text('Lien', { help: 'Vide = bouton masqué' })]
            ],
            { grid: true }
          ),
          {
            title: (it) => it.label || it.type,
            addLabel: 'un réseau',
            add: () => ({ type: 'website', label: t('Site'), url: '' })
          }
        )
      ],
      ['layout', blockShown('chiffres', 'Afficher les chiffres clés')],
      [
        'stats',
        list(
          'Chiffres clés',
          group(
            '',
            [
              ['value', text('Nombre')],
              ['label', text('Libellé')],
              ['bg', color('Fond', { help: 'Vide = couleur d’accent' })],
              ['text', color('Texte')]
            ],
            { grid: true, contrast: [['text', 'bg', 'Texte', 'Fond']], colourDefaults: { text: '#FFFFFF' } }
          ),
          {
            title: (it) => `${it.value} ${it.label}`,
            addLabel: 'un chiffre',
            add: () => ({ value: '0', label: t('Nouveau chiffre'), bg: '#FFFFFF', text: '#15131F' })
          }
        )
      ]
    ]
  },
  {
    id: 'projets',
    title: 'Projets',
    fields: [
      [
        'projectsSection',
        group(
          'En-tête de la section',
          [
            ['kicker', text('Surtitre')],
            ['title', text('Titre')],
            ['linkLabel', text('Texte du bouton')],
            ['linkUrl', text('Lien du bouton')]
          ],
          { grid: true }
        )
      ],
      [
        'projects',
        repoImport('Importer depuis un dépôt', {
          help: 'GitHub, GitLab, Codeberg, Gitea, Forgejo ou Bitbucket. Le nom, le logo, l’accroche, la description (début du README), les technologies, les plateformes et les liens sont remplis d’après le dépôt public, puis tu choisis les images. Rien n’est enregistré avant « Enregistrer ».'
        })
      ],
      [
        'projects',
        list(
          'Grands projets',
          group('', [hiddenField], {
            tabs: [
              [
                'Texte',
                [
                  ['name', text('Nom')],
                  ['tagline', text('Accroche')],
                  ['description', area('Description')],
                  ['bullets', lines('Points forts (un par ligne)')],
                  ['platforms', platforms('Plateformes', { help: 'Affichées avec leur logo au-dessus du nom.' })],
                  [
                    'stack',
                    techList('Technologies', {
                      help: 'Entrée ou virgule pour ajouter. Les technologies connues ont leur logo ; les autres restent en pastille simple.'
                    })
                  ]
                ]
              ],
              [
                'Visuels',
                [
                  [
                    'logo',
                    repoImages('Logo', {
                      single: true,
                      accept: 'image/*',
                      help: 'Affiché devant le nom. Une image carrée (PNG, WebP…) de préférence.'
                    })
                  ],
                  [
                    'imageSide',
                    select('Côté des images', [
                      ['right', 'À droite'],
                      ['left', 'À gauche']
                    ])
                  ],
                  [
                    'media',
                    group('Visuels', [
                      [
                        'type',
                        select('Présentation', [
                          ['phones', 'Écrans de téléphone (1 ou 2)'],
                          ['browser', 'Fenêtre de navigateur'],
                          ['wide', 'Grande image fondue dans le fond']
                        ])
                      ],
                      [
                        'framed',
                        bool('Cadre blanc incliné autour des écrans (si les captures n’ont pas déjà de cadre)')
                      ],
                      ['browserUrl', text('Adresse affichée dans la fenêtre')],
                      [
                        'images',
                        list('Images', image('', { describe: true }), {
                          addLabel: 'une image',
                          add: () => '',
                          title: (it, i) => t('Image {n}', { n: i + 1 })
                        })
                      ],
                      ['images', repoImages('Images du dépôt')]
                    ])
                  ]
                ]
              ],
              [
                'Liens',
                [
                  ['codeUrl', text('Lien « Voir le code »')],
                  ['siteUrl', text('Lien « Site du projet »')]
                ]
              ],
              [
                'Couleurs',
                [
                  [
                    'theme',
                    palettes('Couleurs proposées', {
                      help: 'D’après les images et le logo du projet, sans reprendre les couleurs des projets voisins. Les textes restent lisibles sur chaque fond.'
                    })
                  ],
                  ['theme', theme]
                ]
              ]
            ]
          }),
          { title: draftTitle, addLabel: 'un projet', add: () => newProject() }
        )
      ]
    ]
  },
  {
    id: 'mini',
    title: 'Mini projets',
    fields: [
      [
        'miniProjects',
        list(
          'Mini blocs (sur une même ligne)',
          group(
            '',
            [
              ['name', text('Nom')],
              ['description', area('Description')],
              ['stack', text('Technologies')],
              ['url', text('Lien')],
              ['icon', select('Icône', ICONS)],
              hiddenField,
              [
                'colours',
                palettes('Couleurs proposées', {
                  help: 'Sans reprendre les couleurs des mini projets voisins. Les textes restent lisibles sur chaque fond.'
                })
              ],
              ['bg', color('Fond')],
              ['ink', color('Titre')],
              ['text', color('Texte')],
              ['iconColor', color('Icône')]
            ],
            {
              grid: true,
              contrast: [
                ['ink', 'bg', 'Titre', 'Fond'],
                ['text', 'bg', 'Texte', 'Fond']
              ],
              colourDefaults: { bg: '#FFFFFF', ink: '#15131F', text: '#4A4659' }
            }
          ),
          {
            title: draftTitle,
            addLabel: 'un mini projet',
            add: () => ({
              name: t('Nouveau'),
              description: '',
              stack: '',
              url: '',
              icon: 'code',
              bg: '#E8E6F0',
              ink: '#15131F',
              text: '#4A4659',
              iconColor: '#4F3BF5'
            })
          }
        )
      ]
    ]
  },
  {
    id: 'parcours',
    title: 'Parcours',
    fields: [
      [
        'layout',
        group('', [
          [
            'timeline',
            choices(
              'Présentation du parcours',
              [
                [
                  'list',
                  'À la suite',
                  [
                    [6, 4, 1, 32, 'line'],
                    [4, 5, 5, 5, 'accent'],
                    [14, 5, 26, 2, 'ink'],
                    [14, 10, 18, 2, 'line'],
                    [4, 17, 5, 5, 'accent'],
                    [14, 17, 26, 2, 'ink'],
                    [14, 22, 18, 2, 'line'],
                    [4, 29, 5, 5, 'accent'],
                    [14, 29, 26, 2, 'ink'],
                    [14, 34, 18, 2, 'line']
                  ]
                ],
                [
                  'columns',
                  'Deux colonnes',
                  [
                    [4, 4, 16, 3, 'accent'],
                    [4, 12, 20, 2, 'ink'],
                    [4, 16, 14, 2, 'line'],
                    [4, 24, 20, 2, 'ink'],
                    [4, 28, 14, 2, 'line'],
                    [33, 4, 16, 3, 'accent'],
                    [33, 12, 20, 2, 'ink'],
                    [33, 16, 14, 2, 'line'],
                    [33, 24, 20, 2, 'ink'],
                    [33, 28, 14, 2, 'line']
                  ]
                ],
                [
                  'rows',
                  'Dates à gauche',
                  [
                    [4, 3, 16, 3, 'accent'],
                    [4, 11, 11, 2, 'line'],
                    [22, 11, 28, 2, 'ink'],
                    [4, 17, 11, 2, 'line'],
                    [22, 17, 28, 2, 'ink'],
                    [4, 24, 16, 3, 'accent'],
                    [4, 32, 11, 2, 'line'],
                    [22, 32, 28, 2, 'ink']
                  ]
                ],
                [
                  'cards',
                  'Cartes',
                  [
                    [4, 3, 25, 16],
                    [31, 3, 25, 16],
                    [4, 21, 25, 16],
                    [31, 21, 25, 16],
                    [7, 6, 8, 2, 'accent'],
                    [34, 6, 8, 2, 'accent'],
                    [7, 24, 8, 2, 'accent'],
                    [34, 24, 8, 2, 'accent'],
                    [7, 11, 16, 2, 'ink'],
                    [34, 11, 16, 2, 'ink'],
                    [7, 29, 16, 2, 'ink'],
                    [34, 29, 16, 2, 'ink']
                  ]
                ],
                [
                  'fold',
                  'À déplier',
                  [
                    [4, 3, 52, 8],
                    [4, 13, 52, 14],
                    [4, 29, 52, 8],
                    [8, 6, 20, 2, 'ink'],
                    [8, 16, 20, 2, 'ink'],
                    [8, 21, 30, 2, 'line'],
                    [8, 32, 20, 2, 'ink'],
                    [49, 6, 3, 2, 'accent'],
                    [49, 16, 3, 2, 'accent'],
                    [49, 32, 3, 2, 'accent']
                  ]
                ]
              ],
              { help: 'Sauf « À la suite », expériences et formations sont séparées, chacune sous son titre.' }
            )
          ]
        ])
      ],
      [
        'timelineSection',
        group(
          'En-tête',
          [
            ['kicker', text('Surtitre')],
            ['title', text('Titre')]
          ],
          { grid: true }
        )
      ],
      [
        'timeline',
        list(
          'Étapes (de la plus récente à la plus ancienne)',
          group(
            '',
            [
              [
                'kind',
                select(
                  'Type',
                  [
                    ['', 'Automatique'],
                    ['work', 'Expérience'],
                    ['study', 'Formation']
                  ],
                  { help: 'Automatique : deviné d’après l’intitulé et l’établissement' }
                )
              ],
              ['period', text('Période')],
              ['title', text('Poste ou diplôme')],
              ['org', text('Entreprise / école · ville')],
              ['dot', color('Couleur du point', { help: 'Vide = couleur d’accent' })],
              ['description', area('Tâches (une par ligne, affichées en liste à puces)')]
            ],
            { grid: true }
          ),
          {
            title: (it) => `${it.period} · ${it.title}`,
            addLabel: 'une étape',
            add: () => ({ period: '', title: t('Nouvelle étape'), org: '', description: '', dot: '' })
          }
        )
      ]
    ]
  },
  {
    id: 'competences',
    title: 'Compétences',
    fields: [
      [
        'skillsSection',
        group(
          'En-tête',
          [
            ['kicker', text('Surtitre')],
            ['title', text('Titre')]
          ],
          { grid: true }
        )
      ],
      [
        'skills',
        list(
          'Groupes de compétences',
          group(
            '',
            [
              ['group', text('Nom du groupe')],
              ['bg', color('Fond des pastilles')],
              ['text', color('Texte des pastilles')],
              ['items', lines('Compétences (une par ligne)')]
            ],
            {
              grid: true,
              contrast: [['text', 'bg', 'Texte des pastilles', 'Fond des pastilles']],
              colourDefaults: { bg: '#C9BCFF', text: '#15131F' }
            }
          ),
          {
            title: (it) => it.group,
            addLabel: 'un groupe',
            add: () => ({ group: t('Nouveau groupe'), bg: '#C9BCFF', text: '#1E0F5C', items: [] })
          }
        )
      ],
      [
        'languages',
        group(
          'Langues',
          [
            ['label', text('Titre')],
            ['value', text('Langues')]
          ],
          { grid: true }
        )
      ]
    ]
  },
  {
    id: 'contact',
    title: 'Contact & pied de page',
    fields: [
      [
        'contact',
        group('Bloc contact', [
          ['kicker', text('Surtitre')],
          ['title', text('Titre')],
          [
            'email',
            text('Adresse e-mail', {
              help: 'Jamais affichée sur la page : le bouton ouvre la messagerie. Vide = bouton masqué'
            })
          ],
          ['emailButton', text('Texte du bouton e-mail', { help: 'Par défaut : E-mail ↗' })],
          [
            'links',
            list(
              'Liens',
              group(
                '',
                [
                  ['label', text('Libellé')],
                  ['url', text('Lien')]
                ],
                { grid: true }
              ),
              { title: (it) => it.label, addLabel: 'un lien', add: () => ({ label: t('Lien ↗'), url: '' }) }
            )
          ]
        ])
      ],
      [
        'footer',
        group(
          'Pied de page',
          [
            ['left', text('Gauche')],
            ['right', text('Droite')],
            ['poweredBy', bool('Afficher « Powered by Folichon »', { default: true })]
          ],
          { grid: true }
        )
      ]
    ]
  },
  {
    id: 'disposition',
    title: 'Disposition',
    group: 'design',
    fields: [
      [
        'layout',
        group('', [
          [
            'projects',
            choices('Grands projets', [
              [
                'rows',
                'Un par ligne',
                [
                  [4, 4, 52, 15],
                  [8, 8, 16, 2, 'ink'],
                  [8, 12, 12, 2, 'line'],
                  [34, 7, 18, 9, 'accent'],
                  [4, 22, 52, 15],
                  [8, 25, 18, 9, 'accent'],
                  [34, 26, 16, 2, 'ink'],
                  [34, 30, 12, 2, 'line']
                ]
              ],
              [
                'grid',
                'Grille',
                [
                  [4, 4, 25, 32],
                  [7, 7, 19, 14, 'accent'],
                  [7, 25, 14, 2, 'ink'],
                  [7, 29, 10, 2, 'line'],
                  [31, 4, 25, 32],
                  [34, 7, 19, 14, 'accent'],
                  [34, 25, 14, 2, 'ink'],
                  [34, 29, 10, 2, 'line']
                ]
              ],
              [
                'mosaic',
                'Mosaïque',
                [
                  [4, 3, 52, 15],
                  [8, 7, 16, 2, 'ink'],
                  [8, 11, 12, 2, 'line'],
                  [32, 6, 21, 9, 'accent'],
                  [4, 20, 25, 17],
                  [7, 23, 19, 7, 'accent'],
                  [7, 32, 12, 2, 'ink'],
                  [31, 20, 25, 17],
                  [34, 23, 19, 7, 'accent'],
                  [34, 32, 12, 2, 'ink']
                ]
              ],
              [
                'carousel',
                'Carrousel',
                [
                  [4, 6, 30, 28],
                  [7, 9, 24, 12, 'accent'],
                  [7, 25, 14, 2, 'ink'],
                  [7, 29, 10, 2, 'line'],
                  [37, 6, 23, 28],
                  [40, 9, 20, 12, 'accent'],
                  [40, 25, 14, 2, 'ink']
                ]
              ],
              [
                'list',
                'Liste à déplier',
                [
                  [4, 4, 52, 7],
                  [8, 7, 14, 2, 'ink'],
                  [4, 13, 52, 14],
                  [8, 16, 14, 2, 'ink'],
                  [8, 20, 10, 2, 'line'],
                  [34, 15, 19, 10, 'accent'],
                  [4, 29, 52, 7],
                  [8, 32, 14, 2, 'ink']
                ]
              ]
            ])
          ],
          [
            'hero',
            choices('Haut de page', [
              [
                'right',
                'Photo à droite',
                [
                  [4, 6, 52, 28],
                  [9, 13, 20, 4, 'ink'],
                  [9, 20, 16, 2, 'line'],
                  [9, 25, 10, 4, 'accent'],
                  [37, 12, 14, 14, 'photo']
                ]
              ],
              [
                'left',
                'Photo à gauche',
                [
                  [4, 6, 52, 28],
                  [9, 12, 14, 14, 'photo'],
                  [30, 13, 20, 4, 'ink'],
                  [30, 20, 16, 2, 'line'],
                  [30, 25, 10, 4, 'accent']
                ]
              ],
              [
                'center',
                'Centré',
                [
                  [4, 3, 52, 34],
                  [24, 6, 12, 12, 'photo'],
                  [18, 21, 24, 4, 'ink'],
                  [21, 27, 18, 2, 'line'],
                  [25, 31, 10, 3, 'accent']
                ]
              ],
              [
                'compact',
                'Compact',
                [
                  [4, 6, 52, 14],
                  [8, 9, 8, 8, 'photo'],
                  [20, 9, 18, 3, 'ink'],
                  [20, 14, 14, 2, 'line'],
                  [4, 23, 52, 14],
                  [36, 26, 16, 8, 'accent']
                ]
              ]
            ])
          ],
          ['heroStats', bool('Chiffres clés dans le bloc du haut de page')],
          [
            'menu',
            choices(
              'Menu',
              [
                [
                  'side',
                  'Sur le côté',
                  [
                    [14, 4, 42, 32],
                    [5, 13, 3, 3, 'photo'],
                    [5, 19, 3, 3, 'accent'],
                    [5, 25, 3, 3, 'photo']
                  ]
                ],
                [
                  'top',
                  'Barre en haut',
                  [
                    [4, 11, 52, 26],
                    [14, 4, 8, 3, 'accent'],
                    [26, 4, 8, 3, 'line'],
                    [38, 4, 8, 3, 'line']
                  ]
                ],
                ['none', 'Aucun', [[4, 4, 52, 32]]]
              ],
              { help: 'Le menu sur le côté demande un grand écran ; ailleurs, il devient une barre en haut.' }
            )
          ]
        ])
      ],
      [
        'layout',
        sectionOrder('Ordre et blocs affichés', {
          help: 'Le haut de page reste en premier et le contact en dernier. Un bloc masqué garde son contenu.'
        })
      ],
      [
        'layout',
        group('Formes et espaces', [
          [
            'radius',
            choices(
              'Arrondis',
              [
                [
                  'square',
                  'Droit',
                  [
                    [6, 6, 48, 28],
                    [12, 20, 22, 8, 'accent', 1]
                  ],
                  2
                ],
                [
                  'soft',
                  'Doux',
                  [
                    [6, 6, 48, 28],
                    [12, 20, 22, 8, 'accent', 3]
                  ],
                  5
                ],
                [
                  'round',
                  'Rond',
                  [
                    [6, 6, 48, 28],
                    [12, 20, 22, 8, 'accent', 4]
                  ],
                  10
                ]
              ],
              { fallback: 'soft' }
            )
          ],
          [
            'density',
            choices('Espacement', [
              [
                'airy',
                'Aéré',
                [
                  [4, 3, 52, 14],
                  [4, 23, 52, 14]
                ]
              ],
              [
                'compact',
                'Compact',
                [
                  [4, 3, 52, 10],
                  [4, 15, 52, 10],
                  [4, 27, 52, 10]
                ]
              ]
            ])
          ],
          ['duo', bool('Parcours et Compétences côte à côte sur grand écran, quand ils se suivent')]
        ])
      ],
      [
        'layout',
        group('Animations', [
          [
            'reveal',
            choices(
              'Apparition des blocs au défilement',
              [
                ['up', 'Montée', MOTION_SKETCH],
                ['fade', 'Fondu', MOTION_SKETCH],
                ['side', 'Par les côtés', MOTION_SKETCH],
                ['zoom', 'Zoom', MOTION_SKETCH],
                ['flip', 'Bascule', MOTION_SKETCH],
                ['blur', 'Mise au point', MOTION_SKETCH],
                ['bounce', 'Rebond', MOTION_SKETCH],
                ['none', 'Aucune', MOTION_SKETCH]
              ],
              {
                demo: 'reveal',
                legacy: { false: 'none' },
                help: 'Passe la souris sur un choix pour le voir bouger. L’aperçu rejoue l’animation choisie.'
              }
            )
          ],
          [
            'hover',
            choices(
              'Survol des projets et des chiffres clés',
              [
                ['none', 'Aucun', MOTION_SKETCH],
                ['lift', 'Soulevé', MOTION_SKETCH],
                ['grow', 'Agrandi', MOTION_SKETCH],
                ['glow', 'Halo', MOTION_SKETCH]
              ],
              { demo: 'hover' }
            )
          ]
        ])
      ]
    ]
  },
  {
    id: 'apparence',
    title: 'Apparence',
    group: 'design',
    fields: [
      [
        'site',
        group(
          'Langue et couleur',
          [
            [
              'lang',
              select(
                'Langue de la page',
                [
                  ['fr', 'Français'],
                  ['en', 'English']
                ],
                { help: 'Langue des textes fixes de la page (boutons, menu de partage…) et des moteurs de recherche.' }
              )
            ],
            [
              'accent',
              // Les vignettes des thèmes prennent tout de suite la nouvelle couleur.
              color('Couleur d’accent principale', {
                onChange: (value) => {
                  for (const preview of document.querySelectorAll('.theme-preview')) {
                    preview.style.setProperty('--tp-accent', value);
                  }
                }
              })
            ]
          ],
          { grid: true }
        )
      ],
      [
        'site',
        group('', [
          [
            'theme',
            themes('Thème de la page', {
              help: 'Change la mise en page et le style de la page publique. Le mode clair / sombre et la couleur d’accent sont conservés.'
            })
          ]
        ])
      ],
      [
        'site',
        group(
          'Polices',
          [
            ['fontDisplay', font('Police des titres', { sample: 'Prénom Nom', weight: 800 })],
            [
              'fontBody',
              font('Police du texte', { sample: 'Portez ce vieux whisky au juge blond qui fume', weight: 400 })
            ]
          ],
          {
            help: 'Les polices « déjà installées » changent un peu d’un appareil à l’autre. Pour un rendu identique partout, envoie ta propre police.'
          }
        )
      ]
    ]
  }
];

// Couleurs d'un nouveau projet, tant qu'aucune n'a été choisie.
const DEFAULT_THEME = {
  bg: '#FFFFFF',
  ink: '#15131F',
  text: '#4A4659',
  slogan: '#15131F',
  accent: '#4F3BF5',
  onAccent: '#FFFFFF',
  surface: '#F1F0F5'
};

function newProject() {
  return {
    name: t('Nouveau projet'),
    logo: '',
    platforms: [],
    tagline: '',
    description: '',
    bullets: [],
    stack: [],
    codeUrl: '',
    siteUrl: '',
    imageSide: 'right',
    media: { type: 'phones', framed: true, browserUrl: '', images: [] },
    theme: { ...DEFAULT_THEME }
  };
}

// Liste comptée dans le menu, pour les sections qui en ont une.
const SECTION_COUNTS = { projets: 'projects', mini: 'miniProjects', parcours: 'timeline', competences: 'skills' };

// ---------- Annuler / Rétablir ----------
let savedContent = ''; // dernier contenu enregistré, pour savoir si l'on y est revenu
const history = createHistory({
  read: () => content,
  restore: (before) => {
    const focused = document.activeElement?.id;
    content = before;
    edits += 1;
    $toast.hidden = true; // son « Annuler » viserait un contenu qui n'est plus affiché
    render();
    if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
    preview.changed();
    if (JSON.stringify(content) === savedContent) {
      markClean();
      setStatus('Tout est enregistré', 'ok');
    } else {
      dirty = true;
      $save.disabled = false;
      document.title = `• ${pageTitle()}`;
      setStatus('Modifications non enregistrées', 'warn');
    }
  },
  changed: () => {
    for (const node of document.querySelectorAll('[data-undo]')) node.disabled = !history.canUndo();
    for (const node of document.querySelectorAll('[data-redo]')) node.disabled = !history.canRedo();
  }
});
for (const node of document.querySelectorAll('[data-undo]')) node.addEventListener('click', () => history.undo());
for (const node of document.querySelectorAll('[data-redo]')) node.addEventListener('click', () => history.redo());
document.addEventListener('keydown', (e) => {
  if (!content || !(e.ctrlKey || e.metaKey) || e.altKey || document.querySelector('dialog[open]')) return;
  const key = e.key.toLowerCase();
  if (key !== 'z' && key !== 'y') return;
  e.preventDefault();
  if (key === 'y' || e.shiftKey) history.redo();
  else history.undo();
});

// ---------- Aperçu en direct ----------
// Bloc de la page publique qui correspond à chaque section de l'éditeur.
const PREVIEW_TARGETS = {
  haut: '#accueil',
  projets: '.project',
  mini: '.mini',
  parcours: '#parcours .timeline > li',
  competences: '#competences',
  contact: '#contact'
};
let editing = -1; // position, dans sa liste, de l'élément en cours de modification
const preview = setupPreview({
  button: document.getElementById('preview-toggle'),
  panel: document.getElementById('preview'),
  target: () => ({ selector: PREVIEW_TARGETS[current], index: Math.max(0, editing) }),
  load: async () => {
    const res = await fetch(`${BASE}/api/preview`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'X-Requested-With': 'folichon-admin', 'Content-Type': 'application/json' },
      body: JSON.stringify(content)
    });
    if (!res.ok) throw new Error(t('Aperçu impossible (erreur {status})', { status: res.status }));
    return res.text();
  }
});
for (const type of ['focusin', 'click']) {
  $editor.addEventListener(type, (e) => {
    const item = e.target.closest('[data-index]');
    if (!item) return;
    editing = Number(item.dataset.index);
    preview.follow();
  });
}

// ---------- État ----------
let content = null;
let dirty = false;
let current = ''; // section affichée
const pageTitle = () => t('Folichon · administration');
let lastStatus = ['Chargement…', '', {}];
let edits = 0; // compteur de modifications, pour repérer celles faites pendant un enregistrement
let revision = ''; // empreinte du contenu chargé, renvoyée au serveur pour éviter d'écraser une version plus récente
const openItems = new Set();

function setStatus(msg, kind = '', vars = {}) {
  lastStatus = [msg, kind, vars];
  $status.textContent = t(msg, vars);
  $status.dataset.kind = kind;
}

function markDirty() {
  dirty = true;
  edits += 1;
  $save.disabled = false;
  document.title = `• ${pageTitle()}`;
  setStatus('Modifications non enregistrées', 'warn');
  scheduleChecks();
  preview.changed();
  history.edited();
}

function markClean() {
  dirty = false;
  $save.disabled = true;
  document.title = pageTitle();
}

// Petit message en bas de l'écran, avec une action facultative (« Annuler »).
const $toast = document.getElementById('toast');
let toastTimer;
function toast(message, action) {
  clearTimeout(toastTimer);
  $toast.replaceChildren(el('span', {}, message));
  if (action) {
    const run = () => {
      action.run();
      $toast.hidden = true;
    };
    $toast.append(el('button', { type: 'button', onclick: run }, action.label));
  }
  $toast.hidden = false;
  toastTimer = setTimeout(() => {
    $toast.hidden = true;
  }, 6000);
}

async function api(path, options = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    credentials: 'same-origin',
    ...options,
    headers: { 'X-Requested-With': 'folichon-admin', ...(options.headers || {}) }
  });
  const data = await res.json().catch(() => ({}));
  if (res.headers.has('X-Content-Revision')) revision = res.headers.get('X-Content-Revision');
  if (res.status === 401) {
    setStatus('Session expirée : recharge la page pour te reconnecter.', 'error');
    throw new Error(data.error || t('Non connecté'));
  }
  if (!res.ok) throw new Error(data.error || t('Erreur {status}', { status: res.status }));
  return data;
}

// ---------- Rendu ----------
let uid = 0;
const id = () => `f${++uid}`;

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null) node.append(c);
  return node;
}

function field(label, input, help) {
  const fid = input.id || (input.id = id());
  return el(
    'div',
    { class: 'field' },
    label ? el('label', { for: fid }, t(label)) : null,
    input,
    help ? el('small', { class: 'help' }, t(help)) : null
  );
}

function sectionIdFromHash() {
  const id = location.hash.replace(/^#s-/, '');
  return SECTIONS.some((s) => s.id === id) ? id : '';
}

// Menu des sections, en deux groupes : le contenu de la page, puis sa mise en forme.
const NAV_GROUPS = { content: 'Contenu', design: 'Mise en forme' };

function renderNav() {
  const items = [];
  let group = null;
  for (const s of SECTIONS) {
    const sectionGroup = s.group || 'content';
    if (sectionGroup !== group) {
      if (group) items.push(el('span', { class: 'nav-sep', 'aria-hidden': 'true' }));
      items.push(el('span', { class: 'nav-group' }, t(NAV_GROUPS[sectionGroup])));
      group = sectionGroup;
    }
    const list = SECTION_COUNTS[s.id] && content ? content[SECTION_COUNTS[s.id]] : null;
    items.push(
      el(
        'a',
        {
          href: `#s-${s.id}`,
          'aria-current': s.id === current ? 'page' : null,
          onclick: (e) => {
            e.preventDefault();
            showSection(s.id);
          }
        },
        el('span', {}, t(s.title)),
        hiddenBlocks().includes(blockOf(s.id)) ? el('span', { class: 'nav-off' }, t('masqué')) : null,
        Array.isArray(list) ? el('span', { class: 'nav-count' }, String(list.length)) : null
      )
    );
  }
  $sidenav.replaceChildren(...items);
}

// Une seule section visible à la fois ; la dernière consultée est retenue.
function showSection(id) {
  current = id;
  try {
    localStorage.setItem('folichon-admin-section', id);
  } catch {
    /* stockage indisponible : on reste sur la section pendant cette visite */
  }
  window.history.replaceState(null, '', `#s-${id}`);
  for (const panel of $editor.children) panel.hidden = panel.dataset.section !== id;
  renderNav();
  editing = -1;
  preview.follow();
  window.scrollTo({ top: 0 });
}

function render() {
  uid = 0;
  checks.clear();
  const scroll = window.scrollY;
  $editor.replaceChildren(
    ...SECTIONS.map((s, i) => {
      const prev = SECTIONS[i - 1];
      const next = SECTIONS[i + 1];
      const step = (target, text) =>
        target
          ? el('button', { type: 'button', class: 'btn btn-quiet', onclick: () => showSection(target.id) }, text)
          : el('span');
      return el(
        'section',
        { class: 'panel', id: `s-${s.id}`, 'data-section': s.id, hidden: s.id !== current },
        el(
          'div',
          { class: 'panel-head' },
          el('h2', {}, t(s.title)),
          blockOf(s.id) ? blockSwitch(blockOf(s.id), BLOCKS[blockOf(s.id)][2]) : null
        ),
        ...s.fields.map(([key, sch]) => renderNode(sch, content, key, key)),
        el('div', { class: 'panel-foot' }, step(prev, `← ${t(prev?.title)}`), step(next, `${t(next?.title)} →`))
      );
    })
  );
  renderNav();
  window.scrollTo(0, scroll);
  runChecks();
}

function renderNode(sch, parent, key, path) {
  const value = parent[key];
  switch (sch.kind) {
    case 'group': {
      if (!value || typeof value !== 'object') parent[key] = {};
      const obj = parent[key];
      const inner = sch.fields.map(([k, s]) => renderNode(s, obj, k, `${path}.${k}`));
      const box = el('div', { class: sch.grid ? 'grid' : 'stack' }, inner);
      if (sch.tabs) box.append(...renderTabs(sch.tabs, obj, path));
      if (sch.help) box.prepend(el('small', { class: 'help' }, t(sch.help)));
      if (sch.contrast) box.append(renderContrast(sch, obj));
      return sch.label ? el('fieldset', {}, el('legend', {}, t(sch.label)), box) : box;
    }
    case 'list':
      return renderList(sch, parent, key, path);
    case 'text': {
      const input = el('input', {
        type: 'text',
        value: value ?? '',
        oninput: (e) => {
          parent[key] = e.target.value;
          markDirty();
        }
      });
      return field(sch.label, input, sch.help);
    }
    case 'area': {
      const input = el('textarea', {
        rows: 3,
        oninput: (e) => {
          parent[key] = e.target.value;
          markDirty();
        }
      });
      input.value = value ?? '';
      return field(sch.label, input, sch.help);
    }
    case 'lines': {
      const input = el('textarea', {
        rows: 4,
        oninput: (e) => {
          parent[key] = e.target.value
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean);
          markDirty();
        }
      });
      input.value = Array.isArray(value) ? value.join('\n') : '';
      return field(sch.label, input, sch.help);
    }
    case 'bool': {
      const input = el('input', {
        type: 'checkbox',
        checked: Boolean(value ?? sch.default),
        onchange: (e) => {
          parent[key] = e.target.checked;
          markDirty();
        }
      });
      const fid = (input.id = id());
      input.setAttribute('role', 'switch');
      return el('div', { class: 'field check' }, input, el('label', { for: fid }, t(sch.label)));
    }
    case 'select': {
      const opts = sch.options.map((o) => (Array.isArray(o) ? o : [o, o]));
      const input = el(
        'select',
        {
          onchange: (e) => {
            parent[key] = e.target.value;
            markDirty();
          }
        },
        opts.map(([v, l]) => el('option', { value: v, selected: v === value }, t(l)))
      );
      return field(sch.label, input, sch.help);
    }
    case 'color':
      return renderColor(sch, parent, key);
    case 'image':
      return renderImage(sch, parent, key);
    case 'themes':
      return renderThemes(sch, parent, key);
    case 'font':
      return renderFont(sch, parent, key);
    case 'platforms':
      return renderPlatforms(sch, parent, key);
    case 'choices':
      return renderChoices(sch, parent, key);
    case 'blockShown':
      return blockSwitch(sch.block, sch.label);
    case 'sectionOrder':
      if (!value || typeof value !== 'object') parent[key] = {};
      return renderSectionOrder(sch, parent[key]);
    case 'repoImport':
      return renderRepoImport(sch, parent, key);
    case 'techs':
      return renderTechs(sch, parent, key);
    case 'repoImages':
      return renderRepoImages(sch, parent, key, path);
    case 'palettes':
      return renderPalettes(sch, parent);
    default:
      return el('p', {}, t('Champ inconnu : {kind}', { kind: sch.kind }));
  }
}

function renderColor(sch, parent, key) {
  const value = parent[key] ?? '';
  const valid = /^#[0-9a-f]{6}$/i.test(value);
  const picker = el('input', {
    type: 'color',
    value: valid ? value : '#ffffff',
    'aria-label': t('{label} (sélecteur)', { label: t(sch.label) })
  });
  const input = el('input', { type: 'text', value, placeholder: '#RRGGBB', class: 'color-text', spellcheck: 'false' });
  picker.addEventListener('input', () => {
    input.value = picker.value.toUpperCase();
    parent[key] = input.value;
    sch.onChange?.(input.value);
    markDirty();
  });
  input.addEventListener('input', () => {
    parent[key] = input.value.trim();
    if (/^#[0-9a-f]{6}$/i.test(input.value.trim())) {
      picker.value = input.value.trim();
      sch.onChange?.(input.value.trim());
    }
    markDirty();
  });
  const fid = (input.id = id());
  return el(
    'div',
    { class: 'field' },
    el('label', { for: fid }, t(sch.label)),
    el('div', { class: 'color-row' }, picker, input),
    sch.help ? el('small', { class: 'help' }, t(sch.help)) : null
  );
}

// Onglets d'un formulaire long. L'onglet ouvert est retenu pour chaque élément.
const openTabs = new Map();
function renderTabs(tabs, obj, path) {
  const active = openTabs.get(path) || 0;
  const panels = tabs.map(([, fields], i) =>
    el(
      'div',
      { class: 'stack', role: 'tabpanel', id: id(), hidden: i !== active },
      fields.map(([k, s]) => renderNode(s, obj, k, `${path}.${k}`))
    )
  );
  const buttons = tabs.map(([label], i) =>
    el(
      'button',
      {
        type: 'button',
        role: 'tab',
        id: id(),
        class: 'tab',
        'aria-selected': String(i === active),
        'aria-controls': panels[i].id,
        tabindex: i === active ? 0 : -1,
        onclick: () => show(i),
        onkeydown: (e) => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (!step) return;
          e.preventDefault();
          const next = (i + step + tabs.length) % tabs.length;
          show(next);
          buttons[next].focus();
        }
      },
      t(label)
    )
  );
  panels.forEach((panel, i) => panel.setAttribute('aria-labelledby', buttons[i].id));
  function show(index) {
    openTabs.set(path, index);
    buttons.forEach((button, i) => {
      button.setAttribute('aria-selected', String(i === index));
      button.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }
  return [el('div', { class: 'tabs', role: 'tablist' }, buttons), ...panels];
}
// Pastille sur les onglets qui contiennent une alerte, visible même quand ils sont fermés.
function markTabs() {
  for (const tab of $editor.querySelectorAll('.tab')) {
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    tab.classList.toggle('has-warning', Boolean(panel?.querySelector('.warning:not([hidden])')));
  }
}

// Choix illustré : un petit schéma par option. Chaque forme : [x, y, largeur, hauteur, rôle, arrondi].
function sketch(shapes, radius = 2.5) {
  const rects = shapes.map(
    ([x, y, w, h, role = 'block', r]) =>
      `<rect class="sk-${role}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${role === 'photo' ? w / 2 : (r ?? (role === 'block' ? radius : 1.2))}"/>`
  );
  const node = el('span', { class: 'sketch', 'aria-hidden': 'true' });
  node.innerHTML = `<svg viewBox="0 0 60 40">${rects.join('')}</svg>`;
  return node;
}
function renderChoices(sch, parent, key) {
  const values = sch.options.map(([value]) => value);
  const saved = sch.legacy?.[parent[key]] ?? parent[key];
  const now = values.includes(saved) ? saved : sch.fallback || values[0];
  const name = id();
  return el(
    'fieldset',
    { class: 'choice-field' },
    el('legend', {}, t(sch.label)),
    sch.help ? el('small', { class: 'help' }, t(sch.help)) : null,
    el(
      'div',
      { class: 'choice-grid' },
      sch.options.map(([value, label, shapes, radius]) =>
        el(
          'label',
          { class: 'theme-option', 'data-demo': sch.demo ? `${sch.demo}-${value}` : null },
          el('input', {
            type: 'radio',
            name,
            value,
            checked: value === now,
            onchange: () => {
              parent[key] = value;
              markDirty();
            }
          }),
          sketch(shapes, radius),
          el('span', { class: 'theme-name' }, t(label))
        )
      )
    )
  );
}

// Blocs que l'on peut masquer : leur nom, et la rubrique de l'éditeur qui porte l'interrupteur.
// Le même interrupteur peut figurer à deux endroits : ils restent d'accord entre eux.
const BLOCKS = {
  projets: ['Projets', 'projets', 'Afficher les projets et les mini projets'],
  minis: ['Mini projets', 'mini', 'Afficher les mini projets'],
  parcours: ['Parcours', 'parcours', 'Afficher le parcours'],
  competences: ['Compétences', 'competences', 'Afficher les compétences'],
  chiffres: ['Chiffres clés'],
  contact: ['Contact', 'contact', 'Afficher le bloc Contact']
};
const hiddenBlocks = () => (Array.isArray(content?.layout?.hidden) ? content.layout.hidden : []);
const blockOf = (section) => Object.keys(BLOCKS).find((block) => BLOCKS[block][1] === section);
function blockSwitch(block, label) {
  const input = el('input', {
    type: 'checkbox',
    role: 'switch',
    id: id(),
    'data-block': block,
    checked: !hiddenBlocks().includes(block),
    onchange: () => {
      if (!content.layout || typeof content.layout !== 'object') content.layout = {};
      const others = hiddenBlocks().filter((b) => b !== block);
      content.layout.hidden = input.checked ? others : [...others, block];
      for (const twin of $editor.querySelectorAll(`[data-block="${block}"]`)) twin.checked = input.checked;
      renderNav();
      markDirty();
    }
  });
  return el('div', { class: 'field check' }, input, el('label', { for: input.id }, t(label)));
}

// Ordre des sections de la page, et celles à masquer (même liste que SECTIONS dans src/layout.js).
const PAGE_SECTIONS = { projets: 'Projets', parcours: 'Parcours', competences: 'Compétences' };
function renderSectionOrder(sch, layout) {
  const ids = Object.keys(PAGE_SECTIONS);
  const saved = Array.isArray(layout.order) ? layout.order : [];
  const order = [...new Set([...saved, ...ids])].filter((section) => ids.includes(section));
  const move = (from, to) => {
    order.splice(to, 0, ...order.splice(from, 1));
    layout.order = order;
    markDirty();
    render();
  };
  const rows = order.map((section, i) => {
    const handle = dragHandle();
    const row = el(
      'div',
      { class: 'list-item flat section-row' },
      handle,
      blockSwitch(section, PAGE_SECTIONS[section]),
      el(
        'span',
        { class: 'item-tools' },
        iconButton('Monter', '↑', () => move(i, i - 1), i === 0),
        iconButton('Descendre', '↓', () => move(i, i + 1), i === order.length - 1)
      )
    );
    sortable(handle, row, () => rows, move);
    return row;
  });
  return el(
    'fieldset',
    { class: 'list' },
    el('legend', {}, t(sch.label)),
    sch.help ? el('small', { class: 'help' }, t(sch.help)) : null,
    rows,
    ['chiffres', 'minis', 'contact'].map((block) =>
      el('div', { class: 'list-item flat section-row is-fixed' }, blockSwitch(block, BLOCKS[block][0]))
    )
  );
}

const dragHandle = () =>
  el('span', { class: 'drag-handle', title: t('Glisser pour déplacer'), 'aria-hidden': 'true' }, '⠿');
function iconButton(label, sign, onclick, disabled = false, kind = '') {
  return el(
    'button',
    {
      type: 'button',
      class: `icon-btn ${kind}`,
      title: t(label),
      'aria-label': t(label),
      disabled,
      onclick: (e) => {
        e.preventDefault();
        onclick();
      }
    },
    sign
  );
}

// Choix du thème : une vignette par thème, sous forme de boutons radio.
function renderThemes(sch, parent, key) {
  const current = SITE_THEMES.some((th) => th.id === parent[key]) ? parent[key] : SITE_THEMES[0].id;
  const accent = /^#[0-9a-f]{6}$/i.test(parent.accent ?? '') ? parent.accent : '#4F3BF5';
  const name = id();
  const cards = SITE_THEMES.map((th) => {
    const input = el('input', {
      type: 'radio',
      name,
      value: th.id,
      checked: th.id === current,
      onchange: () => {
        parent[key] = th.id;
        markDirty();
      }
    });
    const preview = el(
      'span',
      { class: `theme-preview tp-${th.id}`, 'aria-hidden': 'true', style: `--tp-accent: ${accent}` },
      el(
        'span',
        { class: 'tp-card' },
        el('span', { class: 'tp-bar' }),
        el('span', { class: 'tp-title' }, 'Aa'),
        el('span', { class: 'tp-lines' }, el('span', {}), el('span', {})),
        el('span', { class: 'tp-btn' })
      ),
      el('span', { class: 'tp-row' }, el('span', {}), el('span', {}))
    );
    return el(
      'label',
      { class: 'theme-option' },
      input,
      preview,
      el('span', { class: 'theme-name' }, t(th.name)),
      el('small', { class: 'theme-desc' }, t(th.description))
    );
  });
  return el(
    'fieldset',
    { class: 'theme-field' },
    el('legend', {}, t(sch.label)),
    sch.help ? el('small', { class: 'help' }, t(sch.help)) : null,
    el('div', { class: 'theme-grid' }, cards)
  );
}

// Police : liste des polices proposées, aperçu, et envoi d'un fichier pour « Ma police ».
// La police envoyée est chargée dans la page de l'admin pour que l'aperçu soit exact.
const loadedFonts = new Map();
function previewFamily(url) {
  if (!/^\/uploads\/[A-Za-z0-9_-]+\.(woff2|woff|ttf|otf)$/.test(url)) return '';
  if (!loadedFonts.has(url)) {
    const family = `folichon-preview-${loadedFonts.size + 1}`;
    loadedFonts.set(url, family);
    const face = new FontFace(family, `url(${url})`);
    face.load().then(
      (f) => document.fonts.add(f),
      () => {}
    );
  }
  return `'${loadedFonts.get(url)}'`;
}

function renderFont(sch, parent, key) {
  const fileKey = `${key}File`;
  const value = parent[key] === 'custom' || FONT_PRESETS.some((f) => f.id === parent[key]) ? parent[key] : '';
  const bundled = FONT_PRESETS.slice(0, 3);
  const system = FONT_PRESETS.slice(3);
  const option = (v, label) => el('option', { value: v, selected: v === value }, t(label));
  const select = el(
    'select',
    {},
    option('', 'Celle du thème'),
    el(
      'optgroup',
      { label: t('Fournies avec Folichon') },
      bundled.map((f) => option(f.id, f.name))
    ),
    el(
      'optgroup',
      { label: t('Déjà installées sur l’appareil du visiteur') },
      system.map((f) => option(f.id, f.name))
    ),
    option('custom', 'Ma police (fichier envoyé)')
  );
  const sample = el('p', { class: 'font-sample', style: `font-weight: ${sch.weight}` }, t(sch.sample));
  const upload = renderImage(
    {
      kind: 'image',
      label: 'Fichier de la police',
      file: true,
      uploadKind: 'font',
      accept: '.woff2,.woff,.ttf,.otf',
      help: 'WOFF2 de préférence (le plus léger). Vérifie que la licence de la police autorise son usage sur un site.',
      onChange: () => update()
    },
    parent,
    fileKey
  );
  function update() {
    const choice = select.value;
    upload.hidden = choice !== 'custom';
    let family = 'inherit';
    if (choice === 'custom') family = previewFamily(parent[fileKey] || '') || 'inherit';
    else if (choice) family = FONT_PRESETS.find((f) => f.id === choice).stack;
    sample.style.fontFamily = family;
    sample.hidden = !choice || (choice === 'custom' && family === 'inherit');
  }
  // Une police envoyée puis abandonnée n'est plus référencée : le serveur pourra supprimer le
  // fichier. On le garde en mémoire le temps de la visite, au cas où l'on revient à « Ma police ».
  let setAside = '';
  select.addEventListener('change', () => {
    if (select.value === 'custom' && !parent[fileKey] && setAside) parent[fileKey] = setAside;
    if (select.value !== 'custom' && parent[fileKey]) {
      setAside = parent[fileKey];
      delete parent[fileKey];
    }
    if (select.value) parent[key] = select.value;
    else delete parent[key];
    update();
    markDirty();
  });
  update();
  const fid = (select.id = id());
  return el('div', { class: 'field font-field' }, el('label', { for: fid }, t(sch.label)), select, sample, upload);
}

// Plateformes d'un projet : une case à cocher par plateforme, avec son logo.
// L'ordre des cases cochées est celui de la liste ; les valeurs inconnues sont gardées.
function renderPlatforms(sch, parent, key) {
  if (!Array.isArray(parent[key])) parent[key] = [];
  const boxes = PLATFORMS.map((p) => {
    const input = el('input', {
      type: 'checkbox',
      value: p.id,
      checked: parent[key].includes(p.id),
      onchange: () => {
        const chosen = new Set(parent[key]);
        if (input.checked) chosen.add(p.id);
        else chosen.delete(p.id);
        const known = PLATFORMS.map((q) => q.id).filter((id) => chosen.has(id));
        parent[key] = [...known, ...[...chosen].filter((id) => !known.includes(id))];
        markDirty();
      }
    });
    return el(
      'label',
      { class: 'platform-option' },
      input,
      el('img', { src: `/assets/img/platforms/${p.id}.svg`, alt: '', width: 20, height: 20 }),
      el('span', {}, p.name)
    );
  });
  return el(
    'fieldset',
    { class: 'platform-field' },
    el('legend', {}, t(sch.label)),
    sch.help ? el('small', { class: 'help' }, t(sch.help)) : null,
    el('div', { class: 'platform-grid' }, boxes)
  );
}

// Projet pré-rempli d'après les informations publiques d'un dépôt.
function projectFromRepo(repo, link) {
  const project = newProject();
  const mobile = repo.platforms.some((p) => ['android', 'ios'].includes(p));
  let host = '';
  try {
    host = repo.homepage ? new URL(repo.homepage).host : '';
  } catch {
    /* adresse du site illisible */
  }
  const bullets = [];
  if (repo.stars > 0) {
    bullets.push(
      t(repo.stars === 1 ? '{n} étoile sur {site}' : '{n} étoiles sur {site}', {
        n: repo.stars.toLocaleString(),
        site: repo.provider
      })
    );
  }
  if (repo.license) bullets.push(t('Licence {license}', { license: repo.license }));
  return {
    ...project,
    name: repo.name || project.name,
    platforms: repo.platforms,
    tagline: repo.description,
    description: repo.readme || '',
    bullets,
    stack: repo.stack,
    codeUrl: repo.url || link,
    siteUrl: repo.homepage,
    media: {
      ...project.media,
      type: mobile ? 'phones' : host ? 'browser' : 'wide',
      framed: mobile,
      browserUrl: host
    }
  };
}

// Images trouvées dans chaque dépôt (lien du code → adresses), et celles déjà choisies
// (adresse d'origine → fichier /uploads), gardées pendant la visite.
const repoImageCache = new Map();
const pickedImages = new Map();

async function loadRepo(link) {
  const repo = await api('/repo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: link })
  });
  const found = { images: repo.images || [], logos: repo.logos || [] };
  repoImageCache.set(link, found);
  if (repo.url) repoImageCache.set(repo.url, found);
  return repo;
}

// Copie une image du dépôt dans /uploads (une seule fois par adresse pendant la visite).
async function uploadRepoImage(src) {
  if (pickedImages.has(src)) return pickedImages.get(src);
  const { url } = await api('/repo-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: src })
  });
  const light = await lightenUpload(url);
  pickedImages.set(src, light);
  return light;
}

async function sendFile(file, kind) {
  const fd = new FormData();
  fd.append('file', file);
  return (await api(`/upload?kind=${kind}`, { method: 'POST', body: fd })).url;
}

// Version allégée d'une image déjà dans /uploads : sa nouvelle adresse, ou la même s'il n'y a
// rien à gagner. L'ancien fichier est supprimé par le serveur quand plus rien ne l'utilise.
async function lightenUpload(url, format, onGain) {
  if (!/^\/uploads\/[^?#]+\.(png|jpe?g|webp)$/i.test(url)) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return url;
    const file = await res.blob();
    const light = await lighten(file, format);
    if (light === file) return url;
    const lighter = await sendFile(light, 'image');
    onGain?.(file.size - light.size);
    return lighter;
  } catch {
    return url; // l'image d'origine reste en place
  }
}

// Champ « lien du dépôt » au-dessus de la liste des projets : ajoute un projet pré-rempli.
function renderRepoImport(sch, parent, key) {
  const input = el('input', {
    type: 'text',
    inputmode: 'url',
    placeholder: 'https://github.com/moi/mon-projet',
    spellcheck: 'false',
    autocomplete: 'off',
    'aria-label': t('Lien du dépôt')
  });
  const button = el('button', { type: 'submit', class: 'btn btn-primary' }, t('Importer'));
  const form = el(
    'form',
    {
      class: 'repo-import-row',
      onsubmit: async (e) => {
        e.preventDefault();
        const link = input.value.trim();
        if (!link) return input.focus();
        button.disabled = true;
        setStatus('Lecture du dépôt…');
        try {
          const repo = await loadRepo(link);
          const project = projectFromRepo(repo, link);
          if (repo.logo) {
            setStatus('Téléchargement du logo…');
            // Sans logo, le projet est ajouté quand même : on pourra en choisir un ensuite.
            project.logo = await uploadRepoImage(repo.logo).catch(() => '');
          }
          if (!Array.isArray(parent[key])) parent[key] = [];
          parent[key].push(project);
          const index = parent[key].length - 1;
          openItems.add(`${key}[${index}]`);
          markDirty();
          render();
          setStatus(
            repo.images?.length
              ? 'Projet « {name} » ajouté — choisis ses images dans « Visuels », puis enregistre'
              : 'Projet « {name} » ajouté d’après le dépôt — complète-le puis enregistre',
            'warn',
            { name: parent[key][index].name }
          );
          document.querySelectorAll('#s-projets > fieldset.list > details.list-item')[index]?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        } catch (err) {
          button.disabled = false;
          setStatus('Import du dépôt impossible : {message}', 'error', { message: t(err.message) });
        }
      }
    },
    input,
    button
  );
  return el(
    'fieldset',
    { class: 'repo-import' },
    el('legend', {}, t(sch.label)),
    sch.help ? el('small', { class: 'help' }, t(sch.help)) : null,
    form
  );
}

// Même correspondance nom → logo que techFor() côté serveur (src/helpers.js).
const techKey = (value) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/\+/g, 'plus')
    .replace(/#/g, 'sharp')
    .replace(/[^a-z0-9]/g, '');
const techLogo = (name) => {
  const id = TECH_INDEX[techKey(name)];
  return id ? `/assets/img/tech/${id}.svg` : '';
};

// Technologies : pastilles (avec logo si connu), × pour retirer, ← → pour déplacer,
// et un champ avec suggestions pour en ajouter.
let techListId = 0;
function renderTechs(sch, parent, key) {
  if (!Array.isArray(parent[key])) {
    parent[key] = String(parent[key] ?? '')
      .split(/[,\n·]/)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  const arr = parent[key];
  const pills = el('div', { class: 'tech-pills' });
  const datalist = el(
    'datalist',
    { id: `techs-${++techListId}` },
    TECHS.map((tech) => el('option', { value: tech.name }))
  );
  const input = el('input', {
    type: 'text',
    list: datalist.id,
    placeholder: t('Ajouter une technologie…'),
    autocomplete: 'off'
  });
  const add = () => {
    const values = input.value
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    input.value = '';
    let changed = false;
    for (const v of values) {
      if (arr.some((x) => techKey(x) === techKey(v))) continue;
      arr.push(v);
      changed = true;
    }
    if (changed) {
      markDirty();
      draw();
    }
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add();
    } else if (e.key === 'Backspace' && !input.value && arr.length) {
      arr.pop();
      markDirty();
      draw();
    }
  });
  // Choix dans la liste de suggestions : ajouté tout de suite.
  input.addEventListener('input', (e) => {
    if (e.inputType === 'insertReplacementText') add();
  });
  input.addEventListener('blur', add);
  function draw() {
    pills.replaceChildren(
      ...arr.map((name, i) => {
        const logo = techLogo(name);
        const move = (d) => {
          const j = i + d;
          if (j < 0 || j >= arr.length) return;
          [arr[i], arr[j]] = [arr[j], arr[i]];
          markDirty();
          draw();
        };
        const btn = (label, text, onclick, disabled) =>
          el(
            'button',
            { type: 'button', class: 'tech-btn', title: t(label), 'aria-label': t(label), disabled, onclick },
            text
          );
        return el(
          'span',
          { class: 'tech-pill' },
          logo ? el('img', { src: logo, alt: '', width: 18, height: 18 }) : null,
          el('span', {}, name),
          btn('Vers la gauche', '‹', () => move(-1), i === 0),
          btn('Vers la droite', '›', () => move(1), i === arr.length - 1),
          btn(
            'Retirer',
            '×',
            () => {
              arr.splice(i, 1);
              markDirty();
              draw();
            },
            false
          )
        );
      })
    );
  }
  draw();
  const fid = (input.id = id());
  return el(
    'div',
    { class: 'field tech-field' },
    el('label', { for: fid }, t(sch.label)),
    pills,
    input,
    datalist,
    sch.help ? el('small', { class: 'help' }, t(sch.help)) : null
  );
}

// Images du dépôt du projet (README, aperçu GitHub, avatar) : un clic les télécharge sur
// le serveur et les ajoute aux images du projet ; un second clic les retire.
// Avec « single » (le logo), c'est un champ image ordinaire, avec le bouton « Charger les
// logos du dépôt » à côté de « Envoyer une image » et les logos proposés en dessous.
function renderRepoImages(sch, parent, key, path) {
  const index = Number(/^projects\[(\d+)\]/.exec(path)?.[1]);
  const project = content.projects?.[index];
  const link = String(project?.codeUrl || '').trim();
  const single = Boolean(sch.single);
  const box = el('div', { class: 'repo-images' });
  let field;
  if (single) {
    field = renderImage(sch, parent, key);
    field.querySelector('.image-row').after(box);
  } else {
    field = el(
      'div',
      { class: 'field' },
      el('span', { class: 'field-label' }, t(sch.label)),
      box,
      el(
        'small',
        { class: 'help' },
        t('Écrans de téléphone : 2 images au plus. Navigateur et grande image : la première seulement.')
      )
    );
  }
  if (!link) {
    if (!single) {
      box.append(
        el('small', { class: 'help' }, t('Renseigne le lien « Voir le code » pour proposer les images du dépôt.'))
      );
    }
    return field;
  }
  const load = el(
    'button',
    {
      type: 'button',
      class: 'btn btn-small',
      onclick: async () => {
        const previous = lastStatus;
        load.disabled = true;
        setStatus('Lecture du dépôt…');
        try {
          await loadRepo(link);
          setStatus(...previous);
          draw();
        } catch (err) {
          load.disabled = false;
          setStatus('Import du dépôt impossible : {message}', 'error', { message: t(err.message) });
        }
      }
    },
    t(single ? 'Charger les logos du dépôt' : 'Charger les images du dépôt')
  );
  if (single) field.querySelector('.image-controls .row').prepend(load);
  function draw() {
    const found = repoImageCache.get(link);
    if (!found) return single ? box.replaceChildren() : box.replaceChildren(load);
    if (single) load.remove();
    const images = single ? found.logos : found.images;
    if (!images.length)
      return box.replaceChildren(
        el(
          'small',
          { class: 'help' },
          t(single ? 'Aucun logo trouvé dans ce dépôt.' : 'Aucune image trouvée dans ce dépôt.')
        )
      );
    if (!single && !Array.isArray(parent[key])) parent[key] = [];
    const list = single ? null : parent[key];
    box.replaceChildren(
      el(
        'div',
        { class: `repo-image-grid${single ? ' repo-logo-grid' : ''}` },
        images.map((src) => {
          const uploaded = pickedImages.get(src);
          const chosen = Boolean(uploaded && (single ? parent[key] === uploaded : list.includes(uploaded)));
          const button = el(
            'button',
            {
              type: 'button',
              class: 'repo-image',
              'aria-pressed': String(chosen),
              title: src,
              onclick: async () => {
                if (chosen) {
                  if (single) parent[key] = '';
                  else list.splice(list.indexOf(uploaded), 1);
                  markDirty();
                  return render();
                }
                button.disabled = true;
                setStatus('Téléchargement de l’image…');
                try {
                  const url = await uploadRepoImage(src);
                  if (single) parent[key] = url;
                  else {
                    // Remplace une image vide laissée par « + Ajouter une image », sinon ajoute.
                    const empty = list.indexOf('');
                    if (empty >= 0) list[empty] = url;
                    else list.push(url);
                  }
                  markDirty();
                  render();
                  if (!single) autoColours(project);
                  setStatus(
                    single ? 'Logo choisi — pense à enregistrer' : 'Image ajoutée — pense à enregistrer',
                    'warn'
                  );
                } catch (err) {
                  button.disabled = false;
                  setStatus('Image impossible à ajouter : {message}', 'error', { message: t(err.message) });
                }
              }
            },
            el('img', {
              src,
              alt: '',
              loading: 'lazy',
              referrerpolicy: 'no-referrer',
              // Une adresse qui n'est pas une image (ou plus en ligne) disparaît de la grille.
              onerror: () => button.remove()
            }),
            chosen ? el('span', { class: 'repo-image-check', 'aria-hidden': 'true' }, '✓') : null
          );
          return button;
        })
      )
    );
  }
  draw();
  return field;
}

// Pixels d'une image, réduite : assez pour en tirer les couleurs. null si elle est illisible
// (absente, ou hébergée sur un site qui n'autorise pas la lecture de ses images).
async function analyzeImage(src) {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    await img.decode();
    // Une image SVG sans dimensions peut annoncer 0 × 0.
    const scale = Math.min(1, 160 / Math.max(img.naturalWidth, img.naturalHeight, 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 160) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 160) * scale));
    const canvas = el('canvas', { width, height });
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, width, height);
    return analyzePixels(ctx.getImageData(0, 0, width, height).data, width, height);
  } catch {
    return null;
  }
}

// Analyses gardées pendant la visite (adresse → promesse).
const analyses = new Map();
const analyze = (src) => {
  if (!analyses.has(src)) analyses.set(src, analyzeImage(src));
  return analyses.get(src);
};

// Propositions déjà calculées pour chaque projet. « key » décrit ce dont elles dépendent :
// si une image ou la couleur d'un voisin change, elles ne sont plus affichées.
const paletteCache = new WeakMap();
const isMini = (item) => Boolean(content.miniProjects?.includes(item));
const coloursOf = (item) => (isMini(item) ? item : item.theme) || {};

// Entrées du calcul, relues à chaque fois : les autres champs ont pu changer entre-temps.
function paletteInputs(item) {
  const mini = isMini(item);
  const bgOf = (other) => coloursOf(other).bg || '#FFFFFF';
  // Un projet masqué n'est pas sur la page : le voisin est le premier visible de chaque côté.
  const all = (mini ? content.miniProjects : content.projects).filter((other) => other === item || !other.hidden);
  const index = all.indexOf(item);
  const type = item.media?.type || 'phones';
  const images = (Array.isArray(item.media?.images) ? item.media.images : []).filter(Boolean);
  return {
    mini,
    type,
    images: images.slice(0, type === 'phones' ? 2 : 1),
    logo: item.logo || '',
    neighbours: [all[index - 1], all[index + 1]].filter(Boolean).map(bgOf),
    others: [...(content.projects || []), ...(content.miniProjects || [])].filter((other) => other !== item).map(bgOf)
  };
}

async function computePalettes(item) {
  const from = paletteInputs(item);
  const [logo, ...images] = await Promise.all([from.logo, ...from.images].map((src) => (src ? analyze(src) : null)));
  const readable = images.filter(Boolean);
  const found = {
    key: JSON.stringify(from),
    image: from.images[0] || '',
    unread: images.length - readable.length,
    themes: from.mini ? suggestMiniThemes(from) : suggestThemes({ ...from, images: readable, logo })
  };
  paletteCache.set(item, found);
  return found;
}

function applyColours(item, colours, message) {
  const before = isMini(item) ? { ...item } : item.theme;
  const set = (values) => {
    if (isMini(item)) for (const k of Object.keys(colours)) item[k] = values[k];
    else item.theme = values;
    markDirty();
    render();
  };
  set({ ...before, ...colours });
  toast(t(message), { label: t('Annuler'), run: () => set(before) });
}

// Première image d'un projet dont les couleurs n'ont jamais été réglées : elles sont choisies
// d'après cette image.
async function autoColours(project) {
  const untouched = () => Object.keys(DEFAULT_THEME).every((k) => project?.theme?.[k] === DEFAULT_THEME[k]);
  if (!untouched() || project.media.images.filter(Boolean).length !== 1) return;
  const { themes: found, unread } = await computePalettes(project);
  if (unread || !found.length || !untouched() || !content.projects.includes(project)) return;
  applyColours(project, found[0].theme, 'Couleurs choisies d’après l’image');
}
const projectOfImages = (images) => content.projects?.find((p) => p.media?.images === images);

function renderPalettes(sch, item) {
  const box = el('div', { class: 'palette-grid' });
  const note = el('small', { class: 'help', role: 'status', hidden: true });
  const button = el(
    'button',
    {
      type: 'button',
      class: 'btn btn-small',
      onclick: async () => {
        button.disabled = true;
        await computePalettes(item);
        button.disabled = false;
        draw();
      }
    },
    t('Proposer des couleurs')
  );

  function draw() {
    const found = paletteCache.get(item);
    if (!found || found.key !== JSON.stringify(paletteInputs(item))) return;
    const mini = isMini(item);
    note.hidden = mini || (Boolean(found.image) && !found.unread);
    note.textContent = t(
      found.image
        ? 'Une image n’a pas pu être lue : envoie-la sur le site pour que ses couleurs soient prises en compte.'
        : 'Ce projet n’a pas encore d’image : ajoute-la d’abord pour des couleurs assorties.'
    );
    const now = coloursOf(item);
    box.replaceChildren(
      ...found.themes.map(({ label, theme: c }) =>
        el(
          'button',
          {
            type: 'button',
            class: 'palette',
            'aria-pressed': String(Object.keys(c).every((k) => now[k] === c[k])),
            'aria-label': `${t(label)} ${c.bg}`,
            style: `background: ${c.bg}; color: ${c.ink}`,
            onclick: () => applyColours(item, c, 'Couleurs appliquées')
          },
          found.image
            ? el('img', { src: found.image, alt: '', class: item.media?.type === 'wide' ? 'is-wide' : null })
            : null,
          el('span', { class: 'palette-name' }, t(label)),
          el('span', { class: 'palette-text', style: `color: ${c.text}` }, c.bg),
          el(
            'span',
            { class: 'palette-dots' },
            (mini ? [c.iconColor] : [c.accent, c.slogan, c.surface]).map((v) =>
              el('span', { style: `background: ${v}` })
            )
          )
        )
      )
    );
  }
  draw();

  // Grande image fondue dont les bords ne vont pas avec le fond du bloc.
  const halo = warning();
  if (!isMini(item)) {
    addCheck(async () => {
      const { type, images } = paletteInputs(item);
      // Le CV sobre masque les captures ; Néon ne reprend le fond du bloc que très atténué.
      const shown = type === 'wide' && images[0] && !['cv', 'neon'].includes(content.site?.theme);
      const edge = shown ? (await analyze(images[0]))?.edge : null;
      const bg = coloursOf(item).bg || '#FFFFFF';
      halo.hidden = !(edge && isColor(bg) && leavesHalo(edge, bg));
      halo.textContent = t(
        'Les bords de l’image ({edge}) sont trop différents du fond du bloc : un halo apparaît autour. Choisis une des couleurs proposées, ou une autre présentation des visuels.',
        { edge: edge || '' }
      );
    });
  }
  return el(
    'fieldset',
    { class: 'palette-field' },
    el('legend', {}, t(sch.label)),
    sch.help ? el('small', { class: 'help' }, t(sch.help)) : null,
    halo,
    button,
    note,
    box
  );
}

// ---------- Vérifications en direct ----------
// Chaque champ peut ajouter une vérification : lancée à l'affichage, puis après chaque modification.
const checks = new Set();
let checkTimer;
const addCheck = (run) => checks.add(run);
async function runChecks() {
  await Promise.all([...checks].map((run) => run()));
  markTabs();
}
function scheduleChecks() {
  clearTimeout(checkTimer);
  checkTimer = setTimeout(runChecks, 150);
}
const warning = () => el('small', { class: 'warning', role: 'status', hidden: true });

// Paires de couleurs trop proches pour être lues. sch.contrast : [texte, fond, noms affichés].
// Les thèmes qui imposent leurs propres couleurs ne sont pas concernés.
function renderContrast(sch, obj) {
  const node = warning();
  addCheck(() => {
    const accent = content.site?.accent || '#4F3BF5';
    const value = (key) => obj[key] || sch.colourDefaults?.[key] || accent;
    const applies = ['folichon', 'pop'].includes(content.site?.theme || 'folichon');
    const bad = applies
      ? sch.contrast
          .filter(([fg, bg]) => isColor(value(fg)) && isColor(value(bg)))
          .map(([fg, bg, fgName, bgName]) => [contrast(value(fg), value(bg)), t(fgName), t(bgName)])
          .filter(([ratio]) => ratio < 4.5)
      : [];
    node.hidden = !bad.length;
    node.textContent = `${t('Peu lisible (contraste conseillé : 4,5) :')} ${bad
      .map(([ratio, fg, bg]) => `${fg} / ${bg} (${ratio.toFixed(1)})`)
      .join(', ')}`;
  });
  return node;
}

// Description d'une image de projet, pour les lecteurs d'écran. Rangée par adresse d'image
// (media.alts) : elle suit l'image quand on change l'ordre.
function renderDescription(images, key) {
  const media = projectOfImages(images)?.media;
  if (!media) return null;
  const input = el('input', {
    type: 'text',
    placeholder: t('Ce que montre l’image, par exemple : la liste des tâches du jour'),
    'aria-label': t('Description de l’image (lecteurs d’écran)'),
    oninput: () => {
      if (!media.alts || typeof media.alts !== 'object') media.alts = {};
      if (input.value.trim()) media.alts[images[key]] = input.value;
      else delete media.alts[images[key]];
      markDirty();
    }
  });
  const node = el(
    'div',
    { class: 'field' },
    el('small', { class: 'help' }, t('Description de l’image (lecteurs d’écran)')),
    input
  );
  const refresh = () => {
    input.value = media.alts?.[images[key]] || '';
    node.hidden = !images[key];
  };
  refresh();
  return { node, refresh };
}

// Les descriptions d'images retirées du projet ne sont pas gardées : elles empêcheraient aussi
// le serveur de supprimer ces fichiers.
function dropUnusedDescriptions() {
  for (const { media } of content.projects || []) {
    for (const src of Object.keys(media?.alts || {})) {
      if (!media.images?.includes(src)) delete media.alts[src];
    }
  }
}

function renderImage(sch, parent, key) {
  const value = parent[key] ?? '';
  const isFile = sch.file;
  const preview = isFile ? null : el('img', { class: 'thumb', alt: '', src: value || null, hidden: !value });
  const describe = sch.describe ? renderDescription(parent, key) : null;
  const input = el('input', {
    type: 'text',
    value,
    placeholder: t(isFile ? '/uploads/mon-cv.pdf ou https://…' : '/uploads/… ou https://…')
  });
  input.addEventListener('input', () => {
    parent[key] = input.value.trim();
    describe?.refresh();
    sch.onChange?.(parent[key]);
    if (preview) {
      preview.src = parent[key];
      preview.hidden = !parent[key];
    }
    markDirty();
  });
  const file = el('input', { type: 'file', accept: sch.accept || 'image/*', hidden: true });
  const fid = id();
  file.id = fid;
  file.addEventListener('change', async () => {
    if (!file.files[0]) return;
    setStatus('Envoi du fichier…');
    try {
      // Type attendu par ce champ : police, document (CV) ou image.
      const kind = sch.uploadKind || (sch.file ? 'document' : 'image');
      const chosen = kind === 'image' ? await lighten(file.files[0], sch.format) : file.files[0];
      const url = await sendFile(chosen, kind);
      parent[key] = url;
      input.value = url;
      describe?.refresh();
      sch.onChange?.(url);
      if (preview) {
        preview.src = url;
        preview.hidden = false;
      }
      markDirty();
      setStatus('Fichier envoyé — pense à enregistrer', 'warn');
      if (sch.describe) autoColours(projectOfImages(parent));
    } catch (err) {
      setStatus(err.message, 'error');
    }
    file.value = '';
  });
  const clear = el(
    'button',
    {
      type: 'button',
      class: 'btn btn-small btn-ghost',
      onclick: () => {
        parent[key] = '';
        input.value = '';
        describe?.refresh();
        sch.onChange?.('');
        if (preview) preview.hidden = true;
        markDirty();
      }
    },
    t('Retirer')
  );
  const tid = (input.id = id());
  return el(
    'div',
    { class: 'field image-field' },
    sch.label ? el('label', { for: tid }, t(sch.label)) : null,
    el(
      'div',
      { class: 'image-row' },
      preview,
      el(
        'div',
        { class: 'image-controls' },
        input,
        el(
          'div',
          { class: 'row' },
          el('label', { class: 'btn btn-small', for: fid }, t(isFile ? 'Envoyer un fichier' : 'Envoyer une image')),
          file,
          clear
        ),
        describe?.node
      )
    ),
    sch.help ? el('small', { class: 'help' }, t(sch.help)) : null
  );
}

function renderList(sch, parent, key, path) {
  if (!Array.isArray(parent[key])) parent[key] = [];
  const arr = parent[key];
  const isPrimitive = sch.item.kind !== 'group';

  const items = arr.map((item, i) => {
    const itemPath = `${path}[${i}]`;
    const itemTitle = () => sch.title?.(arr[i], i) || t('Élément {n}', { n: i + 1 });
    const move = (d) => moveItem(arr, path, i, i + d);
    const handle = dragHandle();
    const drag = (node) => {
      sortable(
        handle,
        node,
        () => items,
        (from, to) => moveItem(arr, path, from, to)
      );
      return node;
    };
    const tools = el(
      'span',
      { class: 'item-tools' },
      el(
        'button',
        {
          type: 'button',
          class: 'icon-btn',
          title: t('Monter'),
          'aria-label': t('Monter'),
          disabled: i === 0,
          onclick: (e) => {
            e.preventDefault();
            move(-1);
          }
        },
        '↑'
      ),
      el(
        'button',
        {
          type: 'button',
          class: 'icon-btn',
          title: t('Descendre'),
          'aria-label': t('Descendre'),
          disabled: i === arr.length - 1,
          onclick: (e) => {
            e.preventDefault();
            move(1);
          }
        },
        '↓'
      ),
      el(
        'button',
        {
          type: 'button',
          class: 'icon-btn danger',
          title: t('Supprimer'),
          'aria-label': t('Supprimer'),
          onclick: (e) => {
            e.preventDefault();
            const [removed] = arr.splice(i, 1);
            openItems.clear();
            markDirty();
            render();
            toast(t('« {name} » supprimé', { name: sch.title?.(removed, i) || t('Élément') }), {
              label: t('Annuler'),
              run: () => {
                arr.splice(i, 0, removed);
                markDirty();
                render();
              }
            });
          }
        },
        '✕'
      )
    );

    if (isPrimitive) {
      const node = renderNode(sch.item, arr, i, itemPath);
      return drag(
        el(
          'div',
          { class: 'list-item flat' },
          el(
            'div',
            { class: 'flat-head' },
            handle,
            el('span', { class: 'item-title' }, sch.title ? sch.title(item, i) : `#${i + 1}`),
            tools
          ),
          node
        )
      );
    }

    const details = el('details', { class: 'list-item', 'data-index': i, open: openItems.has(itemPath) });
    details.addEventListener('toggle', () => {
      if (details.open) openItems.add(itemPath);
      else openItems.delete(itemPath);
    });
    const title = el('span', { class: 'item-title' }, itemTitle());
    details.append(
      el('summary', {}, handle, title, tools),
      el('div', { class: 'item-body' }, renderNode(sch.item, arr, i, itemPath))
    );
    // « change » aussi : une case à cocher n'est prise en compte qu'à ce moment-là.
    for (const type of ['input', 'change']) {
      details.addEventListener(type, () => {
        title.textContent = itemTitle();
      });
    }
    return drag(details);
  });

  const add = el(
    'button',
    {
      type: 'button',
      class: 'btn btn-small btn-dashed',
      onclick: () => {
        arr.push(sch.add ? sch.add() : {});
        openItems.add(`${path}[${arr.length - 1}]`);
        markDirty();
        render();
      }
    },
    t('+ Ajouter {what}', { what: t(sch.addLabel || 'un élément') })
  );

  const count = arr.length ? el('span', { class: 'legend-count' }, String(arr.length)) : null;
  return el('fieldset', { class: 'list' }, el('legend', {}, t(sch.label), count), ...items, add);
}

// Déplace un élément d'une liste ; ceux qui étaient dépliés, et leur onglet, le restent.
function moveItem(arr, path, from, to) {
  if (to < 0 || to >= arr.length) return;
  const states = arr.map((_, i) => [openItems.has(`${path}[${i}]`), openTabs.get(`${path}[${i}]`) || 0]);
  for (const items of [arr, states]) items.splice(to, 0, ...items.splice(from, 1));
  states.forEach(([open, tab], i) => {
    if (open) openItems.add(`${path}[${i}]`);
    else openItems.delete(`${path}[${i}]`);
    openTabs.set(`${path}[${i}]`, tab);
  });
  markDirty();
  render();
}

// ---------- Actions ----------
async function save() {
  $save.disabled = true;
  setStatus('Enregistrement…');
  dropUnusedDescriptions();
  const sentEdits = edits;
  const sent = JSON.stringify(content);
  try {
    // On garde le même objet : les champs du formulaire y sont liés. Le remplacer par
    // la réponse du serveur ferait perdre en silence toutes les modifications suivantes.
    await api('/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Content-Revision': revision },
      body: sent
    });
    savedContent = sent;
    if (edits === sentEdits) {
      markClean();
      setStatus('Enregistré ✓ — la page publique est à jour', 'ok');
    } else {
      // Des champs ont changé pendant l'envoi : ils ne sont pas encore enregistrés.
      $save.disabled = false;
      setStatus('Enregistré, mais tu as modifié entre-temps : enregistre encore', 'warn');
    }
  } catch (err) {
    $save.disabled = false;
    const conflict = /modifié ailleurs/.test(err.message);
    setStatus(
      conflict
        ? 'Une version plus récente existe (autre onglet ?) : exporte tes modifications si besoin, puis recharge la page.'
        : 'Échec : {message}',
      'error',
      { message: t(err.message) }
    );
  }
}

$save.addEventListener('click', save);
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    if (dirty) save();
  }
});
window.addEventListener('beforeunload', (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = '';
  }
});

// Export : une archive ZIP avec le contenu affiché (modifications pas encore enregistrées
// comprises) et les images, PDF et polices qu'il utilise. Le serveur la prépare.
document.getElementById('export').addEventListener('click', async () => {
  const previous = lastStatus;
  setStatus('Préparation de l’archive…');
  try {
    const res = await fetch(`${BASE}/api/backup`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'X-Requested-With': 'folichon-admin', 'Content-Type': 'application/json' },
      body: JSON.stringify(content)
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || t('Erreur {status}', { status: res.status }));
    }
    const name = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') || '')?.[1] || 'folichon.zip';
    const a = el('a', { href: URL.createObjectURL(await res.blob()), download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setStatus(...previous);
  } catch (err) {
    setStatus('Export impossible : {message}', 'error', { message: t(err.message) });
  }
});

// Import : une archive exportée (contenu + fichiers) ou un simple fichier JSON.
// Dans les deux cas, rien n'est enregistré avant « Enregistrer ».
document.getElementById('import').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    let data;
    let restored = -1;
    if (/\.zip$/i.test(f.name) || /zip/.test(f.type)) {
      setStatus('Import de l’archive…');
      ({ content: data, restored } = await api('/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/zip' },
        body: f
      }));
    } else {
      data = JSON.parse(await f.text());
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error(t('Fichier invalide'));
    content = data;
    openItems.clear();
    render();
    markDirty();
    if (restored >= 0) {
      setStatus('Archive importée, {count} fichier(s) restauré(s) — vérifie puis enregistre', 'warn', {
        count: restored
      });
    } else setStatus('Fichier importé — vérifie puis enregistre', 'warn');
  } catch (err) {
    setStatus('Import impossible : {message}', 'error', { message: t(err.message) });
  }
  e.target.value = '';
});

// Allège les images déjà envoyées (celles des projets, les logos et la photo).
document.getElementById('lighten').addEventListener('click', async () => {
  setStatus('Allègement des images…');
  let count = 0;
  let gained = 0;
  const onGain = (bytes) => {
    count += 1;
    gained += bytes;
  };
  const before = content;
  const next = structuredClone(content);
  const sentEdits = edits;
  for (const project of next.projects || []) {
    if (project.logo) project.logo = await lightenUpload(project.logo, undefined, onGain);
    const { media } = project;
    for (const [i, src] of (Array.isArray(media?.images) ? media.images : []).entries()) {
      const light = await lightenUpload(src, undefined, onGain);
      if (light === src) continue;
      media.images[i] = light;
      if (media.alts?.[src]) media.alts[light] = media.alts[src];
    }
  }
  if (next.profile?.photo) next.profile.photo = await lightenUpload(next.profile.photo, 'image/jpeg', onGain);
  if (!count) return setStatus('Les images sont déjà légères', 'ok');
  if (edits !== sentEdits || content !== before) {
    return setStatus('Contenu modifié pendant l’allègement : relance-le', 'warn');
  }
  replaceContent(next);
  setStatus('{count} image(s) allégée(s), {size} Mo gagnés — vérifie puis enregistre', 'warn', {
    count,
    size: (gained / 1048576).toLocaleString(currentLang(), { maximumFractionDigits: 1 })
  });
});

// Remplace tout le contenu affiché, sans l'enregistrer.
function replaceContent(next) {
  content = next;
  markDirty();
  render();
}

// Historique : les versions remplacées par chaque enregistrement. Une version choisie est
// affichée dans l'éditeur, et n'est remise en ligne qu'avec « Enregistrer ».
const $history = document.getElementById('history');
const $versions = $history.querySelector('.version-list');
const versionDate = (ms) => new Date(ms).toLocaleString(currentLang(), { dateStyle: 'full', timeStyle: 'medium' });
$history.querySelector('[data-close]').addEventListener('click', () => $history.close());
$history.addEventListener('click', (e) => {
  if (e.target === $history) $history.close();
});
document.getElementById('open-history').addEventListener('click', async () => {
  try {
    const { versions } = await api('/history');
    $versions.replaceChildren(
      ...(versions.length
        ? versions.map(({ id, savedAt }) =>
            el(
              'button',
              { type: 'button', class: 'btn', onclick: () => openVersion(id, savedAt) },
              versionDate(savedAt)
            )
          )
        : [el('p', { class: 'help' }, t('Aucune version antérieure : il y en aura une au prochain enregistrement.'))])
    );
    $history.showModal();
  } catch (err) {
    setStatus('Échec : {message}', 'error', { message: t(err.message) });
  }
});
async function openVersion(id, savedAt) {
  $history.close();
  try {
    const { content: old } = await api(`/history/${id}`);
    const before = content;
    openItems.clear();
    replaceContent(old);
    setStatus('Version du {date} affichée — vérifie puis enregistre', 'warn', { date: versionDate(savedAt) });
    toast(t('Version antérieure affichée'), { label: t('Annuler'), run: () => replaceContent(before) });
  } catch (err) {
    setStatus('Échec : {message}', 'error', { message: t(err.message) });
  }
}

// ---------- Démarrage ----------
let remembered = '';
try {
  remembered = localStorage.getItem('folichon-admin-section') || '';
} catch {
  /* stockage indisponible */
}
current = sectionIdFromHash() || (SECTIONS.some((s) => s.id === remembered) ? remembered : SECTIONS[0].id);
addEventListener('hashchange', () => {
  const id = sectionIdFromHash();
  if (id && id !== current) showSection(id);
});

// Menu « ⋯ » : se ferme après un choix ou un clic ailleurs.
const $menu = document.getElementById('menu');
$menu.addEventListener('click', (e) => {
  if (e.target.closest('.menu-list a, .menu-list button, .menu-list label')) $menu.open = false;
});
document.addEventListener('click', (e) => {
  if ($menu.open && !$menu.contains(e.target)) $menu.open = false;
});

// Version installée, et mise à jour disponible si GitHub en annonce une.
let versionInfo = null;
function renderVersion() {
  if (!versionInfo) return;
  const { version, latest, upToDate, url } = versionInfo;
  const [text, kind] =
    upToDate === true
      ? [t('v{version} · à jour', { version }), 'ok']
      : upToDate === false
        ? [t('v{version} · v{latest} disponible', { version, latest }), 'warn']
        : [`v${version}`, ''];
  for (const node of document.querySelectorAll('[data-version]')) {
    node.textContent = text;
    node.dataset.kind = kind;
    node.href = url;
    node.title = upToDate === false ? t('Voir les nouveautés de la version {latest}', { latest }) : '';
    node.hidden = false;
  }
}

setupControls({
  onLang: () => {
    render();
    setStatus(...lastStatus);
    document.title = dirty ? `• ${pageTitle()}` : pageTitle();
    renderVersion();
  }
});
document.title = pageTitle();

try {
  content = await api('/content');
  render();
  savedContent = JSON.stringify(content);
  history.start();
  setStatus('Tout est enregistré', 'ok');
  preview.start();
} catch (err) {
  setStatus('Chargement impossible : {message}', 'error', { message: t(err.message) });
}
api('/version')
  .then((info) => {
    versionInfo = info;
    renderVersion();
  })
  .catch(() => {
    /* version non affichée */
  });
