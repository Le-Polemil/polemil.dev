import type { NextApiRequest, NextApiResponse } from "next"

import { type Visit, VISIT_EVENTS } from "@/constants"
import { DEFAULT_LOCALE, LOCALES } from "@/content/locales"
import { type Locale } from "@/content/types"
import { SITE_URL } from "@/lib"

const PATH = /^\/[a-z0-9/-]{0,80}$/
const HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/
const VIEW = /^[a-z0-9]{6}$/
const MAX_LINK = 200

// For all visitors together, so that a script can't fill the database. The
// count lives in memory: it restarts with the server.
const MAX_PER_MINUTE = 300
let minute = { start: 0, count: 0 }

function isRateLimited() {
  const now = Date.now()
  if (now - minute.start >= 60_000) minute = { start: now, count: 0 }
  return ++minute.count > MAX_PER_MINUTE
}

/** Drops the end of the address: enough left for a country, not for a home. */
function getShortIp(req: NextApiRequest) {
  const forwarded = String(req.headers["x-forwarded-for"] ?? "")
  // The site is behind Cloudflare: the last address forwarded is its own.
  const ip = String(
    req.headers["cf-connecting-ip"] ?? forwarded.split(",").pop()
  )
    .trim()
    .replace(/^::ffff:/, "")
  if (/^\d+\.\d+\.\d+\.\d+$/.test(ip)) return ip.replace(/\d+$/, "0")
  if (!ip.includes(":")) return undefined
  const [start] = ip.split("::")
  return `${start.split(":").slice(0, 3).join(":")}::`
}

/** A link without what follows "?" or "#", which can name someone. */
function getCleanLink(link: unknown) {
  if (typeof link !== "string") return undefined
  try {
    const { protocol, origin, pathname } = new URL(link)
    if (!/^https?:$/.test(protocol)) return undefined
    return (origin + pathname).slice(0, MAX_LINK)
  } catch {
    return undefined
  }
}

/** What Matomo needs for this kind of visit, or nothing if it makes no sense. */
function getAction({
  type,
  source,
  link,
  event,
}: Partial<Visit>): Record<string, string> | undefined {
  switch (type) {
    case "page":
      if (!source) return {}
      return HOST.test(source) ? { urlref: `https://${source}/` } : undefined
    case "ping":
      return { ping: "1" }
    case "link": {
      const url = getCleanLink(link)
      return url ? { link: url, url } : undefined
    }
    case "event":
      return event && VISIT_EVENTS.includes(event)
        ? { e_c: "Site", e_a: event }
        : undefined
  }
}

/**
 * Passes what a visitor does on to Matomo, on the same server. Going through
 * here keeps the browser away from Matomo, and lets nothing in but what is
 * listed above: no full IP address, no page the visitor comes from, only its
 * site.
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST")
    return res.status(405).end()
  }

  const visit = (req.body ?? {}) as Partial<Visit>
  const { path, locale, view } = visit
  const isValid =
    typeof path === "string" &&
    PATH.test(path) &&
    LOCALES.includes(locale as Locale) &&
    typeof view === "string" &&
    VIEW.test(view)
  const action = isValid && getAction(visit)
  if (!action) return res.status(400).end()

  const { MATOMO_URL, MATOMO_SITE_ID, MATOMO_TOKEN } = process.env
  if (!MATOMO_URL || !MATOMO_SITE_ID || !MATOMO_TOKEN || isRateLimited()) {
    return res.status(204).end()
  }

  const ip = getShortIp(req)
  const language = String(req.headers["accept-language"] ?? "")
  const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`

  // Not awaited: the visitor never waits for the statistics.
  fetch(new URL("/matomo.php", MATOMO_URL), {
    method: "POST",
    signal: AbortSignal.timeout(5000),
    body: new URLSearchParams({
      idsite: MATOMO_SITE_ID,
      rec: "1",
      apiv: "1",
      send_image: "0",
      token_auth: MATOMO_TOKEN, // needed to give the address of the visitor
      url: SITE_URL + prefix + path,
      pv_id: view!,
      ua: String(req.headers["user-agent"] ?? ""),
      lang: language.split(/[,;]/)[0],
      ...(ip && { cip: ip }),
      ...action,
    }),
  })
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
    })
    .catch((error: Error) => console.error("Matomo failed:", error.message))

  return res.status(204).end()
}
