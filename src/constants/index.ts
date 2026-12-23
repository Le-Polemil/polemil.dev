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
