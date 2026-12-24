import type { NextApiRequest, NextApiResponse } from "next"

import { LOCALES } from "@/content/locales"

/** Only totals, never one visitor's path: nothing here can single someone out. */
interface Day {
  date: string
  visits: number
  devices: Record<string, number>
  languages: Record<string, number>
  sources: Record<string, number>
  pages: Record<string, number>
  /** The Discord message that shows these totals, once posted. */
  messageId?: string
  timer?: NodeJS.Timeout
}

/** Wait between two updates of the message, so that it is not a live feed. */
const UPDATE_MS = 5 * 60 * 1000
const MAX_PER_MINUTE = 120
/** Beyond this many different names in a list, the next ones count as "autres". */
const MAX_NAMES = 60
const MAX_LINES = 15

const PATH = /^\/[a-z0-9/-]{0,80}$/
const HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|curl|wget/i

let day: Day | undefined
let minute = { start: 0, count: 0 }

function isRateLimited() {
  const now = Date.now()
  if (now - minute.start >= 60_000) minute = { start: now, count: 0 }
  return ++minute.count > MAX_PER_MINUTE
}

/** "2026-12-24", in France. */
const getDate = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" })

function add(totals: Record<string, number>, name: string) {
  const isKnown = name in totals || Object.keys(totals).length < MAX_NAMES
  const key = isKnown ? name : "autres"
  totals[key] = (totals[key] ?? 0) + 1
}

const byCount = (totals: Record<string, number>) =>
  Object.entries(totals).sort(([, a], [, b]) => b - a)

const inLines = (totals: Record<string, number>) =>
  byCount(totals)
    .slice(0, MAX_LINES)
    .map(([name, count]) => `${count} × \`${name}\``)
    .join("\n") || "-"

const inOneLine = (totals: Record<string, number>) =>
  byCount(totals)
    .map(([name, count]) => `${name} ${count}`)
    .join(", ") || "-"

function getMessage({ date, visits, devices, languages, sources, pages }: Day) {
  const title = new Date(date).toLocaleDateString("fr", {
    dateStyle: "full",
    timeZone: "UTC",
  })
  return {
    allowed_mentions: { parse: [] },
    embeds: [
      {
        title: `${title} : ${visits} visite${visits > 1 ? "s" : ""}`,
        fields: [
          { name: "Pages vues", value: inLines(pages) },
          { name: "Venus de", value: inLines(sources) },
          { name: "Appareils", value: inOneLine(devices), inline: true },
          { name: "Langues", value: inOneLine(languages), inline: true },
        ],
      },
    ],
  }
}

/** Posts the message of the day, then edits that same message. */
async function publish(target: Day) {
  clearTimeout(target.timer)
  target.timer = undefined

  const send = (messageId?: string) => {
    const url = new URL(process.env.VISITS_WEBHOOK_URL!)
    if (messageId) url.pathname += `/messages/${messageId}`
    else url.searchParams.set("wait", "true") // answers with the message
    return fetch(url, {
      method: messageId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify(getMessage(target)),
    })
  }

  try {
    let response = await send(target.messageId)
    // Someone deleted the message: start another one.
    if (response.status === 404 && target.messageId) response = await send()
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    target.messageId = (await response.json()).id
  } catch (error) {
    // The totals are kept: the next update sends them again.
    console.error("Visits webhook failed:", (error as Error).message)
  }
}

function getToday() {
  const date = getDate()
  if (day?.date !== date) {
    if (day?.timer) void publish(day)
    day = {
      date,
      visits: 0,
      devices: {},
      languages: {},
      sources: {},
      pages: {},
    }
  }
  return day
}

/**
 * Counts a page view in the totals of the day, shown in the Discord channel of
 * VISITS_WEBHOOK_URL. The IP address is never read, and the user agent only
 * tells phones from computers and bots: neither is kept.
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST")
    return res.status(405).end()
  }

  const { path, locale, isNew, source } = req.body ?? {}
  if (
    typeof path !== "string" ||
    !PATH.test(path) ||
    !LOCALES.includes(locale) ||
    (source && (typeof source !== "string" || !HOST.test(source)))
  ) {
    return res.status(400).end()
  }

  const userAgent = req.headers["user-agent"] ?? ""
  if (
    !process.env.VISITS_WEBHOOK_URL ||
    !userAgent ||
    BOT.test(userAgent) ||
    isRateLimited()
  ) {
    return res.status(204).end()
  }

  const today = getToday()
  add(today.pages, path)
  if (isNew === true) {
    today.visits++
    add(today.devices, /mobi|android/i.test(userAgent) ? "mobile" : "ordinateur")
    add(today.languages, locale)
    add(today.sources, source ? source.slice(0, 60) : "accès direct")
  }
  today.timer ??= setTimeout(() => void publish(today), UPDATE_MS)

  return res.status(204).end()
}
