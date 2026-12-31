// Langue de l'administration (français ou anglais). Le texte français sert de clé :
// t('Projets') renvoie « Projects » en anglais, et le texte tel quel en français.
// Les variables s'écrivent {nom} : t('Échec : {message}', { message }).

const EN = {
  // Import d'un dépôt et plateformes des grands projets
  'Importer depuis un dépôt': 'Import from a repository',
  'GitHub, GitLab, Codeberg, Gitea, Forgejo ou Bitbucket. Le nom, le logo, l’accroche, la description (début du README), les technologies, les plateformes et les liens sont remplis d’après le dépôt public, puis tu choisis les images. Rien n’est enregistré avant « Enregistrer ».':
    'GitHub, GitLab, Codeberg, Gitea, Forgejo or Bitbucket. The name, logo, tagline, description (start of the README), technologies, platforms and links are filled in from the public repository, then you pick the images. Nothing is saved until you click “Save”.',
  'Lien du dépôt': 'Repository link',
  'Projet « {name} » ajouté — choisis ses images dans « Visuels », puis enregistre':
    'Project “{name}” added — pick its images under “Visuals”, then save',
  'Affichées avec leur logo au-dessus du nom.': 'Shown with their logo above the name.',
  'Entrée ou virgule pour ajouter. Les technologies connues ont leur logo ; les autres restent en pastille simple.':
    'Enter or comma to add. Known technologies get their logo; others stay as a plain chip.',
  'Ajouter une technologie…': 'Add a technology…',
  'Vers la gauche': 'Move left',
  'Vers la droite': 'Move right',
  'Images du dépôt': 'Repository images',
  Logo: 'Logo',
  'Affiché devant le nom. Une image carrée (PNG, WebP…) de préférence.':
    'Shown before the name. A square image (PNG, WebP…) works best.',
  'Charger les logos du dépôt': 'Load the repository logos',
  'Aucun logo trouvé dans ce dépôt.': 'No logo found in this repository.',
  'Téléchargement du logo…': 'Downloading the logo…',
  'Logo choisi — pense à enregistrer': 'Logo picked — remember to save',
  'Écrans de téléphone : 2 images au plus. Navigateur et grande image : la première seulement.':
    'Phone screens: 2 images at most. Browser and wide image: the first one only.',
  'Renseigne le lien « Voir le code » pour proposer les images du dépôt.':
    'Fill in the “View code” link to get the repository images.',
  'Charger les images du dépôt': 'Load the repository images',
  'Aucune image trouvée dans ce dépôt.': 'No image found in this repository.',
  'Téléchargement de l’image…': 'Downloading the image…',
  'Image ajoutée — pense à enregistrer': 'Image added — remember to save',
  'Image impossible à ajouter : {message}': 'Could not add the image: {message}',
  "Ce n'est pas une image PNG, JPG, WebP, GIF, AVIF ou SVG.": 'This is not a PNG, JPG, WebP, GIF, AVIF or SVG image.',
  'Ce SVG est trop lourd.': 'This SVG is too large.',
  'Ce SVG est illisible.': 'This SVG cannot be read.',
  "Impossible de télécharger l'image.": 'Could not download the image.',
  'Fichier trop lourd.': 'File too large.',
  'Le site limite les requêtes : réessaie dans un instant.':
    'The site is rate-limiting requests: try again in a moment.',
  'Adresse invalide.': 'Invalid address.',
  Importer: 'Import',
  'Lecture du dépôt…': 'Reading the repository…',
  'Projet « {name} » ajouté d’après le dépôt — complète-le puis enregistre':
    'Project “{name}” added from the repository — complete it, then save',
  'Import du dépôt impossible : {message}': 'Could not import the repository: {message}',
  '{n} étoile sur {site}': '{n} star on {site}',
  '{n} étoiles sur {site}': '{n} stars on {site}',
  'Licence {license}': '{license} license',
  Plateformes: 'Platforms',
  'Colle le lien du dépôt.': 'Paste the repository link.',
  'Seuls les liens https sont acceptés.': 'Only https links are accepted.',
  'Ce lien ne ressemble pas à une adresse de dépôt.': 'This link does not look like a repository address.',
  'Ce lien ne ressemble pas à une adresse de dépôt (site/propriétaire/projet).':
    'This link does not look like a repository address (site/owner/project).',
  'Cette adresse mène au réseau local : import refusé.': 'This address points to the local network: import refused.',
  'Dépôt introuvable (il est peut-être privé).': 'Repository not found (it may be private).',
  'Le site du dépôt limite les requêtes : réessaie dans quelques minutes.':
    'The repository site is rate-limiting requests: try again in a few minutes.',
  'Site du dépôt introuvable.': 'Repository site not found.',
  'Impossible de joindre le site du dépôt.': 'Could not reach the repository site.',
  'Le site du dépôt ne répond pas.': 'The repository site is not responding.',
  'Trop de redirections.': 'Too many redirects.',
  'Réponse illisible.': 'Unreadable response.',
  // Barre du haut, menu, page de connexion
  'Folichon · administration': 'Folichon · admin',
  Connexion: 'Sign in',
  'Voir le site ↗': 'View site ↗',
  "Plus d'actions": 'More actions',
  'Exporter (contenu et images)': 'Export (content and images)',
  'Importer un fichier…': 'Import a file…',
  'Se déconnecter': 'Sign out',
  Enregistrer: 'Save',
  'Enregistrer (Ctrl + S)': 'Save (Ctrl + S)',
  'Chargement…': 'Loading…',
  Langue: 'Language',
  'Passer en mode sombre': 'Switch to dark mode',
  'Passer en mode clair': 'Switch to light mode',
  Sections: 'Sections',
  Administration: 'Admin',
  'Entre ton mot de passe pour modifier le contenu de ta page.': 'Enter your password to edit your page.',
  'Mot de passe': 'Password',
  Continuer: 'Continue',
  'Première connexion : active la double authentification. Elle sera demandée à chaque connexion.':
    'First sign-in: turn on two-factor authentication. It will be asked at every sign-in.',
  "Ouvre ton application d'authentification (Google Authenticator, Aegis, 2FAS, Bitwarden…) et ajoute un compte.":
    'Open your authenticator app (Google Authenticator, Aegis, 2FAS, Bitwarden…) and add an account.',
  'Scanne ce QR code :': 'Scan this QR code:',
  'Impossible de scanner ? Saisis la clé à la main': 'Can’t scan it? Type the key instead',
  'Type : basé sur le temps · 6 chiffres · 30 secondes': 'Type: time-based · 6 digits · 30 seconds',
  "Entre le code à 6 chiffres affiché par l'application pour confirmer.":
    'Enter the 6-digit code shown by the app to confirm.',
  "Entre le code à 6 chiffres affiché par ton application d'authentification.":
    'Enter the 6-digit code shown by your authenticator app.',
  'Code à 6 chiffres': '6-digit code',
  'Activer et se connecter': 'Turn on and sign in',
  'Se connecter': 'Sign in',
  '← Recommencer': '← Start over',

  // Messages du serveur
  'Mot de passe incorrect.': 'Wrong password.',
  'Trop de tentatives. Réessaie dans 15 minutes.': 'Too many attempts. Try again in 15 minutes.',
  'Code incorrect ou expiré.': 'Wrong or expired code.',
  'Ce code vient déjà de servir : attends le suivant (30 secondes au plus).':
    'This code was just used: wait for the next one (30 seconds at most).',
  'Session expirée, reconnecte-toi.': 'Session expired, sign in again.',
  'Origine refusée.': 'Origin refused.',
  'Requête invalide.': 'Invalid request.',
  'Erreur interne du serveur.': 'Internal server error.',
  'Le contenu doit être un objet JSON.': 'The content must be a JSON object.',
  'Le contenu a été modifié ailleurs depuis le chargement de cette page.':
    'The content was changed elsewhere since this page was loaded.',
  'Fichier trop lourd (15 Mo max).': 'File too large (15 MB max).',
  'Formats acceptés : PNG, JPG, WebP, GIF ou AVIF.': 'Accepted formats: PNG, JPG, WebP, GIF or AVIF.',
  'Formats acceptés : PDF, PNG, JPG, WebP, GIF ou AVIF.': 'Accepted formats: PDF, PNG, JPG, WebP, GIF or AVIF.',
  'Formats acceptés : WOFF2, WOFF, TTF ou OTF.': 'Accepted formats: WOFF2, WOFF, TTF or OTF.',
  'Le contenu du fichier ne correspond pas à son type (fichier abîmé ou renommé ?).':
    'The file content does not match its type (damaged or renamed file?).',

  // État et actions de l'éditeur
  'Tout est enregistré': 'All changes saved',
  'Modifications non enregistrées': 'Unsaved changes',
  'Enregistrement…': 'Saving…',
  'Enregistré ✓ — la page publique est à jour': 'Saved ✓ — the public page is up to date',
  'Enregistré, mais tu as modifié entre-temps : enregistre encore': 'Saved, but you edited in the meantime: save again',
  'Une version plus récente existe (autre onglet ?) : exporte tes modifications si besoin, puis recharge la page.':
    'A newer version exists (another tab?): export your changes if needed, then reload the page.',
  'Échec : {message}': 'Failed: {message}',
  'Session expirée : recharge la page pour te reconnecter.': 'Session expired: reload the page to sign in again.',
  'Non connecté': 'Not signed in',
  'Erreur {status}': 'Error {status}',
  'Chargement impossible : {message}': 'Could not load: {message}',
  'Envoi du fichier…': 'Uploading…',
  'Fichier envoyé — pense à enregistrer': 'File uploaded — remember to save',
  'Fichier invalide': 'Invalid file',
  'Fichier importé — vérifie puis enregistre': 'File imported — check it, then save',
  'Import impossible : {message}': 'Import failed: {message}',
  'Export impossible : {message}': 'Export failed: {message}',
  'Préparation de l’archive…': 'Preparing the archive…',
  'Import de l’archive…': 'Importing the archive…',
  'Archive importée, {count} fichier(s) restauré(s) — vérifie puis enregistre':
    'Archive imported, {count} file(s) restored — check it, then save',
  'Archive ZIP illisible ou abîmée.': 'Unreadable or damaged ZIP archive.',
  'Archive trop grande : trop de fichiers.': 'Archive too large: too many files.',
  'Les archives protégées par mot de passe ne sont pas acceptées.': 'Password-protected archives are not accepted.',
  "Un fichier de l'archive est trop lourd (15 Mo max).": 'A file in the archive is too heavy (15 MB max).',
  "Compression non prise en charge dans l'archive.": 'Unsupported compression in the archive.',
  "Pas de content.json dans l'archive.": 'No content.json in the archive.',
  "Le fichier content.json de l'archive est illisible.": 'The content.json in the archive is unreadable.',
  "Un fichier de l'archive n'est pas une image, un PDF ou une police valide.":
    'A file in the archive is not a valid image, PDF or font.',
  'Envoie une archive .zip exportée depuis Folichon.': 'Send a .zip archive exported from Folichon.',
  Retirer: 'Remove',
  'Envoyer un fichier': 'Upload a file',
  'Envoyer une image': 'Upload an image',
  '/uploads/mon-cv.pdf ou https://…': '/uploads/my-cv.pdf or https://…',
  '/uploads/… ou https://…': '/uploads/… or https://…',
  '{label} (sélecteur)': '{label} (picker)',
  'Élément {n}': 'Item {n}',
  'Image {n}': 'Image {n}',
  Monter: 'Move up',
  Descendre: 'Move down',
  Supprimer: 'Delete',
  '« {name} » supprimé': '“{name}” deleted',
  Élément: 'Item',
  Annuler: 'Undo',
  '+ Ajouter {what}': '+ Add {what}',
  'un élément': 'an item',
  'Champ inconnu : {kind}': 'Unknown field: {kind}',
  'v{version} · à jour': 'v{version} · up to date',
  'v{version} · v{latest} disponible': 'v{version} · v{latest} available',
  'Voir les nouveautés de la version {latest}': 'See what’s new in version {latest}',

  // Sections et champs
  'Haut de page': 'Top of page',
  Projets: 'Projects',
  'Mini projets': 'Small projects',
  Parcours: 'Experience',
  Compétences: 'Skills',
  'Contact & pied de page': 'Contact & footer',
  'Couleurs du bloc': 'Block colours',
  Fond: 'Background',
  Titres: 'Headings',
  Texte: 'Text',
  Accroche: 'Tagline',
  'Accent (étiquette, bouton principal)': 'Accent (tag, main button)',
  'Texte sur l’accent': 'Text on accent',
  'Bouton secondaire / pastilles': 'Secondary button / chips',
  'Réglages du site': 'Site settings',
  'Titre de l’onglet': 'Browser tab title',
  'Description (moteurs de recherche, partages)': 'Description (search engines, sharing)',
  'Couleur d’accent principale': 'Main accent colour',
  'Thème de la page': 'Page theme',
  Apparence: 'Appearance',
  Contenu: 'Content',
  'Mise en forme': 'Design',
  'Langue et couleur': 'Language and colour',
  'Langue de la page': 'Page language',
  'Langue des textes fixes de la page (boutons, menu de partage…) et des moteurs de recherche.':
    'Language of the page’s fixed texts (buttons, share menu…) and for search engines.',
  Polices: 'Fonts',
  'Police des titres': 'Heading font',
  'Police du texte': 'Body font',
  'Celle du thème': 'The theme’s font',
  'Ma police (fichier envoyé)': 'My own font (uploaded file)',
  'Police du système': 'System font',
  Humaniste: 'Humanist',
  Géométrique: 'Geometric',
  Arrondie: 'Rounded',
  'Serif classique': 'Classic serif',
  'Serif de lecture': 'Reading serif',
  'Didone (mode)': 'Didone (fashion)',
  Manuscrite: 'Handwritten',
  'Fournies avec Folichon': 'Bundled with Folichon',
  'Déjà installées sur l’appareil du visiteur': 'Already installed on the visitor’s device',
  'Fichier de la police': 'Font file',
  'WOFF2 de préférence (le plus léger). Vérifie que la licence de la police autorise son usage sur un site.':
    'WOFF2 preferred (the lightest). Check that the font’s licence allows use on a website.',
  'Les polices « déjà installées » changent un peu d’un appareil à l’autre. Pour un rendu identique partout, envoie ta propre police.':
    '“Already installed” fonts vary a little from one device to another. For the same look everywhere, upload your own font.',
  'Portez ce vieux whisky au juge blond qui fume': 'The quick brown fox jumps over the lazy dog',
  'Change la mise en page et le style de la page publique. Le mode clair / sombre et la couleur d’accent sont conservés.':
    'Changes the layout and style of the public page. Light / dark mode and the accent colour are kept.',
  'Le thème d’origine : blocs arrondis et colorés, titres expressifs.':
    'The original theme: rounded, colourful blocks and expressive headings.',
  'Mise en page de journal : grands titres à empattements, filets, pas de blocs.':
    'Newspaper layout: large serif headings, rules, no blocks.',
  'Fenêtres de console, police à chasse fixe, curseur qui clignote.':
    'Console windows, monospace type, blinking cursor.',
  Rétro: 'Retro',
  'Fenêtres années 90 : reliefs gris, barres de titre bleues, fond vert d’eau.':
    '90s windows: grey bevels, blue title bars, teal desktop.',
  Néon: 'Neon',
  'Halos de couleur en fond et cartes en verre dépoli.': 'Glowing colour halos behind frosted-glass cards.',
  'Néo-brutalisme : gros contours, ombres franches, autocollants penchés.':
    'Neo-brutalism: thick outlines, hard shadows, tilted stickers.',
  'CV sobre': 'Plain CV',
  'Une seule colonne, comme un CV imprimé ; les captures sont masquées.':
    'A single column, like a printed CV; screenshots are hidden.',
  Menu: 'Menu',
  'Accueil (menu latéral)': 'Home (side menu)',
  Contact: 'Contact',
  Présentation: 'Introduction',
  'Petite phrase au-dessus du nom': 'Short line above the name',
  'Prénom et nom': 'First and last name',
  'Entoure des mots d’astérisques pour les colorer : *apps Android*':
    'Wrap words in asterisks to colour them: *Android apps*',
  'Texte de présentation': 'Introduction text',
  Photo: 'Photo',
  'Bouton principal': 'Main button',
  'Texte du bouton CV': 'CV button text',
  'Fichier ou lien du CV (PDF)': 'CV file or link (PDF)',
  'Vide = bouton masqué': 'Empty = button hidden',
  'Titre des réseaux': 'Social links title',
  Réseaux: 'Social links',
  Service: 'Service',
  Libellé: 'Label',
  Lien: 'Link',
  'un réseau': 'a social link',
  Site: 'Website',
  'Chiffres clés': 'Key figures',
  Nombre: 'Number',
  'Vide = couleur d’accent': 'Empty = accent colour',
  'un chiffre': 'a figure',
  'Nouveau chiffre': 'New figure',
  'En-tête de la section': 'Section header',
  Surtitre: 'Overline',
  Titre: 'Title',
  'Texte du bouton': 'Button text',
  'Lien du bouton': 'Button link',
  Nom: 'Name',
  Étiquette: 'Tag',
  Description: 'Description',
  'Points forts (un par ligne)': 'Highlights (one per line)',
  'Technologies en pastilles (une par ligne, optionnel)': 'Technologies as chips (one per line, optional)',
  'Lien « Voir le code »': '“View code” link',
  'Lien « Site du projet »': '“Project site” link',
  'Côté des images': 'Image side',
  'À droite': 'Right',
  'À gauche': 'Left',
  Visuels: 'Visuals',
  'Écrans de téléphone (1 ou 2)': 'Phone screens (1 or 2)',
  'Fenêtre de navigateur': 'Browser window',
  'Grande image fondue dans le fond': 'Large image blended into the background',
  'Cadre blanc incliné autour des écrans (si les captures n’ont pas déjà de cadre)':
    'Tilted white frame around the screens (if the screenshots have no frame yet)',
  'Adresse affichée dans la fenêtre': 'Address shown in the window',
  Images: 'Images',
  'une image': 'an image',
  'un projet': 'a project',
  'Nouveau projet': 'New project',
  'Mini blocs (sur une même ligne)': 'Small blocks (on one row)',
  Technologies: 'Technologies',
  Icône: 'Icon',
  'un mini projet': 'a small project',
  Nouveau: 'New',
  'En-tête': 'Header',
  'Étapes (de la plus récente à la plus ancienne)': 'Steps (most recent first)',
  Période: 'Period',
  'Poste ou diplôme': 'Job or degree',
  'Entreprise / école · ville': 'Company / school · city',
  'Couleur du point': 'Dot colour',
  'Tâches (une par ligne, affichées en liste à puces)': 'Tasks (one per line, shown as a bulleted list)',
  'une étape': 'a step',
  'Nouvelle étape': 'New step',
  'Groupes de compétences': 'Skill groups',
  'Nom du groupe': 'Group name',
  'Fond des pastilles': 'Chip background',
  'Texte des pastilles': 'Chip text',
  'Compétences (une par ligne)': 'Skills (one per line)',
  'un groupe': 'a group',
  'Nouveau groupe': 'New group',
  Langues: 'Languages',
  'Bloc contact': 'Contact block',
  'Adresse e-mail': 'E-mail address',
  'Jamais affichée sur la page : le bouton ouvre la messagerie. Vide = bouton masqué':
    'Never shown on the page: the button opens the mail app. Empty = button hidden',
  'Texte du bouton e-mail': 'E-mail button text',
  'Par défaut : E-mail ↗': 'Default: E-mail ↗',
  Liens: 'Links',
  'un lien': 'a link',
  'Lien ↗': 'Link ↗',
  'Pied de page': 'Footer',
  Gauche: 'Left',
  'Couleurs proposées': 'Suggested colours',
  Disposition: 'Layout',
  'Grands projets': 'Big projects',
  'Un par ligne': 'One per row',
  Grille: 'Grid',
  Mosaïque: 'Mosaic',
  Carrousel: 'Carousel',
  'Liste à déplier': 'Expandable list',
  'Photo à droite': 'Photo on the right',
  'Photo à gauche': 'Photo on the left',
  Centré: 'Centred',
  Compact: 'Compact',
  'Chiffres clés dans le bloc du haut de page': 'Key figures inside the introduction block',
  'Sur le côté': 'On the side',
  'Barre en haut': 'Bar at the top',
  Aucun: 'None',
  'Le menu sur le côté demande un grand écran ; ailleurs, il devient une barre en haut.':
    'The side menu needs a large screen; elsewhere it becomes a bar at the top.',
  'Formes et espaces': 'Shapes and spacing',
  Arrondis: 'Corners',
  Droit: 'Square',
  Doux: 'Soft',
  Rond: 'Round',
  Espacement: 'Spacing',
  Aéré: 'Airy',
  'Parcours et Compétences côte à côte sur grand écran, quand ils se suivent':
    'Experience and Skills side by side on large screens, when they follow each other',
  'Ordre et blocs affichés': 'Order and visible blocks',
  'Le haut de page reste en premier et le contact en dernier. Un bloc masqué garde son contenu.':
    'The introduction stays first and the contact last. A hidden block keeps its content.',
  'Afficher les chiffres clés': 'Show the key figures',
  'Afficher les projets et les mini projets': 'Show projects and small projects',
  'Afficher les mini projets': 'Show small projects',
  'Afficher le parcours': 'Show experience',
  'Afficher les compétences': 'Show skills',
  'Afficher le bloc Contact': 'Show the Contact block',
  masqué: 'hidden',
  Animations: 'Animations',
  'Apparition des blocs au défilement': 'How blocks appear while scrolling',
  Montée: 'Rise',
  Fondu: 'Fade',
  'Par les côtés': 'From the sides',
  Zoom: 'Zoom',
  Bascule: 'Tilt',
  'Mise au point': 'Focus',
  Rebond: 'Bounce',
  Aucune: 'None',
  'Passe la souris sur un choix pour le voir bouger. L’aperçu rejoue l’animation choisie.':
    'Hover a choice to see it move. The preview replays the chosen animation.',
  'Survol des projets et des chiffres clés': 'Hovering projects and key figures',
  Soulevé: 'Lifted',
  Agrandi: 'Enlarged',
  Halo: 'Glow',
  'Présentation du parcours': 'Experience layout',
  'À la suite': 'One after another',
  'Deux colonnes': 'Two columns',
  'Dates à gauche': 'Dates on the left',
  Cartes: 'Cards',
  'À déplier': 'Expandable',
  'Sauf « À la suite », expériences et formations sont séparées, chacune sous son titre.':
    'Except for “One after another”, work and education are separated, each under its own heading.',
  Type: 'Type',
  Automatique: 'Automatic',
  Expérience: 'Work',
  Formation: 'Education',
  'Automatique : deviné d’après l’intitulé et l’établissement':
    'Automatic: guessed from the title and the school or company',
  'Glisser pour déplacer': 'Drag to move',
  Couleurs: 'Colours',
  Ordinateur: 'Computer',
  Téléphone: 'Phone',
  Rétablir: 'Redo',
  'Annuler (Ctrl + Z)': 'Undo (Ctrl + Z)',
  'Rétablir (Ctrl + Maj + Z)': 'Redo (Ctrl + Shift + Z)',
  'Sans reprendre les couleurs des mini projets voisins. Les textes restent lisibles sur chaque fond.':
    'Without repeating the colours of the neighbouring small projects. Text stays readable on every background.',
  'Couleurs choisies d’après l’image': 'Colours chosen from the image',
  'Les bords de l’image ({edge}) sont trop différents du fond du bloc : un halo apparaît autour. Choisis une des couleurs proposées, ou une autre présentation des visuels.':
    'The edges of the image ({edge}) are too different from the block background: a halo shows around it. Pick one of the suggested colours, or another image layout.',
  'Peu lisible (contraste conseillé : 4,5) :': 'Hard to read (recommended contrast: 4.5):',
  Accent: 'Accent',
  Pastilles: 'Chips',
  Fermer: 'Close',
  'Masqué (brouillon) : gardé ici, absent de la page publique':
    'Hidden (draft): kept here, absent from the public page',
  '{name} · masqué': '{name} · hidden',
  'Description de l’image (lecteurs d’écran)': 'Image description (screen readers)',
  'Ce que montre l’image, par exemple : la liste des tâches du jour':
    'What the image shows, for example: today’s task list',
  Aperçu: 'Preview',
  'Aperçu de la page': 'Page preview',
  'Aperçu impossible (erreur {status})': 'Preview unavailable (error {status})',
  'Versions précédentes…': 'Previous versions…',
  'Versions précédentes': 'Previous versions',
  'Les 20 dernières, par date d’enregistrement. Celle que tu choisis s’affiche dans l’éditeur ; elle remplace la page publique seulement quand tu enregistres.':
    'The last 20, by save date. The one you pick opens in the editor; it only replaces the public page when you save.',
  'Aucune version antérieure : il y en aura une au prochain enregistrement.':
    'No previous version yet: there will be one after your next save.',
  'Version du {date} affichée — vérifie puis enregistre': 'Version of {date} shown — check it, then save',
  'Version antérieure affichée': 'Previous version shown',
  'Cette version n’existe plus.': 'This version no longer exists.',
  'Alléger les images': 'Lighten images',
  'Allègement des images…': 'Lightening images…',
  'Les images sont déjà légères': 'Images are already light',
  'Contenu modifié pendant l’allègement : relance-le': 'Content changed while lightening: run it again',
  '{count} image(s) allégée(s), {size} Mo gagnés — vérifie puis enregistre':
    '{count} image(s) lightened, {size} MB saved — check, then save',
  'D’après les images et le logo du projet, sans reprendre les couleurs des projets voisins. Les textes restent lisibles sur chaque fond.':
    'Based on the project’s images and logo, without repeating the colours of the neighbouring projects. Text stays readable on every background.',
  'Proposer des couleurs': 'Suggest colours',
  'Couleurs appliquées': 'Colours applied',
  'Une image n’a pas pu être lue : envoie-la sur le site pour que ses couleurs soient prises en compte.':
    'An image could not be read: upload it to the site so its colours are taken into account.',
  'Ce projet n’a pas encore d’image : ajoute-la d’abord pour des couleurs assorties.':
    'This project has no image yet: add it first to get matching colours.',
  'Fond de l’image': 'Image background',
  'Teinte de l’image': 'Image hue',
  'Autre teinte': 'Another hue',
  Clair: 'Light',
  Soutenu: 'Medium',
  Sombre: 'Dark',
  Droite: 'Right',
  'Afficher « Powered by Folichon »': 'Show “Powered by Folichon”'
};

