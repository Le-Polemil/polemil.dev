---
slug: projects
title: Projets
created: 2026-12-23
updated: 2026-12-23
by: studio:suggest
status: à valider
---

# Brief de conception : Projets

## Objectif et besoins

Montrer d'un coup d'œil l'étendue des projets, faire ressortir ceux qui comptent et ouvrir n'importe lequel sans parcourir les autres.

- Refondre la page Projets ; elle reste une route à part — source : utilisateur, 2026-12-23
- Voir combien il y a de projets — source : docs/design/pages/reviews/2026-12-23.md (constats 35 et 48, PR 18)
- Lire les textes sur tous les fonds, contraste d'au moins 4,5:1 — source : docs/design/pages/reviews/2026-12-23.md (constat 15, PR 18)
- Utiliser la page au clavier et sur un écran de 390 px — source : docs/design/pages/reviews/2026-12-23.md (constats 19, 23, 24, 31, PR 18)

## Tâches à réussir sans notice

- **OBJ-1** — Voir combien de projets existent et lesquels comptent
  - Réussi quand : sur l'écran Projects, sans défiler, le total (27) est écrit et les projets clients récents (Miooz, Panneau Pocket, Ansara, Sunzil Solae, Cockpit 360) passent avant les projets annexes et l'ancien CV
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-2** — Retrouver un projet précis ou un type de projet sans passer par tous les autres
  - Réussi quand : sur l'écran Projects, les quatre familles et leur nombre sont visibles, et un geste réduit la vue à une famille ; tout projet s'ouvre en deux gestes au plus
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-3** — Ouvrir un projet et comprendre le rôle, les dates, le statut et les technologies
  - Réussi quand : l'écran Projet montre le nom, le cadre, le rôle (ou son emplacement réservé), les dates, le statut écrit en toutes lettres et les technologies avant le texte long
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-4** — Aller voir le site en ligne ou le code
  - Réussi quand : sur l'écran Projet, le lien est un bouton nommé, visible sans défiler ; quand il n'y a pas de lien, aucun bouton mort n'est affiché
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-5** — Passer au projet voisin ou revenir à la vue d'ensemble
  - Réussi quand : l'écran Projet nomme le projet précédent et le suivant, et propose un retour vers tous les projets
  - Parcours principal : non
  - Source : déduit
  - Statut : à valider

## Point dur

27 projets très différents tiennent dans une seule liste : des applications pour des clients, des projets perso, des articles, des romans, de la musique, du dessin et des langues. Aujourd'hui, ils défilent un par un, sans total ni sommaire : l'ancien CV arrive en deuxième et les clients récents d'Elao arrivent aux rangs 22 à 27. Il faut donner à un recruteur pressé les projets qui comptent, sans effacer la variété qui fait la personne.

### Données réelles et cas limites

- 27 projets : 11 projets clients, 9 projets perso, 2 articles et meetup, 5 hors code. Ce classement n'existe pas dans le contenu, il est déduit des textes.
- Statuts : 12 en cours, 8 terminés, 6 en pause ; Cultura n'est pas marqué terminé alors que ses dates finissent en janvier 2023, d'où « [STATUT] ».
- Nom le plus long : « MAO - Composition musicale orchestrale » (38 caractères), puis « Refonte de l'app interne chez Cultura ».
- Dates très inégales : « Juin 2021 - Aout 2021 », « Depuis mes 6 ans », « Occasionnellement », « 1er commit : Juin 2018 - Dernière version : 15 Août 2021 ».
- Descriptions de 204 caractères (View Transition) à 832 (MueJS).
- Sans image : Cockpit 360, Colibri, Articles CSS, View Transition.
- Sans lien : Ansara, Cockpit 360, Colibri, Boardgame, CGT, KROWNS, romans, langues, TCG.
- Projet ouvert de référence : Concertations Make.org (dates, statut, cinq technologies, lien, image, texte long). Projet ouvert le plus pauvre : Cockpit 360 (ni image ni lien).
- Le rôle n'est un champ pour aucun projet : il se lit dans quelques textes, sinon « [RÔLE] ».

## Modèle du domaine

- **Projet** : une réalisation, avec ou sans code
- **Projets clients** : projets faits pour un client ou un employeur
- **Projets perso** : sites, applications et démos faits pour soi
- **Articles et meetup** : ce qui est écrit ou présenté pour d'autres développeurs
- **Hors code** : romans, dessin, musique, langues, jeu de cartes
- **Cadre** : l'entreprise au sein de laquelle le projet a été fait (Elao, Abbeal, Artprice)
- **Statut** : En cours, Terminé ou En pause
- Confusions à éviter : un cadre n'est pas un client (Abbeal est le cadre, Cultura le client) ; « En production » est une date affichée par le contenu, pas un statut

## Interactions et états

- Interactions : filtrer par famille ou aller à une famille à la souris, au doigt et au clavier ; focus visible sur chaque commande (contour de 3 px) ; cibles d'au moins 44 px sur mobile ; toute commande réduite à une icône porte un nom ; aucune animation nécessaire pour comprendre, et aucune sous « réduire les animations »
- États de Projects : tous les projets ; une seule famille affichée ou atteinte ; projets sans image
- États de Projet : projet complet (Concertations Make.org) ; projet sans image ni lien (Cockpit 360)
- Chargement et erreur : aucun, les pages sont générées à la construction du site
- Aucun débordement horizontal à 390 px ; un seul titre de niveau 1 par écran

## Ambition

Refonte entière de l'apparence : une piste reste proche du site actuel, les autres s'en éloignent nettement. Haute fidélité, audacieuse là où elle sert les tâches.

## Références

- Aimées : aucune donnée pour cette page
- Rejetées : allure générique de maquette faite par une IA (violet et bleu, dégradés, flous, tout arrondi, grille de cartes identiques), parce que le site doit avoir un caractère propre ; textes qui paraphrasent une donnée visible, sous-titres éditoriaux, émojis, parce qu'ils sont refusés dans toutes les maquettes

## Pistes rejetées

- aucune
