# projects — pistes

| Axe | Piste 1 — Vitrine à sommaire | Piste 2 — Registre | Piste 3 — Quatre territoires | Piste 4 — Mur d'images |
|---|---|---|---|---|
| Température | Chaud | Chaud | Chaud | Froid |
| Couleur | Monochrome | Monochrome | Palette riche | Monochrome |
| Structure | Systématique | Systématique | Éditoriale | Éditoriale |
| Image | Image | Données | Données | Image |
| Interaction — Vue d'ensemble | Un à la fois | Tout d'un coup | Tout d'un coup | Tout d'un coup |
| Interaction — Ouverture | Page dédiée | Sur place | Page dédiée | Page dédiée |
| Résout le point dur… | un projet en vitrine, les 27 noms à côté | une ligne par projet, qui se déplie | une carte où la surface dit le nombre | on reconnaît le projet à son image |
| Sert la réponse… | « Recruteur qui survole », proche du site actuel | « Développeur qui vérifie le niveau technique » | « 27 projets très différents dans une seule liste » | « Voir lesquels comptent » |

Axes différents par paire : 1/2 : 3, 1/3 : 4, 1/4 : 3, 2/3 : 3, 2/4 : 4, 3/4 : 3 — toutes ≥ 2.

## Piste 1 — Vitrine à sommaire

**Source** — suggest, 2026-12-23
**Logique** — sert le recruteur qui survole et reste la plus proche du site actuel : un projet mis en avant comme aujourd'hui, avec le sommaire qui manquait.
**Pôles** — Température : chaud, Couleur : monochrome, Structure : systématique, Image : image, Vue d'ensemble : un à la fois, Ouverture : page dédiée
**Geste signature** — le cadre en pointillé du site, agrandi, qui tient le projet choisi pendant que les 27 noms restent lisibles à côté.
**Compromis** — un seul projet se voit vraiment à la fois ; les autres ne sont que des noms. Au doigt, il n'y a pas de survol : toucher un nom ouvre le projet, et la vitrine ne change qu'avec la famille.

### Problème à résoudre
- Point dur : 27 projets très différents défilent un par un, sans total.
- Réponse de la piste : garder un projet en vitrine et rendre la suite visible ; survoler un nom ou l'atteindre au clavier change la vitrine, le choisir ouvre la page du projet.
- Objectifs : OBJ-1 Projects → « 27 » en grand, Miooz en vitrine et la famille clients en tête ; OBJ-2 Projects → sommaire en quatre familles comptées, chaque nom est un lien ; OBJ-3 Projet → les faits avant le texte ; OBJ-4 Projet → bouton « Voir le site » près du titre ; OBJ-5 Projet → précédent et suivant nommés, « Tous les projets ».
- Contre-exemples évités : le défilé sans repère de la page actuelle, la grille de cartes identiques.

### Système (polemil.dev Design System)
- Couleurs : fond `--color-purplish-800`, texte #fafaf9, accent `--color-beige-300`, filets `--color-purplish-400`
- Typo : titres `--font-archivo`, texte `--font-rubikreg`, étiquettes `--font-rubikbold`, nombre 27 et logo `--font-bukhari`
- Forme : pointillé 4 px, boutons à ombre décalée du composant Button, angles à 8 px sur le cadre seulement
- Grille : trois colonnes à 1440 (noms, cadre, noms), un pointillé relie le nom au cadre, marges 115 px ; une colonne à 390, marges 24 px
- Image : l'image réelle du projet, dans le cadre en pointillé

### Composants
- Logo (Atoms) — importé
- « Voir le site » et « Ouvrir » — liens propres à la piste, à l'apparence de Button, parce que Button rend un `<button>` sans adresse
- Tabs — variante de piste, parce que Tabs n'est ni une liste de liens dans `<nav>` ni marqué `aria-current`

### États
- Projects : Miooz en vitrine ; vitrine sans image (Cockpit 360)
- Projet : complet (Concertations Make.org) ; sans image ni lien (Cockpit 360)

### Barre qualité
- Paires mesurées : #fafaf9 sur fond 7,34 ; beige sur fond 5,61 ; encre sur beige 11,10
- PROJ : focus de 3 px beige, un seul h1, cibles de 44 px sur mobile, aucun débordement à 390 px

### Écrans

