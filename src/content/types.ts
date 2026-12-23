import { type LOCALES } from "./locales"

export type Locale = (typeof LOCALES)[number]

/** Texts for search engines and link previews. */
export interface Site {
  title: string
  description: string
  keywords: string
}

export interface ContentImage {
  src: string
  alt?: string
  width: number
  height: number
}

export interface NavigationItem {
  key: string
  label: string
  icon: string
  url: string
}

export interface Skill {
  key: string
  name: string
  level?: string
  link?: string
}

export interface Project {
  key: string
  name: string
  subTitle?: string
  order: number
  dateInfos?: string
  link?: string
  githubLink?: string
  isPaused: boolean
  isDone: boolean
  isDev: boolean
  skills: Skill[]
  image?: ContentImage
  description: string
  details?: string
}

export interface Hobby {
  key: string
  name?: string
  order: number
  icon: string
  image?: ContentImage
  description: string
}

export interface Job {
  key: string
  title: string
  company: string
  companyDetails?: string
  dateStart: string
  /** Month and year of `dateStart`, in the language of the page. */
  startLabel: string
  dateEnd?: string
  missions?: string[]
  /** One entry per paragraph of the file. */
  story: string[]
}

export interface Education {
  key: string
  name: string
  diploma: string
  graduation: string
  /** Month and year of `graduation`, in the language of the page. */
  graduationLabel: string
  grade: string
  school: string
  city: string
  yearStart: number
  yearEnd: number
}

export interface SkillCategory {
  key: string
  name: string
  subCategories: Array<{ name: string; skills: Skill[] }>
}

/** One entry per file of content/pages. */
export interface Pages {
  profile: {
    headTitle: string
    title: string
    contactLink: string
    digest: {
      job: string
      seniority: string
      expert: string
      and: string
      specialised: string
      specialty: string
      technos: [string, string]
      degree: { before: string; name: string; after: string }
    }
    photo: { me: string; dog: string }
    langs: { fr: string; en: string; ru: string }
    stacks: { prefered: string; other: string }
    links: { cvLabel: string; cv: string; linkedin: string; github: string }
    stats: Record<
      "experience" | "projects" | "technos" | "words",
      { count: number; text: string; href: string }
    >
  }
  projects: { title: string }
  stack: { title: string }
  timeline: {
    headTitle: string
    title: string
    titleSuffix: string
    subTitle: string
    next: { title: string; button: string }
  }
  hobbies: { title: string; subTitle: string; detailPlaceholder: string }
  contact: {
    title: string
    copyEmail: string
    emailCopied: string
    mailSubject: string
    error: string
    or: string
    form: {
      title: string
      titleMobile: string
      firstname: string
      lastname: string
      email: string
      phone: string
      message: string
      submit: string
    }
    thanks: {
      message: string
      questions: string[]
      resend: string
      resendButton: string
    }
  }
  "404": { title: string; subTitle: string }
}
