---
slug: error-pages
title: Pages d'erreur
created: 2026-12-27
updated: 2026-12-27
by: studio:suggest
status: à valider
---

# Brief de conception : Pages d'erreur

## Objectif et besoins

Dire en une seconde que la page demandée n'est pas là, ou que le site est en panne, et remettre le visiteur en route, dans un monde propre à ces pages.

- Revoir les pages d'erreur ; Flóki perdu, lui, est validé — source : utilisateur, 2026-12-27
- La 404 est la dernière page restée dans l'ancien style, et aucune page 500 n'existe : Next affiche la sienne, en anglais et sans menu — source : src/pages/404.tsx et src/pages (branche v3)
- Chaque page a sa propre identité et sa propre animation, « même si on veut que Polémil soit toujours là » — source : utilisateur, 2026-12-24
- Garder un minimum les tokens de l'app, les polices surtout — source : utilisateur, 2026-12-24
- Garder le chien à collectionner de la 404, son attribut `data-egg="lost"` et l'appel `reveal("lost")` — source : src/features/EasterEggs/eggs.ts et demande du 2026-12-27

## Tâches à réussir sans notice

- **OBJ-1** — Comprendre que la page demandée n'existe pas
  - Réussi quand : à l'arrivée sur Error404, sans défiler, « 404 » et une phrase claire se lisent en premier, et l'adresse demandée est écrite sur l'écran
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-2** — Repartir vers une page du site
  - Réussi quand : depuis Error404, un seul geste mène à Profil, Compétences, Comment je travaille, Expérience pro, Projets ou Contact, chacun écrit en toutes lettres
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-3** — Comprendre que la panne vient du site et réessayer
  - Réussi quand : Error500 se distingue de Error404 au premier regard, dit que la panne vient du site, et porte un bouton « Réessayer » plus visible que le reste
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-4** — Faire sortir Flóki perdu, puis l'attraper
  - Réussi quand : sur Error404, un geste sur un élément du décor fait sortir Flóki de derrière un bord franc de la scène ; il est un vrai bouton « Attraper le chien » ; rien à l'arrivée n'annonce le geste
  - Parcours principal : non
  - Source : src/features/EasterEggs (HiddenDog.tsx)

## Point dur

La même page doit être utile en deux secondes à un recruteur tombé sur une mauvaise adresse, et assez singulière pour donner envie de rester. Le décor peut noyer les liens, et un menu seul est banal. Il faut que le décor soit lui-même le moyen de repartir, et que la 500 raconte la suite de la même histoire sans être confondue avec la 404.

### Données réelles et cas limites

- Exemple d'adresse fausse : `polemil.dev/projets`, écrite en français alors que la page est `/projects`
- Adresse longue : `polemil.dev/projects/articles-css-et-autres-experiences` ; elle passe à la ligne, elle n'est jamais coupée sans rien dire
- Adresse absente : la 404 est générée à l'avance, l'adresse n'arrive qu'une fois la page chargée ; la mise en page tient sans elle
- Six pages : Profil `/`, Compétences `/stack`, Comment je travaille `/how-i-work`, Expérience pro `/timeline`, Projets `/projects`, Contact `/contact`
- Nom le plus long : « Comment je travaille » ; en russe « Как я работаю », Archivo n'a pas le cyrillique et RubikBold prend le relais
- Trois langues : FR, EN, RU
- La 500 est un fichier statique : elle ne connaît ni la cause, ni une durée, ni un numéro d'incident ; on n'en invente pas
- Flóki perdu : `lost-loop.webp`, 12 images carrées de 400 px en ligne, durées 700, 350, 200, 550, 200, 650, 260, 450, 650, 300, 900, 550 ms ; affiché à 156 px de côté sur un écran de 780 px de haut et à 169 px sur un mobile de 844 px ; il sort de derrière le bord haut de l'élément `data-egg` et il est coupé par ce bord

## Modèle du domaine

- **404** : la page demandée n'existe pas
- **500** : le site a une panne, l'adresse est peut-être bonne
- **Flóki** : le chien brun et crème, perdu, avec des points d'interrogation
- **Chiens trouvés** : le compteur de la collection, dans l'en-tête
- Confusions à éviter : sur la 500 le visiteur n'a rien fait de mal ; Flóki n'est pas sur la 500 ; ne pas dire « perdu » du visiteur et du chien dans la même phrase

## Interactions et états

- Interactions : chaque destination est un `<a href>`, « Réessayer » et le geste caché sont des `<button>` ; tout marche au clavier, focus visible par un contour de 3 px ; cibles de 44 px sur mobile et de 24 px sur ordinateur
- Interactions : le geste caché ne gêne jamais un lien, et son nom accessible décrit l'objet, sans révéler le chien
- Interactions : une animation d'entrée propre à la piste, en moins d'une seconde, supprimée avec `prefers-reduced-motion` ; aucune information n'attend l'animation
- Présence de Polémil : son curseur, la flèche qui commente les autres pages, tient un rôle dans la scène, avec une phrase courte au plus, jamais une blague
- États Error404 : arrivée avec l'adresse ; Flóki sorti
- États Error500 : arrivée ; nouvel essai en cours ; la panne continue
- États sans objet : liste vide et succès, car rien n'est saisi et un essai réussi affiche la page demandée
- Contraintes : 1440 × 780 et 390 × 844 sans défiler ; un seul `<h1>` ; texte à 4,5:1 au moins et jamais sous 14 px ; logo et langues toujours là
- Contraintes : pas de sous-titre éditorial, pas de légende, pas de blague forcée, pas d'émoji, pas de GIF ; aucun dessin déformé, ni fumée ni étoiles dessinées en code

## Ambition

« Chaque page devait avoir son identité, même si on veut que Polémil soit toujours là. » Haute fidélité, un objet reconnaissable par piste, animé sans être bavard.

## Références

- Aimées : les pages Contact du canevas, parce que chaque appareil y a son monde ; le mème de Pulp Fiction, parce que Flóki perdu en vient
- Rejetées : reprendre les blocs emboîtés des autres pages, parce que chaque page doit avoir son identité ; prune #704852, fond beige, sauge et jaune #F6C453, écartés pour les autres pages ; GIF et effets dessinés en code

## Pistes rejetées

- aucune
