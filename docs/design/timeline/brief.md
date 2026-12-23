---
slug: timeline
title: Exp. Pros
created: 2026-12-23
updated: 2026-12-23
by: studio:suggest
status: à valider
---

# Brief de conception : Exp. Pros

## Objectif et besoins

Dire en moins d'une minute où en est Polémil aujourd'hui, par où il est passé et ce qu'il y a fait, puis permettre de lui écrire.

- Un recruteur parcourt la page comme un CV, avant de décider s'il écrit — source : demande de refonte, 2026-12-23
- Un développeur vérifie ensuite la profondeur : missions, clients, technologies — source : demande de refonte, 2026-12-23
- Corriger les défauts relevés sur la page actuelle — source : docs/design/pages/reviews/2026-12-23.md (branche docs/pages-design-review), points 1, 12, 13, 14, 20, 22, 24, 28, 37, 39, 42 et 51
- Garder l'identité du site : fond indigo, Archivo, Rubik et Bukhari, cadre en tirets, boutons à ombre décalée ; la mise en page est libre — source : demande de refonte, 2026-12-23

## Tâches à réussir sans notice

- **OBJ-1** — Repérer le poste actuel
  - Réussi quand : « Lead développeur front-end », « Elao_ » et « octobre 2024 » sont lisibles en entier à l'arrivée, sans défiler ni cliquer, à 1440×900 et à 390×844
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-2** — Lire le parcours du plus récent au plus ancien
  - Réussi quand : les 5 postes se suivent d'octobre 2024 à mai 2018, chacun avec son entreprise, son intitulé, ses dates et sa durée visibles sans ouvrir quoi que ce soit
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-3** — Comprendre ce qui a été fait à chaque poste
  - Réussi quand : les missions de chaque poste se lisent sous son intitulé, ou après un seul geste annoncé par un vrai bouton ; le poste freelance, sans mission, ne ressemble pas à une panne
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-4** — Trouver les diplômes
  - Réussi quand : la licence (2018) et le DUT (2017) se lisent sous un titre « Diplômes », avec niveau, école et année, sans être mêlés aux postes
  - Parcours principal : non
  - Source : déduit
  - Statut : à valider
- **OBJ-5** — Prendre contact
  - Réussi quand : un lien « M'embaucher » mène à la page Contact ; il est visible à l'arrivée sur ordinateur et à la fin du parcours sur mobile, où l'icône « Me contacter » reste en haut
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider

## Point dur

Cinq postes au contenu très inégal et deux diplômes doivent tenir dans une même forme. Elao porte trois missions, dont une à trois projets et une en trois lignes ; le freelance n'en a aucune et n'a pas de date de fin. Une grille de cartes égales étouffe Elao et laisse un trou au freelance ; une frise chronologique cache le poste actuel au bout. Il faut que le poste actuel domine sans faire disparaître les huit années qui le précèdent.

### Données réelles et cas limites