- Tabs → `ProjectsP1Tabs.dc.html`, 1440 de large, « Piste 1 — Vitrine à sommaire · Tabs »
- Projects → `ProjectsP1ProjectsDesktop.dc.html`, 1440 de large, « Piste 1 — desktop — /projects — Vitrine à sommaire · Projects »
- Projects → `ProjectsP1ProjectsMobile.dc.html`, 390 de large, « Piste 1 — mobile — /projects — Vitrine à sommaire · Projects »
- Projet → `ProjectsP1ProjetDesktop.dc.html`, 1440 de large, « Piste 1 — desktop — Vitrine à sommaire · Projet »
- Projet → `ProjectsP1ProjetMobile.dc.html`, 390 de large, « Piste 1 — mobile — Vitrine à sommaire · Projet »

## Piste 2 — Registre

**Source** — suggest, 2026-12-23
**Logique** — sert le développeur qui vérifie le niveau technique : tout se compare ligne à ligne, technologies comprises.
**Pôles** — Température : chaud, Couleur : monochrome, Structure : systématique, Image : données, Vue d'ensemble : tout d'un coup, Ouverture : sur place
**Geste signature** — la ligne qui s'ouvre au milieu du registre et devient une page complète, ses voisines toujours visibles.
**Compromis** — peu d'images : le premier regard est sobre, et la page demande de lire. Sans page dédiée, partager un projet demande une ancre dans l'adresse.

### Problème à résoudre
- Point dur : 27 projets très différents dans une seule liste, sans repère.
- Réponse de la piste : un registre continu, une ligne par projet, trié par famille ; ouvrir déplie la ligne sans quitter la liste.
- Objectifs : OBJ-1 Projects → « 27 projets » en tête, les clients récents sur les premières lignes ; OBJ-2 Projects → filtre par famille avec son nombre ; OBJ-3 Projet → la ligne dépliée donne cadre, rôle, dates, statut, technologies puis le texte ; OBJ-4 Projet → lien nommé dans la ligne dépliée ; OBJ-5 Projet → les lignes voisines sont là, « Refermer » ramène à la liste.
- Contre-exemples évités : le tableau de bord générique, le défilé un par un.

### Système (polemil.dev Design System)
- Couleurs : fond `--color-beige-300`, texte #292524, accent `--color-purplish-800`, texte second `--color-khaki-900`
- Typo : `--font-rubikbold` et `--font-rubikreg` ; `--font-archivo` pour le titre de page et le nom du projet ouvert
- Forme : points de conduite entre le nom et ses colonnes, filets d'encre de 1 et 2 px, angles droits, pas d'ombre ; la ligne ouverte est un feuillet #fafaf9
- Grille : colonnes alignées sur toute la hauteur à 1440, marges 64 px ; une colonne à 390, marges 20 px
- Image : aucune dans la liste ; l'image du projet dans la ligne dépliée seulement

### Composants
- Logo (Atoms) — importé
- « Voir le site » — lien propre à la piste, parce que Button rend un `<button>` sans adresse
- Tabs — variante de piste, même raison que la piste 1

### États
- Projects : tous les projets ; famille « Hors code » filtrée
- Projet : ligne dépliée complète (Concertations Make.org) ; ligne dépliée sans image ni lien (Cockpit 360)

### Barre qualité
- Paires mesurées : encre sur fond 11,10 ; accent sur fond 5,61 ; second sur fond 5,32 ; #fafaf9 sur accent 7,34
- PROJ : focus de 3 px encre, un seul h1, cibles de 44 px sur mobile, aucun débordement à 390 px

### Écrans

- Tabs → `ProjectsP2Tabs.dc.html`, 1440 de large, « Piste 2 — Registre · Tabs »
- Projects → `ProjectsP2ProjectsDesktop.dc.html`, 1440 de large, « Piste 2 — desktop — /projects — Registre · Projects »
- Projects → `ProjectsP2ProjectsMobile.dc.html`, 390 de large, « Piste 2 — mobile — /projects — Registre · Projects »
- Projet → `ProjectsP2ProjetDesktop.dc.html`, 1440 de large, « Piste 2 — desktop — Registre · Projet »
- Projet → `ProjectsP2ProjetMobile.dc.html`, 390 de large, « Piste 2 — mobile — Registre · Projet »

## Piste 3 — Quatre territoires

