import { type LOCALES } from "./locales"

export type Locale = (typeof LOCALES)[number]

/** Texts for search engines and link previews. */
export interface Site {
  title: string
  description: string
  keywords: string
}

/** For recruiters, on the home page and on Contact. See content/situation.yml. */
export interface Situation {
  title: string
  list: Record<
    "place" | "contract" | "remote" | "availability",
    { label: string; text: string }
  >
  /** Null as long as the PDF is not in /public. */
  cv: { file: string; label: string; format: string; download: string } | null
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
  /** False for an entry shown only in the header of the block pages. */
  inTabs?: boolean
}

export interface Skill {
  key: string
  name: string
  /** For the wheel of the Stack page, where the name is written large. */
  shortName?: string
  level?: string
  link?: string
}

export type ProjectFamily = "clients" | "personal" | "articles"

export interface Project {
  key: string
  /** The list of content/pages/projects.yml the project is in. */
  family: ProjectFamily
  name: string
  /** For the lists of projects, when the name is a sentence. */
  shortName?: string
  /** Written in small next to the name. */
  note?: string
  subTitle: string
  /** For the preview. Without it, `subTitle` or `description` is displayed. */
  summary?: string
  company?: string
  role?: string
  status?: string
  dateInfos?: string
  link?: string
  /** Replaces "Voir le site". */
  linkLabel?: string
  githubLink?: string
  isDev: boolean
  skills: Skill[]
  image?: ContentImage
  articles?: Array<{ title: string; date: string; link: string }>
  features?: { title?: string; list: string[] }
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
  /** Missing when the company name says it all, as for freelance work. */
  title?: string
  company: string
  companyDetails?: string
  dateStart: string
  dateEnd?: string
  /** "Juin 2021 à janvier 2023", in the language of the page. */
  period: string
  /** What the job title means, when it does not say it all. */
  role?: string[]
  missions: string[]
  /** What filled the gap before this job. */
  before?: { title: string; period: string }
}

export interface Education {
  key: string
  name: string
  diploma: string
  graduation: string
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

/** One notch of the wheel of the Stack page. */
export interface WheelItem {
  key: string
  name: string
  /** Written in the disc. */
  hub: { count: number; label: string }
  /** What backs the skill up, most often projects. */
  proof: string
  /** Same, short enough for one line of a phone. */
  shortProof: string
}

/** One text per plural category of the language, "other" being the fallback. */
export type Plural = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string
}

export interface WorkflowStep {
  who: Array<"me" | "ai">
  title: string
  text: string
}

/** The hidden dogs, see features/EasterEggs/eggs.ts. */
export type EggKey =
  | "ball"
  | "legal"
  | "wheel"
  | "hello"
  | "cap"
  | "versions"
  | "bark"
  | "lost"
  | "letter"
  | "photo"
  | "mirror"

export interface EasterEggsTexts {
  /** `{found}` and `{total}` stand for numbers. */
  counter: string
  title: string
  intro: string
  done: string
  catch: string
  restart: string
  close: string
  /** Read aloud in place of the name of a dog still in hiding. */
  hidden: string
  eggs: Record<EggKey, string>
}

export interface ProfileItem {
  label: string
  /** Name of the block in the code card. */
  tag: string
  /** Answer to "why this block?". */
  why: string
}

/** What Polémil says on the home page: he takes the sentences in turn. */
export type ProfileLines = Record<
  | "welcome"
  | "pitch"
  | "gasp"
  | "open"
  | "push"
  | "drop"
  | "hold"
  | "fetch"
  | "joy"
  | "whistle"
  | "busy"
  | "busted"
  | "page"
  | "tweak"
  | "check"
  | "dare"
  | "near"
  | "move"
  | "size"
  | "color"
  | "sheet"
  | "font"
  | "text"
  | "deleted"
  | "dogDeleted"
  | "photoGone"
  | "stolen"
  | "notOnDog"
  | "copy"
  | "detached"
  | "undo"
  | "resume"
  | "back"
  | "lean"
  | "contrast"
  | "yours"
  | "yield"
  | "called"
  | "thrown"
  | "onIt"
  | "catch"
  | "catchDog"
  | "bigger"
  | "tooBig"
  | "noPaint"
  | "done"
  | "around"
  | "already",
  string[]
> & {
  /** One sentence of each, in this order. */
  proud: { admire: string[]; warn: string[]; rest: string[] }
  /** One or two sentences each. */
  excuses: string[][]
  width: { wide: string[]; mid: string[]; tall: string[] }
}

/** What Polémil says on the Contact page. He takes the sentences in turn. */
export type ContactLines = Record<
  | "welcome"
  | "reach"
  | "message"
  | "job"
  | "project"
  | "long"
  /** There is a number and no e-mail. */
  | "phoneOnly"
  | "badReach"
  /** `{name}` stands for the address probably meant. */
  | "typo"
  /** The visitor is about to send, and a field is empty. */
  | "notYet"
  | "firstname"
  | "lastname"
  | "noReach"
  | "copy"
  | "failed",
  string[]
>

export type ContactField = "firstname" | "lastname" | "reach" | "message"

/** The words written on a device of the Contact page. */
type ContactDevice<Words extends string> = Record<
  "name" | "message" | "send" | Words,
  string
>

