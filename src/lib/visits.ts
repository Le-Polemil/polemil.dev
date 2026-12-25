import { type Visit } from "@/constants"

/** Tells the server what the visitor does, unless they refuse. Browser only. */

const REFUSAL = "visit-count=off"
const MAX_AGE = 60 * 60 * 24 * 395 // 13 months

export const hasRefused = () => document.cookie.split("; ").includes(REFUSAL)

/** Do Not Track or Global Privacy Control, set in the browser for every site. */
export const isRefusedByBrowser = () =>
  navigator.doNotTrack === "1" ||
  !!(navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl

export function setRefused(isRefused: boolean) {
  document.cookie = `${REFUSAL}; path=/; max-age=${
    isRefused ? MAX_AGE : 0
  }; samesite=lax`
}

/** The page being seen. */
let page: Pick<Visit, "path" | "locale" | "view"> | undefined

type Action = Pick<Visit, "type" | "source" | "link" | "event">

export function track(action: Action) {
  if (!page || hasRefused() || isRefusedByBrowser()) return
  fetch("/api/visit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    keepalive: true, // still sent when the page closes
    body: JSON.stringify({ ...page, ...action }),
  }).catch(() => {}) // a missed count is not worth an error
}

export const trackEvent = (event: Visit["event"]) =>
  track({ type: "event", event })

export function trackPage(path: string, locale: string, source: string) {
  const view = Math.random().toString(36).slice(2, 8).padEnd(6, "0")
  page = { path, locale, view }
  track({ type: "page", source })
}
