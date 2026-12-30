import { type Job, type Pages, type Situation } from "@/content/types"
import { CORAL, INDIGO, ink, INK, PAPER } from "./colors"
import { type ItemKey } from "./layouts"

/** A block of the page, as it is before anyone changes it. */
export interface Block {
  id: ItemKey
  /** Class of the block in profile.module.scss. */
  look:
    | "name"
    | "picture"
    | "job"
    | "facts"
    | "sheet"
    | "tile"
    | "career"
    | "note"
    | "cta"
  label: string
  tag: string
  why: string
  html: string
  /** Address of the picture, for the only block that has no text. */
  image?: string
  /** File that a click on the block downloads. */
  file?: string
  /** A block without a background is a text laid on the page. */
  background?: string
  color?: string
  /** Its own angle, in degrees. */
  tilt?: number
}

export interface CareerJob {
  name: string
  text: string
  color: string
  months: number
}

/** Colours of the segments of the career block, by file of content/jobs. */
const JOB_COLORS: Record<string, string> = {
  artprice: "#1d1d1f",
  pentalog: "#1f66c9",
  abbeal: "#0d5050",
  freelance: "#78716c",
  elao: "#e9594f",
}

const MONTH = 1000 * 60 * 60 * 24 * 30.4

/** Oldest first, with the length of each job. */
export function getCareerJobs(
  jobs: Job[],
  texts: Pages["profile"]["career"]["jobs"]
): CareerJob[] {
  return jobs
    .filter(({ key }) => texts[key])
    .map(({ key, dateStart, dateEnd }) => ({
      ...texts[key],
      color: JOB_COLORS[key] ?? INK,
      months: Math.round(
        (new Date(dateEnd ?? Date.now()).getTime() -
          new Date(dateStart).getTime()) /
          MONTH
      ),
    }))
    .reverse()
}

export function getBlocks(
  { items, career }: Pages["profile"],
  jobs: CareerJob[],
  situation: Situation,
  [firstname, lastname]: [string, string],
  image: string
): Block[] {
  const segments = jobs.map(
    ({ name, text, color, months }, index) =>
      `<button type="button" data-job="${index}" aria-label="${name}, ${text}" style="flex:${months};--job:${color}"></button>`
  )
  const block = (
    id: ItemKey,
    more: Omit<Block, "id" | "label" | "tag" | "why">
  ) => {
    const { label, tag, why } = items[id]
    return { id, label, tag, why, ...more }
  }

  return [
    block("name", {
      look: "name",
      html: `<b>${firstname}</b><b>${lastname}</b>`,
    }),
    block("photo", { look: "picture", html: "", image }),
    block("job", { look: "job", html: items.job.lines.join("<br>") }),
    block("situation", {
      look: "facts",
      html: `<b>${situation.title}</b><dl>${Object.values(situation.list)
        .map(({ label, text }) => `<dt>${label}</dt><dd>${text}</dd>`)
        .join("")}</dl>`,
      background: CORAL,
      color: ink(CORAL),
    }),
    // The layouts also hold without it.
    ...(situation.cv
      ? [
          block("cv", {
            look: "sheet",
            html: `<b>${situation.cv.label}</b><span>${situation.cv.format}</span>`,
            file: situation.cv.file,
            background: PAPER,
            color: INK,
            tilt: 3,
          }),
        ]
      : []),
    block("stack", {
      look: "tile",
      html: `<b>${items.stack.title}</b><span>${items.stack.text}</span>`,
      background: INDIGO,
      color: PAPER,
    }),
    block("career", {
      look: "career",
      html: `<b>${career.title}</b><span>${career.text}</span><em contenteditable="false">${segments.join("")}</em>`,
      background: "#17506b",
      color: PAPER,
    }),
    block("method", {
      look: "note",
      html: items.method.lines.join("<br>"),
      background: PAPER,
      color: INK,
      tilt: -3,
    }),
    block("contact", {
      look: "cta",
      html: items.contact.label,
      background: INK,
      color: PAPER,
    }),
  ]
}
