// Reads the files of /content. Server only: call it from getStaticProps, so
// that a missing file or field breaks the build and not a visitor's page.
import fs from "fs"
import path from "path"
import { parse } from "yaml"

import { DEFAULT_LOCALE } from "./locales"
import {
  type ContentImage,
  type EasterEggsTexts,
  type Education,
  type Hobby,
  type Job,
  type Locale,
  type NavigationItem,
  type Pages,
  type Plural,
  type Project,
  type Skill,
  type SkillCategory,
  type Site,
  type Situation,
  type WheelItem,
} from "./types"

type Data = Record<string, any>

const ROOT = path.join(process.cwd(), "content")
const FRONT_MATTER = /^---\r?\n([\s\S]*?)^---\r?\n?([\s\S]*)$/m

const isObject = (value: unknown): value is Data =>
  typeof value === "object" && value !== null && !Array.isArray(value)

function merge(base: Data, override: Data): Data {
  const result = { ...base }
  for (const [key, value] of Object.entries(override)) {
    result[key] =
      isObject(value) && isObject(base[key]) ? merge(base[key], value) : value
  }
  return result
}

function readFile(file: string): Data | undefined {
  const fullPath = path.join(ROOT, file)
  if (!fs.existsSync(fullPath)) return undefined
  const source = fs.readFileSync(fullPath, "utf8")

  try {
    if (file.endsWith(".yml")) return parse(source) ?? {}

    const match = source.match(FRONT_MATTER)
    if (!match) throw new Error("the --- block is missing")
    const body = match[2].trim()
    return { ...parse(match[1]), ...(body && { body }) }
  } catch (error) {
    throw new Error(`content/${file}: ${(error as Error).message}`)
  }
}

function readBase(file: string): Data {
  const base = readFile(file)
  if (!base) throw new Error(`content/${file} does not exist`)
  return base
}

/** `<name>.en.md` or `<name>.ru.yml` replaces the French fields it holds. */
function read(name: string, extension: string, locale: Locale): Data {
  const base = readBase(`${name}.${extension}`)
  if (locale === DEFAULT_LOCALE) return base
  return merge(base, readFile(`${name}.${locale}.${extension}`) ?? {})
}

function readFolder(folder: string, required: string[], locale: Locale) {
  return fs
    .readdirSync(path.join(ROOT, folder))
    .filter((file) => /^[^.]+\.md$/.test(file))
    .map((file) => {
      const key = file.slice(0, -".md".length)
      const data: Data = { key, ...read(`${folder}/${key}`, "md", locale) }
      for (const field of required) {
        if (data[field] === undefined || data[field] === null) {
          throw new Error(`content/${folder}/${file}: "${field}" is missing`)
        }
      }
      checkImage(data.image, `content/${folder}/${file}`)
      checkLink(data.link, `content/${folder}/${file}`)
      checkLink(data.githubLink, `content/${folder}/${file}`)
      return data
    })
}

function checkImage(image: ContentImage | undefined, file: string) {
  if (!image) return
  if (!fs.existsSync(path.join(process.cwd(), "public", image.src))) {
    throw new Error(`${file}: the image public${image.src} does not exist`)
  }
  if (!image.width || !image.height) {
    throw new Error(`${file}: the image needs a "width" and a "height"`)
  }
}

/** Without a protocol, the browser would look for the page on this site. */
function checkLink(link: string | undefined, file: string) {
  if (link && !/^(https?:\/\/|\/)/.test(link)) {
    throw new Error(`${file}: the link "${link}" must start with https://`)
  }
}

/** A text is either a string, or one string per language. */
const text = (
  value: string | Partial<Record<Locale, string>>,
  locale: Locale
) =>
  typeof value === "string" ? value : (value[locale] ?? value[DEFAULT_LOCALE]!)

function getSkillResolver(locale: Locale) {
  const skills = readBase("skills.yml")
  return (key: string): Skill => {
    if (!skills[key]) {
      throw new Error(`The skill "${key}" is not in content/skills.yml`)
    }
    return { key, ...skills[key], name: text(skills[key].name, locale) }
  }
}

const byOrder = (a: Data, b: Data) => a.order - b.order

export function getPage<Name extends keyof Pages>(name: Name, locale: Locale) {
  return read(`pages/${name}`, "yml", locale) as Pages[Name]
}

export const getSite = (locale: Locale) => read("site", "yml", locale) as Site

/** Without its PDF in /public, the CV is null and nothing links to it. */
export function getSituation(locale: Locale): Situation {
  const { cv, ...situation } = read("situation", "yml", locale) as Situation
  const file = cv && path.join(process.cwd(), "public", cv.file)
  return { ...situation, cv: file && fs.existsSync(file) ? cv : null }
}

export const getEasterEggs = (locale: Locale) =>
  read("easter-eggs", "yml", locale) as EasterEggsTexts

export function getNavigation(locale: Locale): NavigationItem[] {
  const items = readBase("navigation.yml") as Data[]
  return items
    .filter((item) => !item.hidden)
    .map((item) => ({
      ...item,
      label: text(item.label, locale),
    })) as NavigationItem[]
}

/** The keys of content/pages/projects.yml, in the order of the page. */
function getProjectKeys({ clients, personal, articles }: Pages["projects"]) {
  const { first, apps, versions, medium, small } = personal
  return {
    clients: [...clients.large, ...clients.small],
    personal: [
      first,
      apps.key,
      ...apps.large,
      ...apps.small,
      ...versions.list.map(({ key }) => key),
      ...medium,
      ...small,
    ],
    articles: articles.list,
  }
}

