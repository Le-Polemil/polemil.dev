# stack — pistes

| Axe | Piste 1 — La taille dit l'usage | Piste 2 — L'index et ses preuves | Piste 3 — Ce qu'on peut me confier | Piste 4 — De 2018 à l'IA |
|---|---|---|---|---|
| Interaction — Entrée dans la page | Par une technologie | Par une technologie | Par un travail à confier | Par une technologie |
| Interaction — Preuve d'une compétence | À côté du nom | À la demande | À côté du nom | À côté du nom |
| Interaction — Lecture du classement | Par la taille | — | — | Par l'époque |
| Densité | Aéré | Dense | Aéré | Dense |
| Résout le point dur… | la surface et le corps du nom suivent le nombre de projets | l'alphabet pour trouver, un grand bloc pour prouver | le travail d'aujourd'hui passe devant, les technologies viennent ensuite | chaque technologie est rangée à l'année où elle est arrivée |
| Sert la réponse… | « Distinguer les compétences principales des occasionnelles » | « Savoir si une technologie donnée est connue » | « Comprendre ce qu'il fait aujourd'hui avec l'IA » | « Recruteur… puis développeur qui juge la profondeur » |

CHECK

Le style, arrêté, est le même partout : seuls le pari, l'ordre, la taille et ce qui est retiré changent. Les couleurs de blocs hors tokens viennent des pages déjà refondues ; elles ne sont pas dans le design system. Formulations nouvelles : toutes proposées, à valider.

## Piste 1 — La taille dit l'usage

**Source** — suggest, 2026-12-23
**Logique** — sert « Distinguer les compétences principales des occasionnelles » et la densité « Aéré » : on lit l'importance avant de lire les mots.
**Pôles** — Entrée : par une technologie · Preuve : à côté du nom · Lecture : par la taille · Densité : aéré
**Geste signature** — « React » écrit immense dans le bleu de l'en-tête, suivi de « dans 17 projets sur 20 » : c'est le titre de la page
**Compromis** — JavaScript et CSS paraissent secondaires, parce que peu de projets les citent ; les 26 noms sans projet sont petits ; le nouveau métier n'occupe qu'un bloc
**Titre (proposé)** — « React, dans 17 projets sur 20 »
**Ce qui est retiré** — les 9 qualités et les 2 savoir-faire « Maintenir et faire évoluer un projet » et « Maitriser la couche métier d'un projet » ; les titres des neuf familles
**Entrée animée (proposée, non construite)** — les noms grossissent sur place depuis un petit corps jusqu'à leur taille, du moins utilisé au plus utilisé, React en dernier

### Problème à résoudre
- Point dur : 43 technologies au même poids, 17 seulement citées par un projet, et un métier passé du code à la conception
- Réponse de la piste : un nom par bloc, dont la surface et le corps décroissent avec le nombre de projets, en spirale ; le nombre est toujours écrit. Les noms sans projet cité sont réunis en petit sous « Je connais aussi »
- Objectifs :
  - OBJ-1 : blocs des 17 noms, puis « Je connais aussi » : 26 noms rangés par ordre alphabétique
  - OBJ-2 : React immense, puis GraphQL et TypeScript, chacun avec son nombre
  - OBJ-3 : « 9 projets » sous chaque nom, lien « Voir les projets »
  - OBJ-4 : bloc « Aujourd'hui, je conçois avec l'IA » : les cinq compétences d'aujourd'hui
  - OBJ-5 : « Voir les projets » dans un bloc de technologie, « Comment je travaille » dans le bloc IA
- Contre-exemples évités : bandes et rangées régulières, cartes encadrées, niveaux en barres ou en pourcentages, qualités génériques sans preuve

### Système (polemil.dev Design System)
- Couleurs : fond et en-tête #60a5fa (bleu ciel), texte #1c1917, 6,88:1 ; autres blocs parmi #0d5050, #f9a8b4, #fdba74, #fafaf9, #1c1917, #d6d3d1 et #818cf8, reprises des pages en blocs
- Typo : `--font-archivo` pour les titres et les noms, `--font-rubikbold` pour les étiquettes, `--font-rubikreg` pour le texte, `--font-bukhari` pour le logo
- Forme : aplats bord à bord, angles droits, ni filet, ni ombre, ni gouttière
- Grille : 1440 × 780 sans défiler, marges de 40 px ; 390 px sur mobile, marges de 20 px, blocs emboîtés sur deux colonnes inégales
- Image : aucune

