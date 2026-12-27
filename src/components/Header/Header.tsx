import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef } from "react"

import LanguageSwitcher from "@/components/LanguageSwitcher"
import Logo from "@/components/Logo"
import { Counter } from "@/features/EasterEggs"
import useNavigation, { getSection } from "@/hooks/useNavigation"
import css from "./header.module.scss"

/** Menu of the block pages, in the colours of the page. */
export default function Header() {
  const menu = useRef<HTMLDialogElement>(null)
  const closeMenu = () => menu.current?.close()

  return (
    <header className={css.header}>
      <Logo className={css.logo} />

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
          <Logo className={css.logo} />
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
