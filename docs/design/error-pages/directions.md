# error-pages — pistes

| Axe | Piste 1 — L'avis de recherche | Piste 2 — Le plan de ligne | Piste 3 — Les objets trouvés | Piste 4 — L'épreuve corrigée |
|---|---|---|---|---|
| Interaction — Point de départ | Toutes les pages | Toutes les pages | Toutes les pages | Une page devinée |
| Interaction — Geste pour repartir | Manipuler l'objet | Suivre un lien | Suivre un lien | Suivre un lien |
| Interaction — Rangement des pages | En ligne | En ligne | Dans l'espace | En ligne |
| Densité | Aéré | Dense | Aéré | Aéré |
| Image | Image | Données | Image | Données |
| Résout le point dur… | les languettes à arracher de l'affiche sont les six pages | les six stations de la ligne sont les six pages | les six objets de l'étagère sont les six pages | l'adresse fausse est corrigée, la bonne page est le mot corrigé |
| Sert la réponse… | « Le mème de Pulp Fiction » : quelqu'un est vraiment perdu | « un recruteur pressé » : six pages lues d'un trait | « Les pages Contact du canevas » : un lieu entier | « Comprendre que la page demandée n'existe pas » : on voit la faute |

Axes différents par paire : 1/2 : 3, 1/3 : 2, 1/4 : 3, 2/3 : 3, 2/4 : 2, 3/4 : 3 — toutes ≥ 2.

Communs à toutes les pistes : polices de l'app seulement (Archivo pour les titres, RubikBold et RubikReg pour le reste, Bukhari pour le logo) ; le design system n'a que des beiges, sauges, kakis et prunes, écartés par Polémil sur les autres pages, donc chaque monde a ses couleurs propres, comme sur les pages déjà refaites. La vidéo de Travolta est retirée : Flóki tient ce rôle. L'en-tête garde le logo et les langues ; le menu n'y est que lorsque la scène ne le porte pas.

## Piste 1 — L'avis de recherche

**Source** — suggest, 2026-12-27
**Logique** — le visiteur cherche une page, l'affiche la cherche aussi
**Pôles** — voir le tableau des axes, colonne 1
**Geste signature** — une affiche de quartier « PERDUE » scotchée sur un mur, avec une frange de languettes à arracher : chaque languette porte le nom d'une page, et l'arracher y mène
**Compromis** — les noms sont écrits à la verticale sur ordinateur ; sur mobile, six languettes étroites demandent un petit format vertical

### Problème à résoudre
- Point dur : le décor doit être lui-même le moyen de repartir vers six pages, sans les noyer, et la 500 continue la même histoire
- Réponse de la piste : une affiche de quartier « PERDUE » scotchée sur un mur, avec une frange de languettes à arracher : chaque languette porte le nom d'une page, et l'arracher y mène
- Objectifs :
  - OBJ-1 : Error404 : « PERDUE » immense, puis « Page 404 » et l'adresse demandée à la place de la photo ou du signalement ; une phrase : « Cette page n'existe pas, ou plus. »
  - OBJ-2 : Error404 : les six noms en toutes lettres, un seul geste
  - OBJ-3 : Error500 : une autre affiche, posée par-dessus, dit « EN PANNE » ; phrase : « Le site a un problème. Votre adresse est peut-être bonne. » ; une seule grande languette « Réessayer », puis « Profil » en lien simple
  - OBJ-4 : Error404 : tirer sur le ruban adhésif du haut : il se décolle d'un coin, et Flóki sort de derrière le rebord du mur
- Contre-exemples évités : blocs emboîtés, fond beige, sauge, prune, jaune ; aucun effet dessiné en code autour du chien

