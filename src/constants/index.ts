export const PROFILE = "profile"
export const JOBS = "jobs"
export const PROJECTS = "projects"
export const STACK = "stack"
export const HOBBIES = "hobbies"
export const EDUCATIONS = "educations"

export const PAGE_ANIM_MS = 400

/** Time for any page to cover the previous one, block pages on mobile included. */
export const BLOCKS_ANIM_MS = 1000

/** Shared by the contact form and its API. */
export const CONTACT_MAX_LENGTHS = {
  firstname: 100,
  lastname: 100,
  email: 200,
  phone: 30,
  message: 4000, // a Discord embed description holds 4096 characters
}

/** The only actions counted by name, see /api/visit. */
export const VISIT_EVENTS = [
  "contact-sent",
  "email-copied",
  "email-link",
  "scroll-50",
  "scroll-100",
] as const

/** What the browser tells /api/visit. */
export interface Visit {
  type: "page" | "ping" | "link" | "event"
  path: string
  locale: string
  /** Drawn at random for each page seen, so that a ping finds its page. */
  view: string
  /** The site the visitor comes from: its name only. */
  source?: string
  link?: string
  event?: (typeof VISIT_EVENTS)[number]
}
