# polemil.dev

My personal portfolio — a colorful, animated, interactive website built to showcase who I am, what I do, and what I love.

**[polemil.dev](https://polemil.dev)**

## What's inside

The site is split into distinct, color-coded sections that you navigate through like pages of a book:

- **Profile** — the home page: a CV to rearrange like a mockup, while a second cursor keeps tidying it up
- **Projects** — client work, personal projects and articles around a showcase, and one page per project (`/projects/<key>`)
- **How I work** (`/how-i-work`) — how I design products with AI, step by step
- **Experience** (`/experiences`) — my jobs and diplomas, as a spiral of colour blocks
- **Stack** — a wheel of technologies, from the most to the least used in the projects, and the number of projects of each one
- **Hobbies** — a circular carousel of the things I enjoy outside of code (worldbuilding, writing, music, drawing, cooking...)
- **Contact** — a form to reach me directly
- **Legal notice** (`/legal`, linked from Contact) — publisher, host, what is counted, and a button to refuse it
- **Error pages** (404 and 500) — a lost property office: the objects on the shelves lead to the other pages, and its shutter is down when the site is broken

Every page has its own personality — background color, layout, and animations.

## Built with

- **Next.js 14** + **TypeScript** + **React 18**
- **Tailwind CSS** + **SCSS** for styling
- **Framer Motion** for page transitions and micro-interactions
- **Lottie** for playful illustrated animations
- **Markdown** and **YAML** files for the content, read at build time
- **React Slick** + **React Swipeable** for carousels and touch gestures

## Highlights

- Smooth page transitions with staggered animations
- Swipe navigation on mobile
- Hover effects everywhere — bubble bursts, tilt-shake, rotating borders, floating icons
- In French, English (`/en`) and Russian (`/ru`)
- Fully responsive with a mobile-first approach
- No back office: every text and image lives in this repository

## Editing the content

Edit a file in `content/`, commit, deploy. The pages are generated at build time, and the build fails if a required field, an image or a skill is missing.

| Path | Content | Format |
| --- | --- | --- |
| `content/projects/*.md` | One file per project | Markdown: a description, plus a few fields |
| `content/hobbies/*.md` | One file per hobby | Markdown |
| `content/jobs/*.md` | One file per job: company, dates and missions | Markdown |
| `content/situation.yml` | For recruiters: where, contract, remote, availability, and the CV. Shown on the home page and on Contact | YAML |
| `content/educations/*.md` | One file per diploma | Markdown |
| `content/pages/*.yml` | One file per page: titles, labels, links | YAML: short labels, no prose |
| `content/pages/projects.yml` | Also the projects on display, by family and in order | YAML |
| `content/skills.yml` | Every skill, once | YAML |
| `content/stack.yml` | The skills by family, pointing to `skills.yml`. The wheel of the Stack page shows those of `techs` | YAML |
| `content/site.yml` | Texts for search engines and link previews | YAML |
| `content/navigation.yml` | The menu, in display order | YAML |
| `public/images/` | The images | |

- **Add a project**: create `content/projects/<key>.md` from an existing one. Then add `<key>` to a list of `content/pages/projects.yml`: the list sets its family, its place and the size of its name. A project in no list is not displayed, and the build fails if a listed key has no file.
- **Text** is displayed as is: Markdown formatting is not rendered. The text of a job is kept but not displayed.
- **Images** need `width` and `height`. **Links** start with `https://`, or with `/` for a file of `public/`. The build fails otherwise.
- **The wheel of the Stack page** is built from the `skills` of the projects with `isDev: true`: a skill turns up as soon as a displayed project lists it. It follows the order of `projects.yml`. `shortName`, on a project or a skill, is the name written there. Its first notch, the AI tools of `workflow.yml`, counts the projects listed under `ai` in `content/pages/stack.yml`.
- **`details`** and **`missions`** are optional. The `missions` of a job are displayed; those of a project are not yet, nor are the `details`, nor the `level` of a skill.
- **Add a job**: give its file name an area, colours and sizes in `src/features/Experience/experience.module.scss`. The page is one grid, made to fit the screen. For the career block of the home page, give it a text in `content/pages/profile.yml` and a colour in `src/features/Profile/canvas/items.ts`.
- **`hidden: true`** keeps a hobby or a menu entry in the files but off the site. **`inTabs: false`** keeps a menu entry out of the tab bar of the older pages.
- **A job can also hold** `role`, sentences behind a second button next to the missions, and `before`, a title and two dates for what came before it.
- **Show the CV**: put the PDF in `public/cv-paul-emile-moreau.pdf` (the path is `cv.file` in `content/situation.yml`), then build. The home page then gets its CV block, and « Tout lire » its download button. Without the file, neither is displayed.
- **Translations** go in `<name>.en.md` or `<name>.ru.yml`, with only the fields that differ from French. A field that is not translated is displayed in French. Names of technologies stay in English. In `navigation.yml`, `stack.yml` and `skills.yml`, the languages are side by side in the same file.

The languages are listed in `src/content/locales.js`. Visitors arriving on the home page get their browser's language, or the last one they picked in the header.

## Contact form

`/api/contact` forwards messages to a Discord webhook. Set its address in the `CONTACT_WEBHOOK_URL` environment variable of the server. The address is a secret: keep it out of the repository, which is public. Without it, or if Discord fails, the page says so and the visitor's mail app opens with the message already written.

To keep spam out, a hidden field traps bots and the server forwards at most 10 messages every 10 minutes.

## Visit statistics

The browser tells `/api/visit` which pages are seen, for how long, how far they are scrolled and which links are followed. The server passes it on to [Matomo](https://matomo.org), self-hosted. Without the three variables below, or if Matomo is down, nothing is counted and the site works the same.

| Variable of the server | Value |
| --- | --- |
| `MATOMO_URL` | Address of Matomo |
| `MATOMO_SITE_ID` | Number of the site in Matomo |
| `MATOMO_TOKEN` | Token of a Matomo user with the admin right on that site. A secret: keep it out of the repository |

It is made to need no consent banner, following the [conditions of the CNIL](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience), so keep it that way: no cookie or lasting identifier, no full IP address, only the name of the site people come from, nothing after the `?` of a link, and nothing typed in the contact form. Matomo must stay in its CNIL mode. Visitors can refuse on `/legal`; Do Not Track and Global Privacy Control are respected.

## Running locally

```bash
pnpm install
pnpm dev
```

Then open [localhost:3000](http://localhost:3000).

## Author

**Polémil Moreau** — Front-end developer, freelance  
[polemil.dev](https://polemil.dev)