### Système (polemil.dev Design System)
- Couleurs (propres à cette page, hors design system) : mur en crépi turquoise profond #14656b, papier blanc #fafaf9, encre #1c1917, ruban et mot « PERDUE » rouge #d92d20
- Typo : `--font-archivo` pour les titres, `--font-rubikbold` pour les noms et boutons, `--font-rubikreg` pour les phrases, `--font-bukhari` pour le logo
- Composition : mur nu, une seule grande affiche légèrement de travers ; le mur a un muret ou un rebord d'où sort Flóki
- Image : dessins vectoriels propres à la scène ; Flóki vient de `assets/errors/lost-loop.webp`, jamais redessiné ni déformé
- Entrée animée : l'affiche est plaquée sur le mur, puis les languettes s'ouvrent en éventail ; au survol une languette se soulève, au clic elle se détache

### Composants
- En-tête des pages refaites (logo « Polémil. », langues), repris des artboards validés ; absent d'App Components

### États
- Error404 : arrivée ; Flóki sorti (même fichier, propriété `floki`)
- Error500 : arrivée ; essai en cours ; la panne continue

### Barre qualité
- Texte à 4,5:1 au moins, contours utiles à 3:1, mesurés avec `contrast.py` sur les couleurs ci-dessus
- PROJ : tout tient sans défiler, un seul h1, focus de 3 px, cibles de 44 px sur mobile, texte jamais sous 14 px

### Écrans
- Error404 → `ErrorPagesP1Error404Desktop.dc.html`, 1440×780, « Piste 1 — desktop — /404 — L'avis de recherche · Error404 »
- Error404 → `ErrorPagesP1Error404Mobile.dc.html`, 390×844, « Piste 1 — mobile — /404 — L'avis de recherche · Error404 »
- Error404, Flóki sorti → `ErrorPagesP1Error404FlokiDesktop.dc.html`, 1440×780, « Piste 1 — desktop — /404 — L'avis de recherche · Error404, Flóki sorti »
- Error404, Flóki sorti → `ErrorPagesP1Error404FlokiMobile.dc.html`, 390×844, « Piste 1 — mobile — /404 — L'avis de recherche · Error404, Flóki sorti »
- Error500 → `ErrorPagesP1Error500Desktop.dc.html`, 1440×780, « Piste 1 — desktop — L'avis de recherche · Error500 »
- Error500 → `ErrorPagesP1Error500Mobile.dc.html`, 390×844, « Piste 1 — mobile — L'avis de recherche · Error500 »

## Piste 2 — Le plan de ligne

**Source** — suggest, 2026-12-27
**Logique** — six pages lues d'un trait par quelqu'un qui n'a que deux secondes
**Pôles** — voir le tableau des axes, colonne 2
**Geste signature** — le plan de ligne au-dessus des portes d'un métro : six stations, les six pages, et un bout de ligne en pointillés vers une station barrée, la page demandée
**Compromis** — le registre est plus sobre que les autres pistes ; c'est l'entrée animée et la rame qui l'animent

### Problème à résoudre
- Point dur : le décor doit être lui-même le moyen de repartir vers six pages, sans les noyer, et la 500 continue la même histoire
- Réponse de la piste : le plan de ligne au-dessus des portes d'un métro : six stations, les six pages, et un bout de ligne en pointillés vers une station barrée, la page demandée
- Objectifs :
  - OBJ-1 : Error404 : grand nom de station sur plaque : « 404 », dessous l'adresse demandée ; phrase : « Cette station n'existe pas. » ; les six vraies stations sont des liens
  - OBJ-2 : Error404 : les six noms en toutes lettres, un seul geste
  - OBJ-3 : Error500 : même ligne, interrompue : la voie est coupée entre deux stations ; « 500 », « Trafic interrompu », phrase : « La panne vient du site, pas de vous. » ; bouton « Réessayer », les stations restent des liens discrets
  - OBJ-4 : Error404 : appuyer sur le bouton de l'interphone ou de la machine du quai : Flóki sort de derrière le bord du quai
- Contre-exemples évités : blocs emboîtés, fond beige, sauge, prune, jaune ; aucun effet dessiné en code autour du chien

