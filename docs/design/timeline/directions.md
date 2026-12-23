# timeline — pistes

| Axe | Piste 1 — Le poste en grand | Piste 2 — La frise à l'échelle | Piste 3 — Le sommaire | Piste 4 — La fiche CV |
|---|---|---|---|---|
| Interaction — Parcours | Linéaire | Spatial | Linéaire | Linéaire |
| Interaction — Détail des postes | Tout ouvert | Tout ouvert | Un poste à la fois | Tout ouvert |
| Densité | Aéré | Aéré | Aéré | Dense |
| Structure | Éditoriale | Systématique | Systématique | Systématique |
| Priorité | Contenu | Contenu | Action | Contenu |
| Résout le point dur… | la taille du titre dit l'importance : le poste actuel est immense, les autres décroissent | la durée réelle fixe la longueur, le texte vit à côté | sept lignes égales, un seul détail affiché, le poste actuel d'abord | un tableau aux colonnes fixes, où une ligne prend la hauteur de son contenu |
| Sert la réponse… | « Repérer le poste actuel » | « Lire le parcours du plus récent au plus ancien » | « Prendre contact » et « Mobile et desktop » | « Recruteur… comme un CV en moins d'une minute » |

Axes différents par paire : 1/2 : 2, 1/3 : 3, 1/4 : 2, 2/3 : 3, 2/4 : 2, 3/4 : 3 — toutes ≥ 2.

## Piste 1 — Le poste en grand

**Source** — suggest, 2026-12-23
**Logique** — sert « Repérer le poste actuel » et la densité « Aéré » : la page répond à une seule question, où en est-il aujourd'hui, puis déroule le passé.
**Pôles** — Parcours : linéaire · Détail : tout ouvert · Densité : aéré · Structure : éditoriale · Priorité : contenu
**Geste signature** — l'intitulé du poste actuel au plus grand pas de l'échelle, posé à même l'indigo ; chaque poste plus ancien est écrit un cran plus petit, jusqu'aux diplômes
**Compromis** — la page la plus longue : les diplômes demandent de défiler, et les postes anciens paraissent moins importants

### Problème à résoudre
- Point dur : 5 postes au contenu très inégal (3 longues missions chez Elao_, aucune en freelance) et 2 diplômes sur une page, le poste actuel devant dominer
- Réponse de la piste : pas de cartes : la hiérarchie vient de la taille des lettres. Elao_ occupe tout le premier écran avec ses missions, le freelance tient en deux lignes sans laisser de trou
- Objectifs :
  - OBJ-1 : premier écran : « Lead développeur front-end », « Elao_ », « Depuis octobre 2024 », durée
  - OBJ-2 : rangées suivantes, dans l'ordre, dates et durée toujours à la même place
  - OBJ-3 : missions ouvertes sous chaque intitulé ; celles d'Elao_ en trois blocs
  - OBJ-4 : fin de page, titre « Diplômes », deux entrées
  - OBJ-5 : « M'embaucher » dans le premier écran et en fin de page
- Contre-exemples évités : cartes blanches identiques, étapes fermées pâles, frise qui commence en 2017 et cache le poste actuel

### Système (polemil.dev Design System)
- Couleurs : fond de page indigo-400, texte stone-800, une seule surface sombre stone-800 au plus ; les couleurs de l'app sont celles de Tailwind et n'ont pas de jeton
- États : aucun jeton de succès ou d'erreur nécessaire
- Typo : titres `--font-archivo`, noms et étiquettes `--font-rubikbold`, texte `--font-rubikreg` ; `--font-bukhari` pour le logo seul. Le système n'a pas de jeton de taille : échelle Tailwind de l'app (14, 16, 18, 20, 24, 30, 36, 48, 60, 72, 96 px)
- Espacement : pas de 4 px (Tailwind), aucun jeton dans le système
- Forme : angles vifs, filets et cadre en tirets de DashBorder ; pas d'ombre sauf celle du bouton
- Grille : asymétrique, marges de 115 px à 1440, une colonne de dates étroite et une large ; une colonne à 390 px, marges de 24 px
- Image : aucune

### Composants
- DashBorder (`App Components`, Atoms) — `weight`, `dash-offset` : le cadre en tirets
- Header, Button — variantes de piste `TimelineP1Header.dc.html` et `TimelineP1Button.dc.html`, identiques dans les 4 pistes : Tabs cache un onglet sur mobile et n'est pas un `<nav>`, LanguageSwitcher manque dans App Components, et Button est un `<button>` alors que « M'embaucher » mène à une page

### États
- JobsAndEducations : arrivée ; poste sans mission (Freelance) en deux lignes, avec `[date de fin]`