/** Only the projects listed in content/pages/projects.yml, in the same order. */
export function getProjects(locale: Locale): Project[] {
  const getSkill = getSkillResolver(locale)
  const files = readFolder("projects", ["name", "subTitle", "body"], locale)
  const families = Object.entries(getProjectKeys(getPage("projects", locale)))

  return families.flatMap(([family, keys]) =>
    keys.map((key) => {
      const file = files.find((project) => project.key === key)
      if (!file) {
        throw new Error(
          `content/pages/projects.yml: content/projects/${key}.md does not exist`
        )
      }
      const { body, skills, ...project } = file
      return {
        ...project,
        family,
        skills: (skills ?? []).map(getSkill),
        description: body,
      }
    })
  ) as Project[]
}

export function getHobbies(locale: Locale): Hobby[] {
  return readFolder("hobbies", ["order", "icon"], locale)
    .filter((hobby) => !hobby.hidden)
    .sort(byOrder)
    .map(({ body, ...hobby }) => ({
      ...hobby,
      description: body ?? "",
    })) as Hobby[]
}

/** "2018-05-14" gives "mai 2018", "May 2018" or "май 2018". */
function formatMonth(date: string, locale: Locale) {
  const month = new Date(date).toLocaleDateString(locale, {
    month: "long",
    timeZone: "UTC",
  })
  return `${month} ${date.slice(0, 4)}`
}

function formatPeriod(job: Data, locale: Locale) {
  const { since, period } = getPage("experiences", locale).dates
  const label = (job.dateEnd ? period : since)
    .replace("{start}", formatMonth(job.dateStart, locale))
    .replace("{end}", job.dateEnd ? formatMonth(job.dateEnd, locale) : "")
  return `${label.charAt(0).toUpperCase()}${label.slice(1)}`
}

/** Newest first. */
export function getJobs(locale: Locale): Job[] {
  return readFolder("jobs", ["company", "dateStart"], locale)
    .sort((a, b) => b.dateStart.localeCompare(a.dateStart))
    .map(({ body, before, ...job }) => ({
      ...job,
      missions: job.missions ?? [],
      period: formatPeriod(job, locale),
      ...(before && {
        before: { title: before.title, period: formatPeriod(before, locale) },
      }),
    })) as Job[]
}

/** Newest first. */
export function getEducations(locale: Locale): Education[] {
  return readFolder(
    "educations",
    ["name", "diploma", "graduation", "yearStart"],
    locale
  ).sort((a, b) => b.yearStart - a.yearStart) as Education[]
}

export function getStack(locale: Locale): SkillCategory[] {
  const getSkill = getSkillResolver(locale)
  const categories = readBase("stack.yml") as Data[]
  return categories.map((category) => ({
    key: category.key,
    name: text(category.name, locale),
    subCategories: category.subCategories.map((subCategory: Data) => ({
      name: text(subCategory.name, locale),
      skills: subCategory.skills.map(getSkill),
    })),
  }))
}

const plural = (forms: Plural, count: number, locale: Locale) =>
  (forms[new Intl.PluralRules(locale).select(count)] ?? forms.other).replace(
    "{count}",
    String(count)
  )

/**
 * The wheel of the Stack page: the AI tools, then the technologies from the most to the
 * least used in the projects, then those that no project names.
 */
export function getSkillWheel(locale: Locale): WheelItem[] {
  const { ai, rest, projects: label, more } = getPage("stack", locale)
  const { tools } = getPage("workflow", locale)
  const techs = getStack(locale).find(({ key }) => key === "techs")!
  const projects = getProjects(locale).filter((project) => project.isDev)
  const { apps } = getPage("projects", locale).personal

  const list = new Intl.ListFormat(locale)
  const summary = (names: string[], max: number) =>
    names.length <= max + 1
      ? list.format(names)
      : `${names.slice(0, max).join(", ")} ${plural(more, names.length - max, locale)}`

  const skills = techs.subCategories
    .flatMap((subCategory) => subCategory.skills)
    .map(({ key, name, shortName = name }) => ({
      key,
      name: shortName,
      projects: projects
        .filter((project) => project.skills.some((skill) => skill.key === key))
        .map((project) => project.shortName ?? project.name),
    }))
  const others = skills
    .filter((skill) => !skill.projects.length)
    .map((skill) => skill.name)
    .sort((a, b) => a.localeCompare(b, locale))

  const getHub = (count: number) => ({
    count,
    label: plural(label, count, locale),
  })

  // The family of apps is written once, and each of its apps counts.
  const aiProjects = ai.projects.map((key) => {
    const project = projects.find((item) => item.key === key)
    if (!project) {
      throw new Error(
        `content/pages/stack.yml: "${key}" is not a project of projects.yml with isDev: true`
      )
    }
    return {
      name: project.shortName ?? project.name,
      count: key === apps.key ? 1 + apps.large.length + apps.small.length : 1,
    }
  })
  const sum = (items: typeof aiProjects) =>
    items.reduce((total, { count }) => total + count, 0)
  const aiSummary = (max: number) => {
    const names = aiProjects.map(({ name }) => name)
    return names.length <= max
      ? list.format(names)
      : `${names.slice(0, max).join(", ")} ${plural(more, sum(aiProjects.slice(max)), locale)}`
  }

  return [
    {
      key: "ai",
      name: tools.list.join(", "),
      hub: getHub(sum(aiProjects)),
      proof: aiSummary(5),
      shortProof: aiSummary(3),
    },
    ...skills
      .filter((skill) => skill.projects.length)
      .sort((a, b) => b.projects.length - a.projects.length)
      .map(({ key, name, projects: names }) => ({
        key,
        name,
        hub: getHub(names.length),
        proof: summary(names, 3),
        shortProof: summary(names, 2),
      })),
    {
      key: "rest",
      name: rest.name,
      hub: { count: others.length, label: rest.label },
      proof: others.join(", "),
      shortProof: others.join(", "),
    },
  ]
}