### Système (polemil.dev Design System)
- Couleurs (propres à cette page, hors design system) : voûte et quai vert bouteille presque noir #0c2a24, plaque émaillée blanche #fafaf9, ligne orange vif #ff6a13, texte #0c1f1b
- Typo : `--font-archivo` pour les titres, `--font-rubikbold` pour les noms et boutons, `--font-rubikreg` pour les phrases, `--font-bukhari` pour le logo
- Composition : la plaque émaillée occupe la largeur, les noms de stations en grand et en biais ou à l'horizontale ; dessous, le quai et son bord, d'où sort Flóki
- Image : dessins vectoriels propres à la scène ; Flóki vient de `assets/errors/lost-loop.webp`, jamais redessiné ni déformé
- Entrée animée : la ligne se trace de gauche à droite et chaque station s'allume à son passage, puis le bout en pointillés s'arrête net

### Composants
- En-tête des pages refaites (logo « Polémil. », langues), repris des artboards validés ; absent d'App Components

### États
- Error404 : arrivée ; Flóki sorti (même fichier, propriété `floki`)
- Error500 : arrivée ; essai en cours ; la panne continue

### Barre qualité
- Texte à 4,5:1 au moins, contours utiles à 3:1, mesurés avec `contrast.py` sur les couleurs ci-dessus
- PROJ : tout tient sans défiler, un seul h1, focus de 3 px, cibles de 44 px sur mobile, texte jamais sous 14 px

### Écrans
- Error404 → `ErrorPagesP2Error404Desktop.dc.html`, 1440×780, « Piste 2 — desktop — /404 — Le plan de ligne · Error404 »
- Error404 → `ErrorPagesP2Error404Mobile.dc.html`, 390×844, « Piste 2 — mobile — /404 — Le plan de ligne · Error404 »
- Error404, Flóki sorti → `ErrorPagesP2Error404FlokiDesktop.dc.html`, 1440×780, « Piste 2 — desktop — /404 — Le plan de ligne · Error404, Flóki sorti »
- Error404, Flóki sorti → `ErrorPagesP2Error404FlokiMobile.dc.html`, 390×844, « Piste 2 — mobile — /404 — Le plan de ligne · Error404, Flóki sorti »
- Error500 → `ErrorPagesP2Error500Desktop.dc.html`, 1440×780, « Piste 2 — desktop — Le plan de ligne · Error500 »
- Error500 → `ErrorPagesP2Error500Mobile.dc.html`, 390×844, « Piste 2 — mobile — Le plan de ligne · Error500 »

## Piste 3 — Les objets trouvés

**Source** — suggest, 2026-12-27
**Logique** — chaque appareil de la page Contact a son monde ; ici, c'est le bureau où finissent les choses perdues
**Pôles** — voir le tableau des axes, colonne 3
**Geste signature** — le comptoir des objets trouvés : une étagère de six objets étiquetés, un par page, et un casier vide qui porte l'adresse demandée
**Compromis** — c'est la piste la plus dessinée, donc la plus longue à construire ; les objets demandent à être soignés

### Problème à résoudre
- Point dur : le décor doit être lui-même le moyen de repartir vers six pages, sans les noyer, et la 500 continue la même histoire
- Réponse de la piste : le comptoir des objets trouvés : une étagère de six objets étiquetés, un par page, et un casier vide qui porte l'adresse demandée
- Objectifs :
  - OBJ-1 : Error404 : enseigne « Objets trouvés » ; le casier vide porte « 404 » en grand et l'adresse ; phrase : « Personne ne nous a rapporté cette page. » ; objets : miroir à main ou portrait pour Profil, roue ou clé à molette pour Compétences, carnet ou schéma pour Comment je travaille, valise pour Expérience pro, maquette ou boîte pour Projets, enveloppe pour Contact, chacun avec son étiquette lisible
  - OBJ-2 : Error404 : les six noms en toutes lettres, un seul geste
  - OBJ-3 : Error500 : le rideau métallique est baissé sur l'étagère, avec une pancarte « 500 » et « Fermé, panne du site » ; bouton « Réessayer » sur la pancarte ; pendant l'essai le rideau remonte d'un cran, puis retombe
  - OBJ-4 : Error404 : appuyer sur la sonnette du comptoir : Flóki sort de derrière le comptoir