### Barre qualité
- Paires mesurées (`contrast.py --tokens-json`) : texte sur page 5,09 ; papier sur stone-800 14,52
- PROJ-1 (accessibilité) : contrastes ci-dessus, contour de focus de 3 px, cibles de 44 px sur mobile, `<button>` et `<a href>` seulement
- PROJ-2 (aucun texte en dur) : chaque texte affiché vient de `content/` ou deviendra une clé de `content/pages/timeline.yml`

### Écrans
- JobsAndEducations → `TimelineP1JobsAndEducationsDesktop.dc.html`, 1440×2448, « Piste 1 — desktop — /timeline — Le poste en grand · JobsAndEducations »
- JobsAndEducations → `TimelineP1JobsAndEducationsMobile.dc.html`, 390×3164, « Piste 1 — mobile — /timeline — Le poste en grand · JobsAndEducations »

## Piste 2 — La frise à l'échelle

**Source** — suggest, 2026-12-23
**Logique** — sert « Lire le parcours du plus récent au plus ancien » : garde l'idée de frise du site et répare ce qui la rend illisible.
**Pôles** — Parcours : spatial · Détail : tout ouvert · Densité : aéré · Structure : systématique · Priorité : contenu
**Geste signature** — une bande continue où un mois a toujours la même longueur, d'aujourd'hui à 2015 : on voit d'un coup d'œil les durées et les trous
**Compromis** — la page dépend de dates exactes ; la fin inconnue du freelance se voit ; sur mobile, l'échelle passe à la verticale et devient plus discrète

### Problème à résoudre
- Point dur : 5 postes au contenu très inégal (3 longues missions chez Elao_, aucune en freelance) et 2 diplômes sur une page, le poste actuel devant dominer
- Réponse de la piste : la bande entière tient dans la largeur, aujourd'hui à gauche ; sous elle, le texte a sa propre largeur, reliée à son segment. Un long poste n'a pas besoin d'un long texte, et inversement
- Objectifs :
  - OBJ-1 : premier segment à gauche, le plus contrasté ; intitulé, entreprise et date juste dessous, au-dessus de 900 px
  - OBJ-2 : segments ordonnés d'aujourd'hui à 2015, années graduées, sans défilement horizontal
  - OBJ-3 : missions dans la colonne reliée au segment, Elao_ plus large
  - OBJ-4 : deux segments d'un autre traitement, regroupés sous le titre « Diplômes »
  - OBJ-5 : « M'embaucher » avant aujourd'hui, à l'endroit où commencerait le poste suivant, et en fin de page sur mobile
- Contre-exemples évités : cartes blanches identiques, étapes fermées pâles, frise qui commence en 2017 et cache le poste actuel ; barre de défilement décorative

### Système (polemil.dev Design System)
- Couleurs : fond indigo-400 ; segments stone-800, indigo-900, indigo-800 et indigo-700, papier stone-50 pour le poste actuel ; texte stone-800 sur la page
- États : aucun jeton de succès ou d'erreur nécessaire
- Typo : titres `--font-archivo`, noms et étiquettes `--font-rubikbold`, texte `--font-rubikreg` ; `--font-bukhari` pour le logo seul. Le système n'a pas de jeton de taille : échelle Tailwind de l'app (14, 16, 18, 20, 24, 30, 36, 48, 60, 72, 96 px)
- Espacement : pas de 4 px (Tailwind), aucun jeton dans le système
- Forme : bande à angles vifs ; hachures ou tirets pour la durée inconnue du freelance, en plus de l'étiquette ; liaisons en filet
- Grille : bande sur toute la largeur utile de 1210 px, janvier 2015 à décembre 2026 ; colonnes inégales dessous ; à 390 px, axe vertical à gauche et texte à droite
- Image : aucune

### Composants
- DashBorder (`App Components`, Atoms) — `weight` : le cadre en tirets
- Header, Button — variantes de piste `TimelineP2Header.dc.html` et `TimelineP2Button.dc.html`, identiques dans les 4 pistes : Tabs cache un onglet sur mobile et n'est pas un `<nav>`, LanguageSwitcher manque dans App Components, et Button est un `<button>` alors que « M'embaucher » mène à une page

### États
- JobsAndEducations : arrivée ; segment à fin inconnue (Freelance), marqué par des tirets et par `[date de fin]`

### Barre qualité
- Paires mesurées (`contrast.py --tokens-json`) : texte sur page 5,09 ; papier sur indigo-900 10,94, sur indigo-800 9,51, sur indigo-700 7,57 ; texte sur papier 14,52
- PROJ-1 (accessibilité) : contrastes ci-dessus, contour de focus de 3 px, cibles de 44 px sur mobile, `<button>` et `<a href>` seulement
- PROJ-2 (aucun texte en dur) : chaque texte affiché vient de `content/` ou deviendra une clé de `content/pages/timeline.yml`

