---
slug: stack
title: Compétences
created: 2026-12-23
updated: 2026-12-23
by: studio:suggest
status: à valider
---

# Brief de conception : Compétences

## Objectif et besoins

Dire en moins d'une minute si une compétence est là, lesquelles comptent et ce qui les appuie, puis mener aux pages qui le détaillent.

- Un recruteur cherche un nom de technologie et veut une réponse en quelques secondes — source : demande de refonte, 2026-12-23
- Un développeur juge ensuite la profondeur : usages, projets — source : demande de refonte, 2026-12-23
- Montrer les compétences qui comptent maintenant (conception, spécification, harnais, rules, skills, Storybook, jugement du code) à côté des technologies — source : content/pages/workflow.yml et demande de refonte, 2026-12-23
- Corriger les défauts relevés sur la page actuelle — source : docs/design/pages/reviews/2026-12-23.md (branche docs/pages-design-review), points 12, 16, 19, 21, 22, 24, 28, 32 et 34
- Reprendre le style en blocs emboîtés, arrêté pour tout le site — source : pages /timeline et /how-i-work, src/components/BlocksPage

## Tâches à réussir sans notice

- **OBJ-1** — Savoir si une technologie donnée est connue
  - Réussi quand : les 43 noms de l'onglet Technologies sont écrits sur la page, sans clic ni survol, dans un ordre qui permet de les parcourir (taille, alphabet, famille ou époque)
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-2** — Distinguer les compétences principales des occasionnelles
  - Réussi quand : React, GraphQL et TypeScript ressortent des autres noms par la taille, la place ou un nombre écrit, jamais par la seule couleur
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-3** — Voir ce qui appuie une compétence
  - Réussi quand : un nombre de projets, un nom de projet ou une époque est écrit près de la compétence, ou après un seul geste sur un vrai bouton nommé
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-4** — Comprendre ce qu'il fait aujourd'hui avec l'IA
  - Réussi quand : un bloc nomme au moins quatre compétences tirées de workflow.yml, sans étapes, sans la phrase d'accroche ni la liste d'outils de la page Comment je travaille ; à l'arrivée sur ordinateur, sans défiler
  - Parcours principal : oui
  - Source : déduit
  - Statut : à valider
- **OBJ-5** — Continuer vers Comment je travaille, Expérience pro ou Projets
  - Réussi quand : un lien nommé mène à la page qui prolonge le bloc lu, en plus du menu
  - Parcours principal : non
  - Source : déduit
  - Statut : à valider

## Point dur

La page doit montrer 43 technologies et méthodes, 8 savoir-faire et 9 qualités, tous au même poids, alors que 17 technologies seulement sont citées par un projet et que le métier est passé du code à la conception. Tout montrer à égalité noie ce qui compte ; trier par niveau est impossible, car le champ `level` n'est pas fiable. Il faut une hiérarchie appuyée sur l'usage, sans faire disparaître les noms qu'un recruteur vient chercher.

### Données réelles et cas limites

Les nombres sont comptés dans `content/projects` : champs `skills:` et `details:` des 21 projets marqués `isDev`, moins Bhuumi.land, pas encore commencé, donc 20 projets. Classement à valider.

- Citées par un projet (17) : React JS 17 ; GraphQL 9 ; TypeScript 7 ; Strapi 5 ; Symfony 5 ; JavaScript 4 ; Vite JS 4 ; TailwindCSS 4 ; CSS 3 (SASS, Stylus) 3 projets ; Next JS 2 ; PHP 2 ; API Rest 1 ; Astro 1 ; Material UI 4/5 1 ; React-Native 1 ; Ruby 1 ; SQL (MariaDB / MySQL) 1
- Sans projet qui les cite (26) : Bitbucket, Bootstrap, C++, Cypress, Dart, Discord JS (bots), Express, FactoryGirl, Fluent UI, Flutter, Github, Gitlab, HTML5, Jenkins, Jest, KANBAN, Koa (Strapi), Mocha, MongoDB (Mongoose), Node JS, PostgreSQL, SCRUM, SharePoint, Svelte, Vue 2, Webpack. SCRUM est toutefois cité par le poste chez Soluti (Scrum-master)
- Projets par technologie :
  - React JS : Ansara, Artprice, Sondages internes CGT, Cockpit 360, Colibri, Cultura, CV, cV2, KROWNS, Make.org, Medicofi, Miooz, MueJS, SandBox, Sunzil Solae, UNAYA, View Transition
  - GraphQL : Ansara, CGT, Cockpit 360, CV, cV2, KROWNS, Make.org, Medicofi, Sunzil Solae
  - TypeScript : Boardgame, Cultura, CV, cV2, KROWNS, Make.org, View Transition
  - Strapi : CV, cV2, KROWNS, Make.org, Panneau Pocket ; Symfony : Ansara, CGT, Medicofi, Miooz, Sunzil Solae
  - JavaScript : Artprice, CGT, Medicofi, SandBox ; Vite : Cockpit 360, Colibri, UNAYA, View Transition ; Tailwind : CV, cV2, MueJS, View Transition ; CSS : Articles CSS, MueJS, SandBox
  - Next : cV2, Make.org ; PHP : CGT, Medicofi ; API Rest, Material UI, React-Native : Cultura ; Astro : Panneau Pocket ; Ruby, SQL : Artprice