- Contre-exemples évités : blocs emboîtés, fond beige, sauge, prune, jaune ; aucun effet dessiné en code autour du chien

### Système (polemil.dev Design System)
- Couleurs (propres à cette page, hors design system) : mur du bureau bleu nuit #1d2a5b, étagère et comptoir en bois orangé #c8672b, étiquettes blanches #fafaf9, casier vide #0f1738, objets en rouge #e5484d, bleu clair #8ecae6, vert #2f9e6e et blanc
- Typo : `--font-archivo` pour les titres, `--font-rubikbold` pour les noms et boutons, `--font-rubikreg` pour les phrases, `--font-bukhari` pour le logo
- Composition : vue de face, l'étagère en haut et le comptoir en bas sur toute la largeur ; Flóki sort de derrière le comptoir ; sur mobile l'étagère passe à deux colonnes de trois
- Image : dessins vectoriels propres à la scène ; Flóki vient de `assets/errors/lost-loop.webp`, jamais redessiné ni déformé
- Entrée animée : les objets sont posés un à un sur l'étagère, d'un coup sec, l'étiquette se balance ensuite ; au survol, l'objet se soulève

### Composants
- En-tête des pages refaites (logo « Polémil. », langues), repris des artboards validés ; absent d'App Components

### États
- Error404 : arrivée ; Flóki sorti (même fichier, propriété `floki`)
- Error500 : arrivée ; essai en cours ; la panne continue

### Barre qualité
- Texte à 4,5:1 au moins, contours utiles à 3:1, mesurés avec `contrast.py` sur les couleurs ci-dessus
- PROJ : tout tient sans défiler, un seul h1, focus de 3 px, cibles de 44 px sur mobile, texte jamais sous 14 px

### Écrans
- Error404 → `ErrorPagesP3Error404Desktop.dc.html`, 1440×780, « Piste 3 — desktop — /404 — Les objets trouvés · Error404 »
- Error404 → `ErrorPagesP3Error404Mobile.dc.html`, 390×844, « Piste 3 — mobile — /404 — Les objets trouvés · Error404 »
- Error404, Flóki sorti → `ErrorPagesP3Error404FlokiDesktop.dc.html`, 1440×780, « Piste 3 — desktop — /404 — Les objets trouvés · Error404, Flóki sorti »
- Error404, Flóki sorti → `ErrorPagesP3Error404FlokiMobile.dc.html`, 390×844, « Piste 3 — mobile — /404 — Les objets trouvés · Error404, Flóki sorti »
- Error500 → `ErrorPagesP3Error500Desktop.dc.html`, 1440×780, « Piste 3 — desktop — Les objets trouvés · Error500 »
- Error500 → `ErrorPagesP3Error500Mobile.dc.html`, 390×844, « Piste 3 — mobile — Les objets trouvés · Error500 »

## Piste 4 — L'épreuve corrigée

**Source** — suggest, 2026-12-27
**Logique** — on montre la faute, donc on comprend tout de suite pourquoi la page manque
**Pôles** — voir le tableau des axes, colonne 4
**Geste signature** — l'adresse demandée, composée en énorme sur une épreuve d'imprimerie, avec la faute barrée au crayon rouge et la bonne page écrite au-dessus : « projets » barré, « projects » au-dessus, et tout le mot corrigé est le lien
**Compromis** — quand aucune page ne ressemble à l'adresse, il n'y a rien à corriger : la piste retombe sur « à supprimer » et sur la liste des six pages