/** One entry per file of content/pages. */
export interface Pages {
  profile: {
    headTitle: string
    /** Name of the page, above it, as in a design tool. */
    page: string
    you: string
    header: { read: string; close: string; sound: { on: string; off: string } }
    links: { linkedin: string; github: string }
    items: Record<
      "name" | "photo" | "career" | "contact" | "situation" | "cv",
      ProfileItem
    > &
      Record<"job" | "method", ProfileItem & { lines: string[] }> &
      Record<"stack", ProfileItem & { title: string; text: string }>
    career: {
      title: string
      text: string
      /** By file of content/jobs. */
      jobs: Record<string, { name: string; text: string }>
    }
    sections: Array<{
      title: string
      list: Array<{ name: string; text: string }>
    }>
    hint: { mouse: string; touch: string; rewind: string }
    again: { mouse: string; touch: string }
    tools: Record<
      | "label"
      | "color"
      | "font"
      | "code"
      | "ask"
      | "duplicate"
      | "remove"
      | "format"
      | "width"
      | "undo"
      | "rewind"
      | "tidy"
      | "replay"
      | "moment"
      | "resume"
      | "contrast"
      | "askTitle"
      | "bigger"
      | "otherColor"
      | "front"
      | "why",
      string
    > & {
      colors: string[]
      formats: { wide: string; mid: string; tall: string }
    }
    code: Record<
      "background" | "color" | "font" | "size" | "copy" | "original",
      string
    >
    said: ProfileLines
  }
  projects: {
    title: string
    heading: string
    /** `{name}` stands for the name of a project. */
    labels: Record<
      | "more"
      | "moreAbout"
      | "visit"
      | "code"
      | "all"
      | "features"
      | "company"
      | "role"
      | "status"
      | "dates"
      | "skills"
      | "preview"
      | "previous"
      | "next"
      | "close",
      string
    >
    /** The projects to display, in order, by key. */
    clients: { title: string; large: string[]; small: string[] }
    personal: {
      title: string
      first: string
      apps: { key: string; large: string[]; small: string[] }
      versions: { title: string; list: Array<{ key: string; label: string }> }
      medium: string[]
      small: string[]
    }
    articles: { title: string; list: string[] }
  }
  stack: {
    title: string
    heading: string
    /** Name of the list of skills, with their number of projects. */
    counts: string
    previous: string
    next: string
    /** Keys of the projects made with AI. The first ones are written. */
    ai: { projects: string[] }
    rest: { name: string; label: string }
    projects: Plural
    /** `{count}` stands for a number. */
    more: Plural
  }
  experiences: {
    headTitle: string
    title: string
    missions: string
    /** Button of a job with a `role`. */
    role: string
    diplomas: string
    /** `{start}` and `{end}` stand for a month and a year. */
    dates: { since: string; period: string }
  }
  workflow: {
    headTitle: string
    label: string
    /** One entry per line. */
    title: string[]
    harness: { title: string; text: string }
    expertise: { title: string; text: string }
    tools: { title: string; list: string[] }
    diagram: string
    me: string
    ai: string
    /** On the steps made by AI alone. */
    reviewed: string
    steps: Record<string, WorkflowStep>
  }
  hobbies: { title: string; subTitle: string; detailPlaceholder: string }
  contact: {
    title: string
    /** `{email}` stands for the address. */
    copyEmail: string
    emailCopied: string
    mailSubject: string
    error: string
    fields: Record<ContactField, string>
    /** `{name}` stands for the first name of the visitor. */
    thanks: string
    soon: string
    again: string
    change: string
    typewriter: ContactDevice<
      "title" | "from" | "to" | "firstname" | "lastname" | "reach"
    > & {
      /** One entry per row of keys. */
      keyboard: string[]
    }
    pigeon: ContactDevice<"title">
    telegram: ContactDevice<
      | "title"
      | "words"
      | "price"
      | "free"
      | "to"
      | "recipient"
      | "text"
      | "stop"
      | "stamp"
    >
    sms: ContactDevice<
      | "title"
      | "from"
      | "to"
      | "firstname"
      | "lastname"
      | "reach"
      | "sent"
      | "network"
    >
    discord: ContactDevice<
      | "channel"
      | "topic"
      | "welcome"
      | "start"
      | "firstname"
      | "lastname"
      | "reach"
      | "fix"
      | "members"
      | "you"
      | "online"
      | "muted"
      | "reading"
      | "writing"
    > & { ask: Record<ContactField, string> }
    minitel: ContactDevice<
      | "cost"
      | "paid"
      | "firstname"
      | "lastname"
      | "reach"
      | "text"
      | "then"
      | "over"
    >
    said: ContactLines
  }
  /** Polémil highlights what is between ** ** in the texts. */
  legal: {
    headTitle: string
    /** One entry per line. */
    title: string[]
    /** Text of the link to this page. */
    link: string
    site: {
      title: string
      text: string
      host: string
      /** Name, address and phone number of the host, one per line. */
      hostDetails: string[]
    }
    count: Record<
      | "title"
      | "text"
      | "counted"
      | "refused"
      | "byBrowser"
      | "refuse"
      | "accept",
      string
    >
    form: { title: string; text: string }
    browser: { title: string; text: string }
    rights: { title: string; text: string }
  }
  "404": {
    headTitle: string
    title: string
    /** What Polémil, the lost arrow, says. */
    lost: string
    /** Written on the counter. */
    counter: string
    bell: string
  }
  "500": {
    headTitle: string
    title: string
    text: string
    retry: string
    trying: string
    /** After a new attempt. */
    still: string
    home: string
    counter: string
  }
}