### Écrans
- JobsAndEducations → `TimelineP2JobsAndEducationsDesktop.dc.html`, 1440×1312, « Piste 2 — desktop — /timeline — La frise à l'échelle · JobsAndEducations »
- JobsAndEducations → `TimelineP2JobsAndEducationsMobile.dc.html`, 390×3145, « Piste 2 — mobile — /timeline — La frise à l'échelle · JobsAndEducations »

## Piste 3 — Le sommaire

**Source** — suggest, 2026-12-23
**Logique** — sert « Prendre contact » et « Mobile et desktop » : tout le parcours se lit dans une liste courte, le détail et le contact restent côte à côte.
**Pôles** — Parcours : linéaire · Détail : un poste à la fois · Densité : aéré · Structure : systématique · Priorité : action
**Geste signature** — la ligne choisie du sommaire s'ouvre dans la fiche, comme un onglet de classeur : la ligne et la fiche ne font qu'une surface
**Compromis** — lire toutes les missions demande un geste par poste ; un recruteur pressé ne verra que celles d'Elao_

### Problème à résoudre
- Point dur : 5 postes au contenu très inégal (3 longues missions chez Elao_, aucune en freelance) et 2 diplômes sur une page, le poste actuel devant dominer
- Réponse de la piste : les 7 étapes ont le même poids dans la liste (dates, intitulé, entreprise, durée) ; une seule fiche montre le contenu, et sa hauteur s'adapte. Le poste actuel est ouvert à l'arrivée
- Objectifs :
  - OBJ-1 : fiche ouverte sur Elao_ à l'arrivée
  - OBJ-2 : liste complète visible au-dessus de 900 px, du plus récent au plus ancien, avec dates et durées
  - OBJ-3 : un bouton par poste, la fiche change à côté (ordinateur) ou dessous (mobile, accordéon)
  - OBJ-4 : deux lignes en bas de la liste, sous le titre « Diplômes »
  - OBJ-5 : « M'embaucher » attaché à la fiche, visible quel que soit le poste choisi
- Contre-exemples évités : cartes blanches identiques, étapes fermées pâles, frise qui commence en 2017 et cache le poste actuel ; croix de fermeture, inutile ici

### Système (polemil.dev Design System)
- Couleurs : fond indigo-400 ; fiche stone-50, texte stone-800, accents indigo-700 ; liste posée sur la page ou sur indigo-900
- États : aucun jeton de succès ou d'erreur nécessaire
- Typo : titres `--font-archivo`, noms et étiquettes `--font-rubikbold`, texte `--font-rubikreg` ; `--font-bukhari` pour le logo seul. Le système n'a pas de jeton de taille : échelle Tailwind de l'app (14, 16, 18, 20, 24, 30, 36, 48, 60, 72, 96 px)
- Espacement : pas de 4 px (Tailwind), aucun jeton dans le système
- Forme : fiche à angles vifs, bord épais décalé comme les boutons ; ligne active reconnaissable par la forme et le graissage, pas par la couleur seule
- Grille : liste d'environ 480 px et fiche d'environ 730 px à 1440 ; accordéon sur une colonne à 390 px
- Image : aucune

### Composants
- DashBorder (`App Components`, Atoms) — `weight` : le cadre en tirets
- Header, Button — variantes de piste `TimelineP3Header.dc.html` et `TimelineP3Button.dc.html`, identiques dans les 4 pistes : Tabs cache un onglet sur mobile et n'est pas un `<nav>`, LanguageSwitcher manque dans App Components, et Button est un `<button>` alors que « M'embaucher » mène à une page

### États
- JobsAndEducations : arrivée, Elao_ ouvert ; un clic ouvre un autre poste (état réel de la maquette) ; poste sans mission (Freelance) : la fiche montre le récit et les dates, rien d'autre
- Focus : contour de 3 px visible sur les lignes

### Barre qualité
- Paires mesurées (`contrast.py --tokens-json`) : texte sur page 5,09 ; texte sur papier 14,52 ; indigo-700 sur papier 7,57 ; papier sur indigo-900 10,94
- PROJ-1 (accessibilité) : contrastes ci-dessus, contour de focus de 3 px, cibles de 44 px sur mobile, `<button>` et `<a href>` seulement
- PROJ-2 (aucun texte en dur) : chaque texte affiché vient de `content/` ou deviendra une clé de `content/pages/timeline.yml`

### Écrans
- JobsAndEducations → `TimelineP3JobsAndEducationsDesktop.dc.html`, 1440×900, « Piste 3 — desktop — /timeline — Le sommaire · JobsAndEducations »
- JobsAndEducations → `TimelineP3JobsAndEducationsMobile.dc.html`, 390×1892, « Piste 3 — mobile — /timeline — Le sommaire · JobsAndEducations »

## Piste 4 — La fiche CV