### Problème à résoudre
- Point dur : le décor doit être lui-même le moyen de repartir vers six pages, sans les noyer, et la 500 continue la même histoire
- Réponse de la piste : l'adresse demandée, composée en énorme sur une épreuve d'imprimerie, avec la faute barrée au crayon rouge et la bonne page écrite au-dessus : « projets » barré, « projects » au-dessus, et tout le mot corrigé est le lien
- Objectifs :
  - OBJ-1 : Error404 : « 404 » en folio de page, l'adresse géante corrigée ; phrase : « Cette page n'existe pas. Vous cherchiez sans doute Projets. » ; lien principal « Projets » ; puis les cinq autres pages
  - OBJ-2 : Error404 : les six noms en toutes lettres, un seul geste
  - OBJ-3 : Error500 : la feuille est sortie blanche de la presse : « 500 » en folio, une bande de couleurs décalées, phrase : « La page n'a pas pu s'imprimer. La panne vient du site. » ; bouton « Réessayer » ; pendant l'essai la feuille avance d'un cran
  - OBJ-4 : Error404 : appuyer sur le coin mordu de la feuille : Flóki sort de derrière le bord franc de la feuille
- Contre-exemples évités : blocs emboîtés, fond beige, sauge, prune, jaune ; aucun effet dessiné en code autour du chien

### Système (polemil.dev Design System)
- Couleurs (propres à cette page, hors design system) : table lumineuse bleu très pâle #d8ecf5, feuille blanche #ffffff avec repères de coupe et gamme de couleurs, encre #14181f, crayon rouge #c81e1e, cyan d'imprimerie #0077a8 pour les repères
- Typo : `--font-archivo` pour les titres, `--font-rubikbold` pour les noms et boutons, `--font-rubikreg` pour les phrases, `--font-bukhari` pour le logo
- Composition : la feuille déborde du cadre, l'adresse court sur toute la largeur en Archivo ; les signes de correction sont des traits vectoriels francs ; en marge, les six pages en liste ; un coin de la feuille est mordu
- Image : dessins vectoriels propres à la scène ; Flóki vient de `assets/errors/lost-loop.webp`, jamais redessiné ni déformé
- Entrée animée : la feuille glisse sur la table, puis le crayon barre la faute et écrit la bonne page, trait par trait

### Composants
- En-tête des pages refaites (logo « Polémil. », langues), repris des artboards validés ; absent d'App Components

### États
- Error404 : arrivée ; Flóki sorti (même fichier, propriété `floki`)
- Error500 : arrivée ; essai en cours ; la panne continue

### Barre qualité
- Texte à 4,5:1 au moins, contours utiles à 3:1, mesurés avec `contrast.py` sur les couleurs ci-dessus
- PROJ : tout tient sans défiler, un seul h1, focus de 3 px, cibles de 44 px sur mobile, texte jamais sous 14 px

### Écrans
- Error404 → `ErrorPagesP4Error404Desktop.dc.html`, 1440×780, « Piste 4 — desktop — /404 — L'épreuve corrigée · Error404 »
- Error404 → `ErrorPagesP4Error404Mobile.dc.html`, 390×844, « Piste 4 — mobile — /404 — L'épreuve corrigée · Error404 »
- Error404, Flóki sorti → `ErrorPagesP4Error404FlokiDesktop.dc.html`, 1440×780, « Piste 4 — desktop — /404 — L'épreuve corrigée · Error404, Flóki sorti »
- Error404, Flóki sorti → `ErrorPagesP4Error404FlokiMobile.dc.html`, 390×844, « Piste 4 — mobile — /404 — L'épreuve corrigée · Error404, Flóki sorti »
- Error500 → `ErrorPagesP4Error500Desktop.dc.html`, 1440×780, « Piste 4 — desktop — L'épreuve corrigée · Error500 »
- Error500 → `ErrorPagesP4Error500Mobile.dc.html`, 390×844, « Piste 4 — mobile — L'épreuve corrigée · Error500 »