Textes de `content/`, à reprendre mot pour mot (seule correction admise : « d'un maintient de » devient « du maintien de », point 37 de la revue). Durées en mois révolus, au 23 décembre 2026.

- **Lead développeur front-end**, Elao_ (Agence Web à Lyon), depuis octobre 2024, 2 ans 1 mois. Trois missions, la plus longue du parcours :
  1. « Front-end sur divers projets : » App React/Symfony pour les rendez-vous médicaux pour les allophones ; App React/Supabase de suivi du temps pour déterminer la répartition et l'impact des activités quotidiennes sur le bien-être de l'utilisateur ; App Astro/React/Strapi de création de sites pour les mairies
  2. « Travail sur le workflow : » Maquette Figma -> Handoff -> Développement -> Evolutions dans le code -> Remontée des évolutions dans le Figma. En utilisant les skills et MCPs IA, et en ayant la plus grande rigueur possible
  3. Divers articles de blog sur l'évolution du CSS dans le développement moderne
  - Récit : « J’intègre Elao et travaille sur plusieurs apps front (React, Astro) : santé, suivi du temps et usine à sites. En parallèle, j’améliore le workflow design→dev grâce aux nouveaux outils IA (MCP Figma, Skills) et rédige des articles sur l’évolution du CSS. »
- **Freelance**, Polémil, depuis août 2023, date de fin absente : écrire `[date de fin]` et `[durée]`. Aucune mission. Récit : « Nouvelle aventure ! Je me lance en freelance. »
- **Ingénieur d'études**, Abbeal (ESN de Paris), juin 2021 à janvier 2023, 1 an 7 mois
  1. 16 mois avec Cultura : Refonte des applications internes en TypeScript / React / React-Native / IndexedDB / Full Remote
  2. 3 mois avec Clint/Make.org : Mise en place des consultations : Full-Stack / TypeScript / React / Strapi / Next / en Autonomie / Full Remote
  - Récit : « Me voici employé chez Abbeal, une ESN, avec laquelle j'intègre les équipes de Cultura, avant de m'atteler à la refonte de l'app interne. »
- **Développeur Full-Stack**, Pentalog/Soluti (Lyon), octobre 2019 à juin 2021, 1 an 7 mois
  1. Réalisation de plusieurs projets conséquents en binome : front-end d'un back-office, application web BtoB, et site marchand.
  2. Agile (Suite Atlassian, Scrum-master)
  - Récit : « Je quitte Artprice pour rejoindre une agence Web : Soluti. J'y travaille quasi uniquement en binôme avec un dev back Symfony, tant on est complémentaire. »
- **Développeur Full-Stack**, Artprice (St-Romain-au-Mont-d'Or), mai 2018 à octobre 2019, 1 an 5 mois
  1. Site de référencement de vente aux enchères d'art
  2. Migration en ReactJS du site marchand
  3. Gestion d'évènements (backoffice, site marchand)
  - Récit : « J'intègre Artprice ! Une entreprise de cotation d'art et d'artistes. Ils me forment à React et Redux, en parallèle du maintien de l'historique en Ruby-on-Rails. »
- **Licence Générale Informatique**, Bac +3, UCBL, Lyon, 2017 à 2018, obtenue en mai 2018
- **DUT Informatique**, Bac +2, UCBL, Bourg-en-Bresse, 2015 à 2017, obtenu en juillet 2017
- Projets que l'on peut rattacher à un poste (noms exacts des fiches) : Elao_ → Ansara, Cockpit 360, Miooz, Panneau Pocket — SAG, Sunzil Solae ; Abbeal → Refonte de l'app interne chez Cultura, Concertations Make.org ; Pentalog/Soluti → Medicofi ; Artprice → Artprice. Aucun autre rattachement. La page Projets n'a pas d'adresse par projet : un seul lien vers la page, jamais un lien par nom.
- Intitulé le plus long : « Licence Générale Informatique » (29 signes) ; lieu le plus long : « St-Romain-au-Mont-d'Or » ; deux postes portent le même intitulé, seule l'entreprise les distingue.

## Modèle du domaine

- **Poste** : un emploi, avec intitulé, entreprise, lieu ou type d'entreprise, dates
- **Mission** : ce qui a été fait pendant un poste
- **Projet** : une réalisation présentée sur la page Projets
- **Diplôme** : un titre obtenu, avec niveau, école, ville, année
- Confusions à éviter : un diplôme n'est pas un poste ; une mission n'est pas un projet ; Cultura et Make.org sont des clients d'Abbeal, pas des employeurs ; « Freelance » est l'intitulé, « Polémil » le nom

## Interactions et états

- Interactions : tout ce qui s'ouvre est un `<button>` avec `aria-expanded` ou un onglet avec `aria-selected`, utilisable au clavier ; focus visible par un contour de 3 px #292524 (ou #fafaf9 sur fond sombre) ; cibles de 44 px au moins sur mobile
- Interactions : aucune animation nécessaire pour lire ; celles qui restent s'arrêtent avec `prefers-reduced-motion`
- États : page à l'arrivée ; poste actuel ; poste sans mission (Freelance) ; un poste ouvert, seulement si la piste ouvre et ferme
- États sans objet : chargement, erreur et liste vide, car la page est générée à partir de fichiers vérifiés à la construction
- Structure : un seul `<h1>`, postes et « Diplômes » en `<h2>` ou `<h3>` sans saut ; menu dans `<nav>`, avec `aria-current` et les 4 onglets visibles sur mobile
- Contraintes : texte à 4,5:1 au moins, aucun débordement horizontal à 390 px, pas de flèche de lien externe sur un lien interne, aucun emoji

## Ambition

Haute fidélité, audacieuse là où elle sert les tâches : tout le site est redessiné, au moins une piste rompt nettement avec la frise horizontale actuelle.

## Références

- Aimées : aucune
- Rejetées : l'allure générique d'une page produite par IA (dégradés, cartes identiques, sous-titres qui paraphrasent, légendes en ligne), car le site doit garder son caractère

## Pistes rejetées

- aucune