const KEY = 'folichon-lang';

export function getLang() {
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    /* stockage indisponible */
  }
  if (saved === 'fr' || saved === 'en') return saved;
  return (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

let lang = getLang();

export function setLang(value) {
  lang = value === 'en' ? 'en' : 'fr';
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    /* le choix vaut pour cette visite */
  }
  document.documentElement.lang = lang;
}

export function currentLang() {
  return lang;
}

export function t(text, vars = {}) {
  const template = (lang === 'en' && EN[text]) || text;
  return String(template).replace(/\{(\w+)\}/g, (all, name) => (name in vars ? vars[name] : all));
}

// Textes fixes du HTML : data-i18n (contenu), data-i18n-title, data-i18n-label (aria-label),
// data-i18n-placeholder. Le texte français d'origine est gardé pour pouvoir changer de langue.
export function translatePage(root = document) {
  document.documentElement.lang = lang;
  for (const node of root.querySelectorAll('[data-i18n]')) {
    node.dataset.i18n ||= node.textContent.trim();
    node.textContent = t(node.dataset.i18n);
  }
  for (const [attr, name] of [
    ['i18nTitle', 'title'],
    ['i18nLabel', 'aria-label'],
    ['i18nPlaceholder', 'placeholder']
  ]) {
    for (const node of root.querySelectorAll(`[data-${attr.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}]`)) {
      node.setAttribute(name, t(node.dataset[attr]));
    }
  }
  for (const button of root.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  }
}
