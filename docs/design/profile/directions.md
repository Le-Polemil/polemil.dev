# profile — pistes

| Axe | Piste 1 — Le portrait | Piste 2 — La phrase | Piste 3 — Les trois portes | Piste 4 — La fiche |
|---|---|---|---|---|
| Image | Image | Données | Données | Données |
| Couleur | Palette riche | Monochrome | Palette riche | Palette riche |
| Densité | Aéré | Aéré | Aéré | Dense |
| Interaction — Suite de la visite | Liens dans les faits | Liens dans les faits | Portes en grand | Liens dans les faits |
| Résout le point dur… | on reconnaît une personne, le reste tourne autour | une seule phrase dit qui et quel métier | la page est le carrefour, le profil tient dans un bloc | les faits d'un CV, lisibles d'un coup d'œil |
| Sert la réponse… | « Comprendre en quelques secondes qui est Polémil » | « un métier qui a changé et un intitulé pas encore arrêté » | « Continuer vers Comment je travaille, Expérience pro et Projets » | « Juger le niveau : années de front-end, langues, diplôme » |

Axes différents par paire : 1/2 : 2, 1/3 : 2, 1/4 : 2, 2/3 : 2, 2/4 : 2, 3/4 : 2 — toutes ≥ 2.

## Décisions communes

- Le compteur de mots et le nombre de technologies sont retirés : ils n'aident ni à juger le niveau ni à continuer la visite.
- Le nombre de projets est 27, compté dans content/projects ; profile.yml dit encore 20.
- Un seul niveau est affiché, « Lead » ; « Confirmé » ne reste que pour l'anglais.
- Les liens vers les trois pages portent leur nom exact. Une couleur de page ne sert que pour le bloc qui y mène.
- Pas de bouton de contact : Contact est dans le menu.
- Chaque intitulé de métier est une proposition à valider.
- L'écran actuel sur `Pages` ne suit plus le code : le point de départ est le code et le contenu, pas cet artboard.

## Piste 1 — Le portrait

**Source** — suggest, 2026-12-23
**Logique** — sert « Comprendre en quelques secondes qui est Polémil » : on voit une personne avant de lire un CV.
**Pôles** — Image : image, Couleur : palette riche, Densité : aéré, Suite de la visite : liens dans les faits
**Geste signature** — le portrait détouré, posé sur l'orange de l'en-tête, coupé par le bloc du dessous, à côté du nom en très grand.
**Compromis** — la photo prend la place de faits ; la source fait 287 x 366 px, elle est floue à cette taille, et une photo plus grande est nécessaire. Le chien partage le premier regard.

### Problème à résoudre
- Point dur : dire qui, quel métier et quel niveau en quelques secondes, et mener à trois pages.
- Réponse de la piste : le nom et le visage dans le plus grand bloc, puis des blocs de plus en plus petits qui tournent autour ; chaque fait mène à la page qui le prouve.
- Objectifs : OBJ-1 Profile → nom, visage et intitulé dans le bloc orange, poste Elao_ dans un bloc voisin ; OBJ-2 Profile → « 9 ans de front-end », langues et diplôme ; OBJ-3 Profile → bloc CV ; OBJ-4 Profile → bloc GitHub et LinkedIn ; OBJ-5 Profile → un lien dans chaque bloc concerné.
- Contre-exemples évités : bandes empilées, fond beige.

### Intitulé proposé
- Titre : « Concepteur d'applications web »
- Texte : « Je pars du besoin du client. L'IA écrit le code, je le contrôle. »

### Système (polemil.dev Design System)
- Couleurs : en-tête et bloc principal #fdba74, encre #1c1917, clair #fafaf9 ; blocs #312e81 (Comment je travaille), #e9594f (Expérience pro), #17506b (Projets), un bloc #1c1917 ou #fafaf9 pour le CV
- Typo : titres, noms et grands nombres `--font-archivo` ; texte `--font-rubikreg` en 16 à 18 px ; étiquettes, menu et liens `--font-rubikbold` ; logo `--font-bukhari`
- Forme : aplats collés bord à bord, angles droits, ni ombre ni filet décoratif ; couleurs en valeurs littérales, comme src/styles/_blocks.scss : le design system n'a pas encore ces jetons
- Grille : 1440×780, en-tête de 72 px puis 708 px de blocs emboîtés, marges intérieures 32 à 40 px ; 390 px, blocs emboîtés sur deux colonnes inégales, marges 20 px
- Image : assets/profile/portrait.png, recadrée au-dessus du trou transparent en bas à droite, aucune retouche