### Composants
- En-tête et menu des pages en blocs — repris des artboards validés, absents d'App Components
- Aucune variante de composant

### États
- page à l'arrivée ; technologies sans projet cité dans « Je connais aussi »

### Barre qualité
- Paires mesurées : fond de page ci-dessus ; #fafaf9 sur #0d5050 8,82 ; #1c1917 sur #f9a8b4 9,40, sur #fdba74 10,37, sur #fafaf9 16,74, sur #d6d3d1 11,74, sur #818cf8 5,86
- PROJ : un seul h1, focus de 3 px, cibles de 44 px sur mobile, aucun débordement à 390 px, texte jamais sous 14 px

### Écrans
- Stack → `StackP1StackDesktop.dc.html`, 1440×780, « Piste 1 — desktop — /stack — La taille dit l'usage · Stack »
- Stack → `StackP1StackMobile.dc.html`, 390 de large, « Piste 1 — mobile — /stack — La taille dit l'usage · Stack »

## Piste 2 — L'index et ses preuves

**Source** — suggest, 2026-12-23
**Logique** — sert « Savoir si une technologie donnée est connue » et la densité « Dense » : un recruteur arrive avec un nom en tête, un développeur demande où il a servi.
**Pôles** — Entrée : par une technologie · Preuve : à la demande · Densité : dense
**Geste signature** — un index alphabétique complet dont chaque nom appuyé par un projet s'ouvre dans un bloc voisin, avec les projets nommés
**Compromis** — l'importance se lit dans un nombre, pas dans la taille ; les preuves de 16 technologies sur 17 demandent un clic ; le premier regard est plus sobre
**Titre (proposé)** — « Mes technos, de A à Z »
**Ce qui est retiré** — les 9 qualités et les 2 savoir-faire « Maintenir et faire évoluer un projet » et « Maitriser la couche métier d'un projet » ; les titres des neuf familles
**Entrée animée (proposée, non construite)** — l'index s'écrit lettre après lettre, de A à W, puis le nom ouvert quitte sa ligne et grandit jusqu'à son bloc

### Problème à résoudre
- Point dur : 43 technologies au même poids, 17 seulement citées par un projet, et un métier passé du code à la conception
- Réponse de la piste : l'alphabet répond à « connaît-il X ? » ; l'index occupe le bloc principal, le nom choisi remplit un second bloc avec le nombre et la liste des projets. React est ouvert à l'arrivée
- Objectifs :
  - OBJ-1 : index de A à Z, 43 noms, tous visibles à l'arrivée
  - OBJ-2 : le nombre de projets à côté de chaque nom ; React ouvert à l'arrivée
  - OBJ-3 : ouvrir un nom écrit les noms de ses projets dans le bloc des preuves
  - OBJ-4 : bloc « Avec l'IA » : les cinq compétences d'aujourd'hui
  - OBJ-5 : « Voir les projets » dans le bloc des preuves, « Expérience pro » près de « Je développe », « Comment je travaille » dans le bloc IA
- Contre-exemples évités : bandes et rangées régulières, cartes encadrées, niveaux en barres ou en pourcentages, qualités génériques sans preuve

### Système (polemil.dev Design System)
- Couleurs : fond et en-tête #3b82f6, le bleu actuel de la page, texte #1c1917, 4,75:1 (l'encre actuelle #292524 n'atteint pas 4,5:1) ; autres blocs parmi #0d5050, #f9a8b4, #fdba74, #fafaf9, #1c1917, #d6d3d1 et #818cf8, reprises des pages en blocs
- Typo : `--font-archivo` pour les titres et les noms, `--font-rubikbold` pour les étiquettes, `--font-rubikreg` pour le texte, `--font-bukhari` pour le logo
- Forme : aplats bord à bord, angles droits, ni filet, ni ombre, ni gouttière
- Grille : 1440 × 780 sans défiler, marges de 40 px ; 390 px sur mobile, marges de 20 px, blocs emboîtés sur deux colonnes inégales
- Image : aucune

### Composants
- En-tête et menu des pages en blocs — repris des artboards validés, absents d'App Components
- Aucune variante de composant

### États
- React ouvert à l'arrivée ; noms sans projet cité, en texte simple, sans bouton ; aucun nom ouvert : le bloc des preuves invite à en choisir un

