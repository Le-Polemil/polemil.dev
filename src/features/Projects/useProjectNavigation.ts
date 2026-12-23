import { useRouter } from "next/router"
import { useEffect, useRef, useState } from "react"
import { useIsomorphicLayoutEffect } from "usehooks-ts"

import { type Project } from "@/content/types"
import { getProjectUrl } from "./ProjectLink"

interface IOptions {
  projects: Project[]
  /** Key of the open project, undefined on the list. */
  current?: string
  onOpen: (key: string) => void
}

const isOnProjects = (path: string) =>
  /^(\/[a-z]{2})?\/projects([/?#]|$)/.test(path)

/** "/en/projects/unaya" gives "unaya". */
const getKey = (path: string) =>
  path.split(/[?#]/)[0].split("/projects")[1].slice(1) || undefined

/**
 * Gives a name to what stays from one view to the other: the browser moves it
 * from its old place to the new one. `data-part` is set by the components, and
 * the link of a project stands for it when the list does not show more.
 */
function nameParts(root: HTMLElement, key: string) {
  const sheet = root.querySelector("dialog[open]")
  const page = root.querySelector("[data-part=page]")
  const link = Array.from(
    root.querySelectorAll<HTMLElement>(`[data-name][data-project="${key}"]`)
  ).find((element) => element.offsetParent)

  const scope =
    page ?? sheet ?? root.querySelector(`[data-preview="${key}"]`) ?? link
  const parts: Array<[Element | null | undefined, string]> = [
    [scope?.querySelector("img"), "project-image"],
    [
      page || sheet
        ? scope?.querySelector("[data-part=title]")
        : link?.querySelector("[data-part=title]"),
      "project-title",
    ],
  ]

  const named = parts.filter((part): part is [HTMLElement, string] => {
    const box = part[0]?.getBoundingClientRect()
    return !!box?.width && box.bottom > 0 && box.top < window.innerHeight
  })
  named.forEach(([element, name]) => (element.style.viewTransitionName = name))
  return () =>
    named.forEach(([element]) => (element.style.viewTransitionName = ""))
}

/** Moves between the list and the projects: address, scroll, focus and animation. */
export default function useProjectNavigation({
  projects,
  current,
  onOpen,
}: IOptions) {
  const router = useRouter()
  const root = useRef<HTMLDivElement>(null)
  const listScroll = useRef(0)
  const previous = useRef(current)

  // The entrance of the page is for visitors who come from another one.
  const [arrival] = useState(current)
  const [hasMoved, setHasMoved] = useState(false)
  const isEntering = !hasMoved && current === arrival

  function animate(to: string | undefined, update: () => Promise<unknown>) {
    const key = to ?? current
    const isStill = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (!document.startViewTransition || isStill || !key || !root.current) {
      return update()
    }

    const indexOf = (value: string) =>
      projects.findIndex((project) => project.key === value)
    const html = document.documentElement
    html.dataset.projects = !to
      ? "close"
      : !current
        ? "open"
        : indexOf(to) > indexOf(current)
          ? "next"
          : "previous"

    let clear = nameParts(root.current, key)
    const transition = document.startViewTransition(async () => {
      clear()
      await update()
      if (root.current) clear = nameParts(root.current, key)
    })
    transition.ready.catch(() => {}) // skipped, by a second click for instance
    return transition.finished.finally(() => {
      clear()
      delete html.dataset.projects
    })
  }

  const goTo = (key?: string) =>
    animate(key, () =>
      router.push(getProjectUrl(key), undefined, {
        shallow: true,
        scroll: false,
      })
    )

  // The back and forward buttons of the browser play the same animation.
  useEffect(() => {
    router.beforePopState(({ url, as, options }) => {
      const isInside =
        isOnProjects(as) &&
        isOnProjects(router.pathname) &&
        (options.locale || router.defaultLocale) === router.locale
      if (!isInside) return true

      animate(getKey(as), () =>
        router.replace(url, as, { ...options, shallow: true, scroll: false })
      )
      return false
    })
    return () => router.beforePopState(() => true)
  })

  useEffect(() => {
    if (!current) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (document.querySelector("dialog[open]")) return
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
      if (!step && event.key !== "Escape") return
      event.stopImmediatePropagation() // Arrows.tsx would leave the page
      goTo(step ? getNeighbour(projects, current, step).key : undefined)
    }
    window.addEventListener("keydown", onKeyDown, { capture: true })
    return () =>
      window.removeEventListener("keydown", onKeyDown, { capture: true })
  })

  // Each view has its own scroll. The list gets back the place it was left at.
  useIsomorphicLayoutEffect(() => {
    const scroller = root.current!.parentElement!
    if (previous.current !== current) {
      setHasMoved(true)
      scroller.scrollTop = current ? 0 : listScroll.current
      const target = current
        ? root.current!.querySelector<HTMLElement>("h1")
        : Array.from(
            root.current!.querySelectorAll<HTMLElement>(
              `[data-name][data-project="${previous.current}"]`
            )
          ).find((element) => element.offsetParent)
      target?.focus({ preventScroll: true })
      previous.current = current
    }

    if (current) {
      onOpen(current)
      return
    }
    const onScroll = () => (listScroll.current = scroller.scrollTop)
    scroller.addEventListener("scroll", onScroll, { passive: true })
    return () => scroller.removeEventListener("scroll", onScroll)
  }, [current, onOpen])

  return { root, isEntering, goTo }
}

/** The project `step` places further, going round at both ends. */
export function getNeighbour(projects: Project[], key: string, step: number) {
  const index = projects.findIndex((project) => project.key === key)
  return projects[(index + step + projects.length) % projects.length]
}
