import { type Router } from "next/router"
import { useEffect, useRef } from "react"

import { hasRefused, isRefusedByBrowser } from "@/lib/visitCount"

/** The site the visitor comes from: its name only, never the page. */
function getSource() {
  try {
    return new URL(document.referrer).hostname
  } catch {
    return "" // typed address, bookmark, or a site that hides itself
  }
}

/**
 * Tells the server that a page is seen, for its daily totals. No identifier is
 * made or stored, so two pages seen by the same visitor can't be linked.
 */
export default function useVisitCount({ pathname, asPath, locale }: Router) {
  const path = pathname === "/404" ? pathname : asPath.split(/[?#]/)[0]
  const lastPath = useRef<string>()

  useEffect(() => {
    if (lastPath.current === path) return // only the language changed
    const isFirst = lastPath.current === undefined
    lastPath.current = path
    if (hasRefused() || isRefusedByBrowser()) return

    const source = isFirst ? getSource() : ""
    // A reload or a link opened in a new tab is not a new visit.
    const isNew = isFirst && source !== window.location.hostname

    fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({ path, locale, isNew, source: isNew ? source : "" }),
    }).catch(() => {}) // a missed count is not worth an error
  }, [path, locale])
}