### Barre qualité
- Paires mesurées : fond de page ci-dessus ; #fafaf9 sur #0d5050 8,82 ; #1c1917 sur #f9a8b4 9,40, sur #fdba74 10,37, sur #fafaf9 16,74, sur #d6d3d1 11,74, sur #818cf8 5,86
- PROJ : un seul h1, focus de 3 px, cibles de 44 px sur mobile, aucun débordement à 390 px, texte jamais sous 14 px

### Écrans
- Stack → `StackP2StackDesktop.dc.html`, 1440×780, « Piste 2 — desktop — /stack — L'index et ses preuves · Stack »
- Stack → `StackP2StackMobile.dc.html`, 390 de large, « Piste 2 — mobile — /stack — L'index et ses preuves · Stack »

## Piste 3 — Ce qu'on peut me confier

**Source** — suggest, 2026-12-23
**Logique** — sert « Comprendre ce qu'il fait aujourd'hui avec l'IA » : la page commence par le travail, les technologies en sont la preuve.
**Pôles** — Entrée : par un travail à confier · Preuve : à côté du nom · Densité : aéré
**Geste signature** — trois verbes immenses dans un en-tête vert, chacun repris par un bloc de compétences
**Compromis** — un recruteur qui cherche un nom de technologie le trouve en second, dans un bloc dense ; la page est la plus proche de Comment je travaille ; six preuves de savoir-faire sont déduites des textes de projets
**Titre (proposé)** — « Je cadre, j'outille, je relis. »
**Ce qui est retiré** — 7 qualités sur 9 ; restent l'autonomie et le travail en équipe, les seules qu'un projet ou un poste prouve
**Entrée animée (proposée, non construite)** — les blocs, empilés au centre de l'écran, s'écartent d'un coup jusqu'à leur place, puis les trois verbes s'écrivent l'un après l'autre

### Problème à résoudre
- Point dur : 43 technologies au même poids, 17 seulement citées par un projet, et un métier passé du code à la conception
- Réponse de la piste : le métier d'aujourd'hui porte la page en trois verbes ; à côté, ce qu'il sait construire, chaque ligne avec le projet qui le montre ; puis toutes les technologies par famille, les plus utilisées en gras avec leur nombre
- Objectifs :
  - OBJ-1 : bloc « Technologies » : 43 noms rangés dans leurs familles
  - OBJ-2 : les technologies citées par des projets en gras avec leur nombre ; React, GraphQL et TypeScript en tête du bloc, en grand
  - OBJ-3 : chaque savoir-faire porte le nom d'un projet ou d'un poste
  - OBJ-4 : les trois verbes et leurs compétences occupent le bloc principal et ses voisins
  - OBJ-5 : « Voir les projets » dans le bloc des réalisations, « Comment je travaille » dans un bloc de métier, « Expérience pro » près des preuves de poste
- Contre-exemples évités : bandes et rangées régulières, cartes encadrées, niveaux en barres ou en pourcentages, qualités génériques sans preuve

### Système (polemil.dev Design System)
- Couleurs : fond et en-tête #34b27b (vert franc), texte #1c1917, 6,50:1. Le bleu ferait une troisième page bleue avec l'indigo et le pétrole ; dans le menu, le vert sépare nettement l'orange de Profil et l'indigo de Comment je travaille ; autres blocs parmi #0d5050, #f9a8b4, #fdba74, #fafaf9, #1c1917, #d6d3d1 et #818cf8, reprises des pages en blocs
- Typo : `--font-archivo` pour les titres et les noms, `--font-rubikbold` pour les étiquettes, `--font-rubikreg` pour le texte, `--font-bukhari` pour le logo
- Forme : aplats bord à bord, angles droits, ni filet, ni ombre, ni gouttière
- Grille : 1440 × 780 sans défiler, marges de 40 px ; 390 px sur mobile, marges de 20 px, blocs emboîtés sur deux colonnes inégales
- Image : aucune

### Composants
- En-tête et menu des pages en blocs — repris des artboards validés, absents d'App Components
- Aucune variante de composant

### États
- page à l'arrivée ; savoir-faire sans preuve : « Un site vitrine » porte l'emplacement [PROJET]

### Barre qualité
- Paires mesurées : fond de page ci-dessus ; #fafaf9 sur #0d5050 8,82 ; #1c1917 sur #f9a8b4 9,40, sur #fdba74 10,37, sur #fafaf9 16,74, sur #d6d3d1 11,74, sur #818cf8 5,86
- PROJ : un seul h1, focus de 3 px, cibles de 44 px sur mobile, aucun débordement à 390 px, texte jamais sous 14 px