### Animation d'entrée
- L'orange entre par le côté que donne l'ordre du menu, puis le portrait monte derrière le bloc du dessous et les autres blocs se posent autour de lui, dans l'ordre de la spirale. Sur mobile, les blocs arrivent des bords. Sans mouvement si le système le demande.

### Composants
- Aucun composant importé : l'en-tête à blocs n'est pas dans `App Components` ; il est dessiné dans l'écran, comme sur les pages Blocs du canvas

### États
- Profile : page complète, focus visible ; ni chargement, ni erreur, ni vide (contenu statique)

### Barre qualité
- Paires mesurées : #1c1917 sur #fdba74 10,37 ; #fafaf9 sur #312e81 10,94 ; #1c1917 sur #e9594f 5,00 ; #fafaf9 sur #17506b 8,39 ; #fafaf9 sur #1c1917 16,74
- PROJ : un seul h1 (le nom), focus de 3 px, cibles de 44 px sur mobile, aucun débordement à 390 px, liens soulignés ou fléchés

### Écrans

- Profile → `ProfileP1ProfileDesktop.dc.html`, 1440×780, « Piste 1 — desktop — / — Le portrait · Profile »
- Profile → `ProfileP1ProfileMobile.dc.html`, 390×1182, « Piste 1 — mobile — / — Le portrait · Profile »

## Piste 2 — La phrase

**Source** — suggest, 2026-12-23
**Logique** — sert « un métier qui a changé et un intitulé pas encore arrêté » : une phrase explique le métier mieux qu'un intitulé.
**Pôles** — Image : données, Couleur : monochrome, Densité : aéré, Suite de la visite : liens dans les faits
**Geste signature** — la phrase d'accueil, en Archivo géant, remplit le bloc orange à elle seule.
**Compromis** — aucune photo : la page est moins personnelle. Tout repose sur une phrase, donc sur son texte exact. La famille orange ne reprend pas les couleurs des trois pages.

### Problème à résoudre
- Point dur : dire qui, quel métier et quel niveau en quelques secondes, et mener à trois pages.
- Réponse de la piste : la phrase est le h1 ; elle contient le nom, le métier et la place de l'IA ; les faits tiennent dans de petits blocs de la même famille de couleur.
- Objectifs : OBJ-1 Profile → la phrase, puis le poste Elao_ ; OBJ-2 Profile → « 9 ans de front-end », langues et diplôme ; OBJ-3 Profile → bloc CV, le plus contrasté des petits blocs ; OBJ-4 Profile → GitHub et LinkedIn ; OBJ-5 Profile → trois liens nommés, chacun près du fait qu'il prouve.
- Contre-exemples évités : bandes empilées, fond beige, reprise du titre de Comment je travaille.

### Intitulé proposé
- Titre : « Paul-Emile Moreau conçoit des applications web et les fait développer par l'IA. »
- Texte : « Je pars du besoin du client et je vais jusqu'au code fait par l'IA. », dans le bloc Comment je travaille

### Système (polemil.dev Design System)
- Couleurs : en-tête et bloc principal #fdba74 ; autres blocs seulement #f97316, #7c2d12, #1c1917 et #fafaf9 ; encre #1c1917 sur les clairs, #fafaf9 ou #fdba74 sur les sombres
- Typo : titres, noms et grands nombres `--font-archivo` ; texte `--font-rubikreg` en 16 à 18 px ; étiquettes, menu et liens `--font-rubikbold` ; logo `--font-bukhari`
- Forme : aplats collés bord à bord, angles droits, ni ombre ni filet décoratif ; couleurs en valeurs littérales, comme src/styles/_blocks.scss : le design system n'a pas encore ces jetons
- Grille : 1440×780, en-tête de 72 px puis 708 px, le bloc de la phrase prend plus de la moitié de la surface ; 390 px, la phrase occupe le premier écran, puis des blocs emboîtés, marges 20 px
- Image : aucune

### Animation d'entrée
- L'orange entre par le côté que donne l'ordre du menu, puis la phrase apparaît ligne par ligne et chaque fin de ligne pousse un bloc à sa place. Sur mobile, les blocs arrivent des bords. Sans mouvement si le système le demande.

### Composants
- Aucun composant importé : l'en-tête à blocs n'est pas dans `App Components` ; il est dessiné dans l'écran, comme sur les pages Blocs du canvas

### États
- Profile : page complète, focus visible ; ni chargement, ni erreur, ni vide (contenu statique)