**Source** — suggest, 2026-12-23
**Logique** — sert la variété des 27 projets : chaque famille a sa couleur et sa place, et la surface dit le nombre.
**Pôles** — Température : chaud, Couleur : palette riche, Structure : éditoriale, Image : données, Vue d'ensemble : tout d'un coup, Ouverture : page dédiée
**Geste signature** — une carte de quatre aplats collés bord à bord, écrite en très grands noms de projets ; ouvrir un projet inonde l'écran de la couleur de sa famille.
**Compromis** — aucune image avant l'ouverture ; les quatre couleurs doivent s'accorder avec le reste du site refondu.

### Problème à résoudre
- Point dur : applications clientes, romans et musique se mélangent dans une seule liste.
- Réponse de la piste : séparer par le lieu et la couleur ; tous les noms sont écrits dans leur territoire, les plus importants en plus grand.
- Objectifs : OBJ-1 Projects → 27 noms et le total dans le premier écran à 1440, les clients d'Elao en plus grand ; OBJ-2 Projects → un territoire par famille, avec son nombre, qui s'agrandit ; sur mobile, quatre liens mènent à chaque territoire ; OBJ-3 Projet → une colonne de faits à côté du titre géant ; OBJ-4 Projet → bouton plein près des faits ; OBJ-5 Projet → les noms de la même famille en marge, « Tous les projets ».
- Contre-exemples évités : la grille de cartes identiques, les pastilles de couleur sans rôle.