### Écrans
- Stack → `StackP3StackDesktop.dc.html`, 1440×780, « Piste 3 — desktop — /stack — Ce qu'on peut me confier · Stack »
- Stack → `StackP3StackMobile.dc.html`, 390 de large, « Piste 3 — mobile — /stack — Ce qu'on peut me confier · Stack »

## Piste 4 — De 2018 à l'IA

**Source** — suggest, 2026-12-23
**Logique** — sert le recruteur puis le développeur : on voit ce qui est récent, ce qui est ancien, et que le métier a changé.
**Pôles** — Entrée : par une technologie · Preuve : à côté du nom · Lecture : par l'époque · Densité : dense
**Geste signature** — une spirale du temps : le bloc d'aujourd'hui, immense, puis 2024, 2023, 2019, 2021 et 2018 autour de lui ; l'année est une étiquette, le nom le plus utilisé de chaque époque est écrit en très grand
**Compromis** — retrouver un nom précis demande de parcourir plusieurs blocs ; le découpage par années rappelle la page Expérience pro ; 26 noms n'ont pas de date ; une première apparition ne dit pas si la technologie sert encore
**Titre (proposé)** — « De React à l'IA, depuis 2018 »
**Ce qui est retiré** — les 9 qualités et les 8 savoir-faire ; les titres des neuf familles
**Entrée animée (proposée, non construite)** — les blocs se posent de 2018 à aujourd'hui, et chaque nouveau bloc pousse les précédents vers leur place en les rétrécissant

### Problème à résoudre
- Point dur : 43 technologies au même poids, 17 seulement citées par un projet, et un métier passé du code à la conception
- Réponse de la piste : chaque technologie est posée à l'année de sa première apparition dans un projet ou un poste, avec le lieu ; les compétences d'aujourd'hui sont la dernière couche, la plus grande. Vite JS n'a pas de date prouvée et reste avec les noms sans date
- Objectifs :
  - OBJ-1 : 17 noms dans les blocs d'années, 26 dans « Je connais aussi », par ordre alphabétique
  - OBJ-2 : dans chaque bloc, les noms les plus utilisés sont les plus grands, avec leur nombre de projets
  - OBJ-3 : l'année et le lieu (Artprice, Soluti, Abbeal, Elao_) titrent chaque bloc
  - OBJ-4 : le bloc principal « Aujourd'hui » : les cinq compétences
  - OBJ-5 : « Comment je travaille » dans le bloc d'aujourd'hui, « Expérience pro » dans le bloc 2018, « Voir les projets » dans le bloc 2021
- Contre-exemples évités : bandes et rangées régulières, cartes encadrées, niveaux en barres ou en pourcentages, qualités génériques sans preuve

### Système (polemil.dev Design System)
- Couleurs : fond et en-tête #2563eb (bleu roi), texte #fafaf9, 4,95:1 ; plus clair et plus vif que l'indigo et le pétrole ; autres blocs parmi #0d5050, #f9a8b4, #fdba74, #fafaf9, #1c1917, #d6d3d1 et #818cf8, reprises des pages en blocs
- Typo : `--font-archivo` pour les titres et les noms, `--font-rubikbold` pour les étiquettes, `--font-rubikreg` pour le texte, `--font-bukhari` pour le logo
- Forme : aplats bord à bord, angles droits, ni filet, ni ombre, ni gouttière
- Grille : 1440 × 780 sans défiler, marges de 40 px ; 390 px sur mobile, marges de 20 px, blocs emboîtés sur deux colonnes inégales
- Image : aucune

### Composants
- En-tête et menu des pages en blocs — repris des artboards validés, absents d'App Components
- Aucune variante de composant

### États
- page à l'arrivée ; technologies sans date dans « Je connais aussi »

### Barre qualité
- Paires mesurées : fond de page ci-dessus ; #fafaf9 sur #0d5050 8,82 ; #1c1917 sur #f9a8b4 9,40, sur #fdba74 10,37, sur #fafaf9 16,74, sur #d6d3d1 11,74, sur #818cf8 5,86
- PROJ : un seul h1, focus de 3 px, cibles de 44 px sur mobile, aucun débordement à 390 px, texte jamais sous 14 px

### Écrans
- Stack → `StackP4StackDesktop.dc.html`, 1440×780, « Piste 4 — desktop — /stack — De 2018 à l'IA · Stack »
- Stack → `StackP4StackMobile.dc.html`, 390 de large, « Piste 4 — mobile — /stack — De 2018 à l'IA · Stack »