### Barre qualité
- Paires mesurées : #1c1917 sur #fdba74 10,37 ; #1c1917 sur #f97316 6,24 ; #fafaf9 sur #7c2d12 8,97 ; #fdba74 sur #7c2d12 5,56 ; #fdba74 sur #1c1917 10,37
- PROJ : un seul h1 (la phrase), focus de 3 px, cibles de 44 px sur mobile, aucun débordement à 390 px, liens soulignés ou fléchés

### Écrans

- Profile → `ProfileP2ProfileDesktop.dc.html`, 1440×780, « Piste 2 — desktop — / — La phrase · Profile »
- Profile → `ProfileP2ProfileMobile.dc.html`, 390×1040, « Piste 2 — mobile — / — La phrase · Profile »

## Piste 3 — Les trois portes

**Source** — suggest, 2026-12-23
**Logique** — sert « Continuer vers Comment je travaille, Expérience pro et Projets » : la page d'accueil montre d'abord où aller.
**Pôles** — Image : données, Couleur : palette riche, Densité : aéré, Suite de la visite : portes en grand
**Geste signature** — trois grands blocs entièrement cliquables, chacun dans la couleur de sa page, avec un vrai extrait de ce qu'on y trouve.
**Compromis** — le profil passe après les portes dans la hiérarchie, même si son bloc reste plus grand que la porte Projets sur desktop ; la page double le menu. Elle dépend des couleurs des trois pages, et celle de Projets n'est pas confirmée.

### Problème à résoudre
- Point dur : dire qui, quel métier et quel niveau en quelques secondes, et mener à trois pages.
- Réponse de la piste : un bloc de profil court en haut à gauche, dans la couleur de l'en-tête, et trois portes de tailles inégales qui tournent autour.
- Objectifs : OBJ-1 Profile → bloc de profil : nom, intitulé ; poste Elao_ aussi dans la porte Expérience pro ; OBJ-2 Profile → « 9 ans de front-end », langues et diplôme dans le bloc de profil ou contre lui ; OBJ-3 Profile → lien CV dans son propre petit bloc ; OBJ-4 Profile → GitHub et LinkedIn ; OBJ-5 Profile → les trois portes.
- Contre-exemples évités : trois cartes égales côte à côte, bandes empilées, fond beige.

### Intitulé proposé
- Titre : « Lead front-end et conception d'applications avec l'IA »
- Texte des portes : Comment je travaille « Du besoin du client au code fait par l'IA » ; Expérience pro « Elao_, Freelance, Abbeal, Pentalog/Soluti, Artprice » ; Projets « 27 au total » avec quelques noms réels

### Système (polemil.dev Design System)
- Couleurs : en-tête et bloc de profil #fdba74, encre #1c1917 ; portes #312e81, #e9594f et #17506b ; petits blocs #fafaf9 et #1c1917 ; dans la porte Comment je travaille, #818cf8 pour l'étape de l'IA et #d6d3d1 pour l'étape partagée, comme sur cette page
- Typo : titres, noms et grands nombres `--font-archivo` ; texte `--font-rubikreg` en 16 à 18 px ; étiquettes, menu et liens `--font-rubikbold` ; logo `--font-bukhari`
- Forme : aplats collés bord à bord, angles droits, ni ombre ni filet décoratif ; couleurs en valeurs littérales, comme src/styles/_blocks.scss : le design system n'a pas encore ces jetons
- Grille : 1440×780, en-tête de 72 px puis 708 px, trois portes de tailles nettement différentes ; 390 px, le profil d'abord, puis les portes emboîtées, marges 20 px
- Image : aucune

### Animation d'entrée
- L'orange entre par le côté que donne l'ordre du menu, puis les trois portes s'ouvrent l'une après l'autre depuis le bloc de profil, dans l'ordre du menu. Sur mobile, les blocs arrivent des bords. Sans mouvement si le système le demande.

### Composants
- Aucun composant importé : l'en-tête à blocs n'est pas dans `App Components` ; il est dessiné dans l'écran, comme sur les pages Blocs du canvas

### États
- Profile : page complète, focus visible ; ni chargement, ni erreur, ni vide (contenu statique)

### Barre qualité
- Paires mesurées : #1c1917 sur #fdba74 10,37 ; #fafaf9 sur #312e81 10,94 ; #1c1917 sur #e9594f 5,00 ; #fafaf9 sur #17506b 8,39 ; #1c1917 sur #fafaf9 16,74
- PROJ : un seul h1 (le nom), focus de 3 px, cibles de 44 px sur mobile, aucun débordement à 390 px, chaque porte a un titre et une flèche

