import { type Router } from "next/router"
import { useEffect, useRef } from "react"

import { track, trackEvent, trackPage } from "@/lib/visits"

/** The site the visitor comes from. Its name only, never the page. */
function getSource() {
  try {
    const { hostname } = new URL(document.referrer)
    return hostname === window.location.hostname ? "" : hostname
  } catch {
    return "" // typed address, bookmark, or a site that hides itself
  }
}

/** Counts the pages seen, the time spent, the scroll and the links followed. */
export default function useVisits({ pathname, asPath, locale = "" }: Router) {
  const isError = pathname === "/404" || pathname === "/500"
  const path = isError ? pathname : asPath.split(/[?#]/)[0]
  const lastPath = useRef<string>()
  /** Furthest part of the page already counted, in percent. */
  const scrolled = useRef(0)

  useEffect(() => {
    if (lastPath.current === path) return // only the language changed
    const isFirst = lastPath.current === undefined
    lastPath.current = path
    scrolled.current = 0
    trackPage(path, locale, isFirst ? getSource() : "")
  }, [path, locale])

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") track({ type: "ping" })
    }

    const handleClick = ({ target }: MouseEvent) => {
      const link = target instanceof Element && target.closest("a")
      if (!link) return
      if (link.protocol === "mailto:") trackEvent("email-link")
      else if (link.hostname !== window.location.hostname) {
        track({ type: "link", link: link.href })
      }
    }

    // Pages scroll inside a block, so the event is caught on its way down.
    const handleScroll = ({ target }: Event) => {
      if (!(target instanceof HTMLElement)) return
      const { scrollTop, clientHeight, scrollHeight } = target
      // Small boxes and rows that slide sideways are not the page.
      if (clientHeight < window.innerHeight / 2) return
      if (scrollHeight - clientHeight < 100) return
      const percent = ((scrollTop + clientHeight) / scrollHeight) * 100
      if (percent >= 50 && scrolled.current < 50) {
        scrolled.current = 50
        trackEvent("scroll-50")
      }
      if (percent >= 99 && scrolled.current < 100) {
        scrolled.current = 100
        trackEvent("scroll-100")
      }
    }

    document.addEventListener("visibilitychange", handleVisibility)
    document.addEventListener("click", handleClick, true)
    document.addEventListener("scroll", handleScroll, true)
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility)
      document.removeEventListener("click", handleClick, true)
      document.removeEventListener("scroll", handleScroll, true)
    }
  }, [])
}