### Système (polemil.dev Design System)
- Couleurs : clients `--color-purplish-800` (texte #fafaf9), perso `--color-greenish-400` (texte #292524), articles `--color-beige-300` (texte #292524), hors code `--color-khaki-900` (texte #fafaf9) ; un bloc #292524 porte le total et le retour
- Typo : `--font-archivo` à très grande échelle pour les noms, `--font-rubikreg` pour le reste
- Forme : aplats, angles droits, ni filet ni ombre
- Grille : asymétrique, sans gouttière entre les territoires, du bord au bord
- Image : aucune sur Projects ; une grande image sur Projet

### Composants
- Logo (Atoms) — importé
- « Voir le site » — lien propre à la piste, parce que Button rend un `<button>` sans adresse
- Tabs — variante de piste, même raison que la piste 1

### États
- Projects : carte entière ; un territoire atteint (« Hors code » agrandi)
- Projet : complet (Concertations Make.org) ; sans image ni lien (Cockpit 360)

### Barre qualité
- Paires mesurées : 7,34 (clients), 5,84 (perso), 11,10 (articles), 6,96 (hors code)
- PROJ : la famille est toujours écrite, jamais dite par la seule couleur ; focus de 3 px, un seul h1, cibles de 44 px sur mobile, aucun débordement à 390 px

### Écrans

- Tabs → `ProjectsP3Tabs.dc.html`, 1440 de large, « Piste 3 — Quatre territoires · Tabs »
- Projects → `ProjectsP3ProjectsDesktop.dc.html`, 1440 de large, « Piste 3 — desktop — /projects — Quatre territoires · Projects »
- Projects → `ProjectsP3ProjectsMobile.dc.html`, 390 de large, « Piste 3 — mobile — /projects — Quatre territoires · Projects »
- Projet → `ProjectsP3ProjetDesktop.dc.html`, 1440 de large, « Piste 3 — desktop — Quatre territoires · Projet »
- Projet → `ProjectsP3ProjetMobile.dc.html`, 390 de large, « Piste 3 — mobile — Quatre territoires · Projet »

## Piste 4 — Mur d'images

**Source** — suggest, 2026-12-23
**Logique** — sert « voir lesquels comptent » : les projets clients récents occupent les plus grandes images, le reste se reconnaît d'un regard.
**Pôles** — Température : froid, Couleur : monochrome, Structure : éditoriale, Image : image, Vue d'ensemble : tout d'un coup, Ouverture : page dédiée
**Geste signature** — un mur d'images de tailles très inégales sur fond vert sauge, où un projet sans image devient un grand mot.
**Compromis** — dépend d'images de qualité inégale (captures, logos, photos de banque) ; 27 images à charger ; dates et technologies n'arrivent qu'à l'ouverture.

### Problème à résoudre
- Point dur : 27 projets que rien ne distingue tant qu'on ne les a pas ouverts.
- Réponse de la piste : tout montrer par l'image, à une taille qui dit l'importance, chaque image légendée en permanence.
- Objectifs : OBJ-1 Projects → « 27 projets » et les clients d'Elao en grand dans le premier écran ; OBJ-2 Projects → filtre par famille avec son nombre ; OBJ-3 Projet → image en tête, faits juste dessous ; OBJ-4 Projet → bouton « Voir le site » sur la ligne du titre ; OBJ-5 Projet → voisins en images nommées, « Tous les projets ».
- Contre-exemples évités : la grille de cartes identiques, les légendes au survol seulement.

### Système (polemil.dev Design System)
- Couleurs : fond `--color-greenish-400`, texte et commandes #292524, texte sur commande #fafaf9 ; `--color-khaki-400` pour les tuiles sans image
- Typo : `--font-archivo` pour les titres et les tuiles sans image, `--font-rubikbold` pour les légendes, `--font-rubikreg` pour le texte
- Forme : images à angles droits, sans cadre ni ombre
- Grille : 12 colonnes à 1440, marges 40 px, tailles inégales ; deux colonnes à 390, marges 16 px
- Image : images réelles, recadrées ; jamais de texte posé dessus

### Composants
- Logo (Atoms) — importé
- « Voir le site » — lien propre à la piste, parce que Button rend un `<button>` sans adresse
- Tabs — variante de piste, même raison que la piste 1

### États
- Projects : tous les projets ; famille « Hors code » filtrée
- Projet : complet (Concertations Make.org) ; sans image ni lien (Cockpit 360)

### Barre qualité
- Paires mesurées : encre sur fond 5,84 ; encre sur kaki 8,29 ; #fafaf9 sur encre 14 et plus
- PROJ : focus de 3 px encre, un seul h1, cibles de 44 px sur mobile, aucun débordement à 390 px

### Écrans

- Tabs → `ProjectsP4Tabs.dc.html`, 1440 de large, « Piste 4 — Mur d'images · Tabs »
- Projects → `ProjectsP4ProjectsDesktop.dc.html`, 1440 de large, « Piste 4 — desktop — /projects — Mur d'images · Projects »
- Projects → `ProjectsP4ProjectsMobile.dc.html`, 390 de large, « Piste 4 — mobile — /projects — Mur d'images · Projects »
- Projet → `ProjectsP4ProjetDesktop.dc.html`, 1440 de large, « Piste 4 — desktop — Mur d'images · Projet »
- Projet → `ProjectsP4ProjetMobile.dc.html`, 390 de large, « Piste 4 — mobile — Mur d'images · Projet »

## Piste 5 — Quatre territoires, version lisible

**Source** — variante de la piste 3, 2026-12-23
**Logique** — garde les quatre aplats et les noms géants de la piste 3, et dit en une ligne ce qu'est chaque projet.
**Ce qui change** — une ligne de texte sous chaque nom ; les anciens clients en plus petit, avec leurs dates ; des lignes plus espacées ; le bloc « 27 projets » remonte en haut de page ; plus d'icônes d'agrandissement.
**Compromis** — la page défile (1444 px de haut à 1440) : les 27 noms ne tiennent plus dans le premier écran.
**Contenu** — UNAYA est un projet client (11 clients, 9 perso).

### Écrans

- Tabs → repris de la piste 3, `ProjectsP3Tabs.dc.html`
- Projects → `ProjectsP5ProjectsDesktop.dc.html`, 1440 de large
- Projects → `ProjectsP5ProjectsMobile.dc.html`, 390 de large
- Projet → `ProjectsP5ProjetDesktop.dc.html`, 1440 de large
- Projet → `ProjectsP5ProjetMobile.dc.html`, 390 de large

## Direction retenue — Le mélange 1 + 3

**Source** — pistes 1 et 3 mélangées dans un prototype jouable, choisi le 2026-12-23. Il n'est pas sur le canvas.
**Logique** — la vitrine de la piste 1 au centre, les familles en aplats et les noms géants de la piste 3 autour. Un survol ou un focus change la vitrine, un clic ouvre la page du projet.
**Contenu** — les projets clients et les articles à gauche, les projets perso à droite. Ni bloc « 27 projets », ni famille « Hors code ». La taille d'un nom dit l'importance du projet.
**Entrée sur ordinateur** — « Fiche en taches » : le fond arrive du côté de la page d'origine, puis chaque bloc s'étend en tache depuis son propre centre, la vitrine d'abord.
**Mobile** — les blocs s'emboîtent depuis les bords ; un appui sur un nom ouvre une fiche en bas de l'écran, qui se change ou se ferme au doigt.
**Projet choisi** — une tache d'encre finit en rectangle derrière le nom, avec une flèche, pour ne pas dépendre de la seule couleur.
**Code** — `src/features/Projects`.
