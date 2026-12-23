---
slug: profile
title: Profil
created: 2026-12-23
updated: 2026-12-23
by: studio:suggest
status: à valider
---

# Brief de conception : Profil

## Objectif et besoins

La page d'accueil dit qui est Polémil, son métier actuel et son niveau, puis mène au CV et aux trois pages qui le prouvent.

- Un recruteur lit la page comme un CV, en moins d'une minute — source : brief de la demande, 2026-12-23
- Un développeur trouve d'ici le code et la façon de travailler — source : brief de la demande, 2026-12-23
- La page a le style en blocs des pages Expérience pro et Comment je travaille — source : src/styles/_blocks.scss
- Le métier affiché est la conception d'applications et le pilotage de l'IA, plus le développement React — source : content/pages/workflow.yml

## Tâches à réussir sans notice

- **OBJ-1** — Savoir qui est Polémil et son métier actuel
  - Réussi quand : sans défiler, à 1440 x 780 et à 390 px, le nom Paul-Emile Moreau, l'intitulé du métier et le poste actuel chez Elao_ sont lisibles
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-2** — Juger le niveau
  - Réussi quand : les 9 ans de front-end, les trois langues avec leur niveau et le diplôme sont visibles sur la page, avec un seul niveau affiché
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-3** — Télécharger le CV
  - Réussi quand : un lien « Télécharger mon CV (PDF) » se voit sans défiler sur desktop, et dans les deux premiers écrans sur mobile
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-4** — Ouvrir GitHub et LinkedIn
  - Réussi quand : deux liens nommés « GitHub » et « LinkedIn » sont visibles, reconnaissables comme des liens sans la couleur
  - Parcours principal : non
  - Source : déduit
  - Statut : à valider
- **OBJ-5** — Continuer vers Comment je travaille, Expérience pro et Projets
  - Réussi quand : trois liens portent le nom exact de ces pages dans le corps de la page, en plus du menu
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider

## Point dur

La page doit répondre à trois questions en quelques secondes (qui, quel métier, quel niveau) et servir de carrefour vers trois pages, dans 1440 x 780 sans défiler. Le métier a changé : l'ancien intitulé « Développeur Web, expert React » est faux, le nouveau n'est pas arrêté. Tout montrer à la même taille donne une page où rien ne ressort.

### Données réelles et cas limites

- Nom : Paul-Emile Moreau ; le logo dit « Polémil. »
- Poste : Lead développeur front-end chez Elao_, agence web à Lyon, depuis octobre 2024
- Postes précédents : Freelance, Abbeal, Pentalog/Soluti, Artprice
- Expérience : 9 ans de front-end
- Langues : français natif, anglais confirmé, russe notions
- Diplôme : Licence Générale Informatique, Bac +3, UCBL Lyon, 2018
- Stack préférée : React, Typescript, Tailwind, GraphQL, Strapi
- Projets : 27 fichiers dans content/projects, alors que profile.yml dit 20
- Photo : 287 x 366 px, Polémil avec son husky ; agrandie, elle devient floue
- CV : /cv.pdf n'existe pas encore dans public/ ; le lien est dessiné comme s'il existait
- Libellé le plus long : « App React/Symfony pour les rendez-vous médicaux pour les allophones »

## Modèle du domaine

- **Profil** : la page d'accueil, sur la route /
- **Comment je travaille** : la page de la méthode, qui part du besoin du client et va jusqu'au code fait par l'IA
- **Expérience pro** : la page des postes et des diplômes
- **Projets** : la page des réalisations
- **Polémil** : le nom de marque du site ; Paul-Emile Moreau est le nom civil
- Confusions à éviter : dire « l'IA », jamais le nom d'un seul outil
- Confusions à éviter : un intitulé proposé n'est pas l'intitulé du poste chez Elao_

## Interactions et états

- Interactions : tout est lien ou bouton natif, focus visible de 3 px, cibles de 44 px sur mobile, un lien se reconnaît à son soulignement ou à sa flèche et pas à sa seule couleur
- Interactions : chaque piste a une animation d'entrée, décrite et non dessinée ; elle est supprimée quand le système demande moins de mouvement
- États : page complète ; il n'y a ni chargement, ni erreur, ni état vide, le contenu est statique

## Ambition

Haute fidélité, audacieuse là où elle sert les tâches.

## Références

- Aimées : aucune
- Rejetées : prune #704852, fond beige et sauge ; rangées ou bandes empilées, à la place des blocs de tailles inégales emboîtés en spirale

## Pistes rejetées

- aucune