### Écrans

- Profile → `ProfileP3ProfileDesktop.dc.html`, 1440×780, « Piste 3 — desktop — / — Les trois portes · Profile »
- Profile → `ProfileP3ProfileMobile.dc.html`, 390×1334, « Piste 3 — mobile — / — Les trois portes · Profile »

## Piste 4 — La fiche

**Source** — suggest, 2026-12-23
**Logique** — sert « Juger le niveau : années de front-end, langues, diplôme » : le recruteur trouve tous les faits d'un CV sans quitter la page.
**Pôles** — Image : données, Couleur : palette riche, Densité : dense, Suite de la visite : liens dans les faits
**Geste signature** — « 9 ans » en chiffres géants, plus grands que le nom, entourés des faits.
**Compromis** — plus à lire, et un ton plus proche d'un CV que d'une rencontre. Le nouveau métier ressort moins que l'expérience.

### Problème à résoudre
- Point dur : dire qui, quel métier et quel niveau en quelques secondes, et mener à trois pages.
- Réponse de la piste : tous les faits sont là, classés par la taille : les années, le métier, le poste, puis stack, langues et diplôme ; le CV a un grand bloc.
- Objectifs : OBJ-1 Profile → nom et intitulé dans le bloc principal, poste Elao_ avec ses missions ; OBJ-2 Profile → « 9 ans », langues, diplôme et stack ; OBJ-3 Profile → grand bloc CV ; OBJ-4 Profile → GitHub et LinkedIn ; OBJ-5 Profile → Expérience pro dans le bloc du poste, Comment je travaille dans celui de la méthode, Projets dans celui des 27 projets.
- Contre-exemples évités : tableau de bord de chiffres, bandes empilées, fond beige.

### Intitulé proposé
- Titre : « Lead front-end, conception et pilotage de l'IA »
- Texte : « Je sais quoi demander à l'IA et je vois quand son code est mauvais. » (déjà dans content/pages/workflow.yml)

### Système (polemil.dev Design System)
- Couleurs : en-tête et bloc principal #facc15, encre #1c1917 ; blocs #312e81, #e9594f, #17506b pour les liens vers ces pages ; #1c1917, #fafaf9 et #d6d3d1 pour les faits
- Pourquoi le jaune : l'orange est proche du rouge d'Expérience pro et marque déjà les étapes de l'IA sur Comment je travaille
- Typo : titres, noms et grands nombres `--font-archivo` ; texte `--font-rubikreg` en 16 à 18 px ; étiquettes, menu et liens `--font-rubikbold` ; logo `--font-bukhari`
- Forme : aplats collés bord à bord, angles droits, ni ombre ni filet décoratif ; couleurs en valeurs littérales, comme src/styles/_blocks.scss : le design system n'a pas encore ces jetons
- Grille : 1440×780, en-tête de 72 px puis 708 px, huit à dix blocs de tailles inégales ; 390 px, blocs emboîtés sur deux colonnes inégales, marges 20 px
- Image : aucune

### Animation d'entrée
- Le jaune entre par le côté que donne l'ordre du menu, puis « 9 » se pose en premier et les faits s'emboîtent autour, du plus grand au plus petit. Le nombre ne défile pas. Sur mobile, les blocs arrivent des bords. Sans mouvement si le système le demande.

### Composants
- Aucun composant importé : l'en-tête à blocs n'est pas dans `App Components` ; il est dessiné dans l'écran, comme sur les pages Blocs du canvas

### États
- Profile : page complète, focus visible ; ni chargement, ni erreur, ni vide (contenu statique)

### Barre qualité
- Paires mesurées : #1c1917 sur #facc15 11,42 ; #1c1917 sur #d6d3d1 11,74 ; #fafaf9 sur #312e81 10,94 ; #1c1917 sur #e9594f 5,00 ; #fafaf9 sur #17506b 8,39
- PROJ : un seul h1 (le nom), focus de 3 px, cibles de 44 px sur mobile, texte de 16 px au moins, aucun débordement à 390 px

### Écrans

- Profile → `ProfileP4ProfileDesktop.dc.html`, 1440×780, « Piste 4 — desktop — / — La fiche · Profile »
- Profile → `ProfileP4ProfileMobile.dc.html`, 390×1292, « Piste 4 — mobile — / — La fiche · Profile »
