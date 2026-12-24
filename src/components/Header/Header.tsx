import Link from "next/link"
import { usePathname } from "next/navigation"
import { type PointerEvent, useEffect, useRef, useState } from "react"

import LanguageSwitcher from "@/components/LanguageSwitcher"
import { Counter, useEasterEggs } from "@/features/EasterEggs"
import useNavigation, { getSection } from "@/hooks/useNavigation"
import css from "./header.module.scss"

/** Menu of the block pages, in the colours of the page. */
export default function Header() {
  const menu = useRef<HTMLDialogElement>(null)
  const closeMenu = () => menu.current?.close()

  return (
    <header className={css.header}>
      <Logo />

      <nav aria-label="Menu" className={css.nav}>
        <Links />
      </nav>
      <Counter className={css.counter} />
      <Languages className={css.languages} />

      <button
        type="button"
        aria-haspopup="dialog"
        className={css.button}
        onClick={() => menu.current?.showModal()}
      >
        Menu
      </button>

      <dialog
        ref={menu}
        aria-label="Menu"
        className={css.dialog}
        // Changing language keeps the same page: any link closes the menu.
        onClick={(event) =>
          (event.target as Element).closest("a") && closeMenu()
        }
      >
        <div className={css.dialogHeader}>
          <Logo />
          <button
            type="button"
            aria-label="Menu"
            aria-expanded="true"
            className={css.button}
            onClick={closeMenu}
          >
            <span className="material-icons">close</span>
          </button>
        </div>
        <nav className={css.dialogNav}>
          <Links />
        </nav>
        <Languages />
      </dialog>
    </header>
  )
}

/** This many visits of the pointer in this time knock the dot of the logo off. */
const SHAKES = 4
const SHAKE_MS = 2500
/** Time without the dot, before it grows back. */
const DOTLESS_MS = 6000

/**
 * The dot hops when the pointer comes. Shaken too much, it falls, and a hidden
 * dog wants it. On a touch screen, a tap on the dot is enough.
 */
function Logo() {
  const { isFound, reveal } = useEasterEggs()
  const [isOff, setIsOff] = useState(false)
  const visits = useRef<number[]>([])

  useEffect(() => {
    if (!isOff) return
    const timer = setTimeout(() => setIsOff(false), DOTLESS_MS)
    return () => clearTimeout(timer)
  }, [isOff])

  function drop() {
    reveal("ball") // reads the place of the dot, so before it goes
    setIsOff(true)
  }

  function handlePointerEnter(event: PointerEvent) {
    if (event.pointerType !== "mouse" || isOff || isFound("ball")) return
    const { timeStamp } = event
    visits.current = [
      ...visits.current.filter((visit) => timeStamp - visit < SHAKE_MS),
      timeStamp,
    ]
    if (visits.current.length < SHAKES) return
    visits.current = []
    drop()
  }

  return (
    <Link href="/" className={css.logo} onPointerEnter={handlePointerEnter}>
      Polémil
      <span
        data-egg="ball"
        className={css.dot}
        data-off={isOff || undefined}
        onClick={(event) => {
          const isTouch = window.matchMedia("(hover: none)").matches
          if (!isTouch || isOff || isFound("ball")) return
          event.preventDefault() // the link goes to the home page
          drop()
        }}
      >
        <i>.</i>
      </span>
    </Link>
  )
}

function Links() {
  const section = getSection(usePathname())

  return useNavigation().map(({ key, url, label }) => (
    <Link
      key={key}
      href={url}
      className={css.link}
      aria-current={url === section ? "page" : undefined}
    >
      {label}
    </Link>
  ))
}

const Languages = ({ className }: { className?: string }) => (
  <LanguageSwitcher
    className={className}
    linkClassName={css.link}
    currentClassName=""
  />
)