- Première apparition datée : 2018 chez Artprice et MueJS (JavaScript, React, Ruby, SQL, CSS) ; 2019 chez Soluti (GraphQL, PHP, Symfony, SCRUM) ; 2021 chez Abbeal (TypeScript, Next, Strapi, React-Native, Material UI, API Rest) ; 2023 pour le CV (Tailwind) ; depuis 2024 chez Elao_ (Astro). Vite JS n'a aucune date : les quatre projets qui le citent n'en portent pas
- Savoir-faire (8) : Développer un backoffice, une app interne, un dashboard, un site vitrine, un site marchand, une app mobile ; Maintenir et faire évoluer un projet ; Maitriser la couche métier d'un projet
- Preuves des savoir-faire : app interne → Cultura, Medicofi ; backoffice → Miooz, Soluti ; dashboard → Cockpit 360 ; site marchand → Medicofi, KROWNS ; app mobile → Cultura, Colibri ; site vitrine → [PROJET], aucun projet ne le dit
- Qualités (9) : Travailler en équipe de tout taille, Communiquer avec mes collègues, M'adapter au besoin, Prendre du recul, Être créatif et inventif, Être rigoureux et précis, Être force de proposition, Être versatile, Être autonome. Seules deux ont une preuve : autonomie (Make.org, « du back-end au front-end en totale autonomie ») et équipe (binôme avec un dev back Symfony chez Soluti)
- Compétences d'aujourd'hui, tirées de workflow.yml, formulations proposées : Comprendre le métier du client et écrire le brief ; Détailler l'UX, l'architecture et les tests ; Écrire harnais, rules et skills ; Tenir Storybook comme source de vérité ; Voir quand le code de l'IA est mauvais
- Nom le plus long : « SQL (MariaDB / MySQL) » ; familles très inégales, de 2 noms (APIs) à 8 (Langages)
- Hors de l'affichage actuel : Angular, Ruby-On-Rails, Figma, Zeplin, UX / UI et trois systèmes sont dans skills.yml, pas dans stack.yml ; Supabase et Docker sont cités par des projets, absents des deux. Les pistes s'en tiennent à stack.yml

## Modèle du domaine

- **Technologie** : un langage, un framework, une librairie, un serveur, une base, un outil de test ou de build de stack.yml
- **Projet** : une réalisation présentée sur la page Projets
- **Savoir-faire** : ce que l'on peut lui confier à construire
- **Harnais** : l'outillage (rules, skills) qui encadre l'IA pour les développeurs
- **L'IA** : tous les outils, jamais une marque
- Confusions à éviter : un nombre de projets n'est pas un niveau ; Cultura et Make.org sont des clients d'Abbeal, pas des employeurs ; « sans projet cité » ne veut pas dire « inconnu »

## Interactions et états

- Interactions : tout ce qui s'ouvre est un `<button>` ou un `<summary>` nommé, utilisable au clavier ; focus visible par un contour de 3 px ; cibles de 44 px au moins sur mobile, 24 px sur ordinateur
- Interactions : aucune information cachée sans annonce, aucune au survol seulement ; aucune animation nécessaire pour lire, aucune avec `prefers-reduced-motion`
- États : page à l'arrivée ; technologie sans projet cité ; une technologie ouverte, seulement si la piste ouvre et ferme
- États sans objet : chargement, erreur et liste vide, car la page est générée à partir de fichiers vérifiés à la construction
- Structure : un seul `<h1>`, sections en `<h2>` ; menu dans `<nav>` avec `aria-current`
- Contraintes : texte à 4,5:1 au moins ; page de 1440 × 780 sans défiler ; aucun débordement horizontal à 390 px ; ni niveau, ni barre, ni pourcentage ; ni bouton de contact, ni émoji

## Ambition

Haute fidélité, audacieuse là où elle sert les tâches : le style est arrêté, les pistes se séparent par leur pari.

## Références

- Aimées : pages Expérience pro et Comment je travaille, pour leurs blocs plats de tailles inégales emboîtés en spirale
- Rejetées : bandes et rangées régulières, cartes encadrées, prune #704852, fond beige, sauge, jaune #F6C453, parce qu'elles ont été écartées pour les autres pages ; barres et pourcentages de niveau, parce que rien ne les appuie

## Pistes rejetées

- aucune