**Source** — suggest, 2026-12-23
**Logique** — sert « comme un CV en moins d'une minute » et la densité « Dense » : la page est le document que le recruteur connaît déjà.
**Pôles** — Parcours : linéaire · Détail : tout ouvert · Densité : dense · Structure : systématique · Priorité : contenu
**Geste signature** — une seule grande feuille posée sur l'indigo, cadre en tirets et épaisseur décalée comme les boutons : tout le parcours se lit d'un bloc et s'imprime tel quel
**Compromis** — la moins spectaculaire ; beaucoup de texte d'un coup, et sur mobile la feuille devient longue

### Problème à résoudre
- Point dur : 5 postes au contenu très inégal (3 longues missions chez Elao_, aucune en freelance) et 2 diplômes sur une page, le poste actuel devant dominer
- Réponse de la piste : un tableau à colonnes fixes (dates et durée, poste et entreprise, missions, projets) : l'œil descend une colonne ou lit une ligne. La ligne d'Elao_ est haute, celle du freelance basse, et c'est normal dans un CV
- Objectifs :
  - OBJ-1 : première ligne de la feuille, intitulé plus grand que les autres, au-dessus de 900 px
  - OBJ-2 : une ligne par poste, dates et durées alignées dans la même colonne
  - OBJ-3 : missions en liste dans leur colonne, projets rattachés à côté
  - OBJ-4 : second tableau sous le titre « Diplômes », dans les mêmes colonnes
  - OBJ-5 : « M'embaucher » dans l'en-tête de la feuille, et en bas sur mobile
- Contre-exemples évités : cartes blanches identiques, étapes fermées pâles, frise qui commence en 2017 et cache le poste actuel ; mur de texte sans repère

### Système (polemil.dev Design System)
- Couleurs : fond indigo-400 ; feuille stone-50, texte stone-800, texte secondaire stone-600, dates indigo-700, filets stone-800
- États : aucun jeton de succès ou d'erreur nécessaire
- Typo : titres `--font-archivo`, noms et étiquettes `--font-rubikbold`, texte `--font-rubikreg` ; `--font-bukhari` pour le logo seul. Le système n'a pas de jeton de taille : échelle Tailwind de l'app (14, 16, 18, 20, 24, 30, 36, 48, 60, 72, 96 px)
- Espacement : pas de 4 px (Tailwind), aucun jeton dans le système
- Forme : angles vifs, bord inférieur et droit épais, cadre en tirets de DashBorder à l'intérieur ; filets fins entre les lignes
- Grille : feuille de 1210 px, 4 colonnes ; à 390 px, une colonne, feuille presque bord à bord
- Image : aucune

### Composants
- DashBorder (`App Components`, Atoms) — `weight` : le cadre en tirets de la feuille
- Header, Button — variantes de piste `TimelineP4Header.dc.html` et `TimelineP4Button.dc.html`, identiques dans les 4 pistes : Tabs cache un onglet sur mobile et n'est pas un `<nav>`, LanguageSwitcher manque dans App Components, et Button est un `<button>` alors que « M'embaucher » mène à une page

### États
- JobsAndEducations : arrivée ; ligne sans mission (Freelance), basse, avec son récit

### Barre qualité
- Paires mesurées (`contrast.py --tokens-json`) : texte sur papier 14,52 ; stone-600 sur papier 7,30 ; indigo-700 sur papier 7,57 ; texte sur page 5,09
- PROJ-1 (accessibilité) : contrastes ci-dessus, contour de focus de 3 px, cibles de 44 px sur mobile, `<button>` et `<a href>` seulement
- PROJ-2 (aucun texte en dur) : chaque texte affiché vient de `content/` ou deviendra une clé de `content/pages/timeline.yml`

### Écrans
- JobsAndEducations → `TimelineP4JobsAndEducationsDesktop.dc.html`, 1440×1192, « Piste 4 — desktop — /timeline — La fiche CV · JobsAndEducations »
- JobsAndEducations → `TimelineP4JobsAndEducationsMobile.dc.html`, 390×2897, « Piste 4 — mobile — /timeline — La fiche CV · JobsAndEducations »

## Écarts entre les specs et le dessin
- Piste 1 : l'intitulé du poste actuel fait 125,7 px, hors de l'échelle de l'app, pour remplir la largeur de 1210 px. Les projets rattachés ne sont pas affichés.
- Piste 2 : diplômes au-dessus de la bande sur ordinateur, avec `--color-beige-300`. Colonnes des postes passés étroites (120 à 206 px).
- Piste 3 : la fiche commence à la hauteur du titre de page pour tenir en 900 px. Le récit d'Elao_ et les projets rattachés ne sont pas affichés.
- Piste 4 : missions et projets en 14 px sur 20 sur ordinateur ; en 16 sur 24 la page montait à 1412 px.
