import { AnimatePresence, MotionConfig } from "framer-motion"
import { useRouter } from "next/router"
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { useLocalStorage } from "usehooks-ts"

import { LOCALES } from "@/content/locales"
import { type EasterEggsTexts, type EggKey } from "@/content/types"
import Collection from "./Collection"
import HiddenDog from "./HiddenDog"
import Thief from "./Thief"
import { EGGS, loadPicture } from "./eggs"

interface IEasterEggsContext {
  found: EggKey[]
  texts?: EasterEggsTexts
  isFound: (key: EggKey) => boolean
  /** Brings a dog out of hiding, unless it was already caught. */
  reveal: (key: EggKey) => void
  /**
   * Flóki leaps out of the photo, which was at this place in the window, and
   * runs off with the cursor. Resolves once he is caught or gone. Nothing
   * happens when he was already caught.
   */
  flee: (from: DOMRect) => Promise<void> | undefined
  openCollection: () => void
}

interface Out {
  key: EggKey
  from?: DOMRect
  onGone?: () => void
}

const EasterEggsContext = createContext<IEasterEggsContext>({
  found: [],
  isFound: () => true,
  reveal: () => {},
  flee: () => undefined,
  openCollection: () => {},
})

export const useEasterEggs = () => useContext(EasterEggsContext)

interface IEasterEggsProps {
  /** Missing on the error page of Next.js: nothing is hidden there. */
  texts?: EasterEggsTexts
  children: ReactNode
}

/** The hunt: which dogs are caught, and the one that is out. See eggs.ts. */
export default function EasterEggs({ texts, children }: IEasterEggsProps) {
  const { pathname, locale } = useRouter()
  const [saved, setSaved] = useLocalStorage<string[]>("easterEggs", [], {
    initializeWithValue: false,
  })
  const [out, setOut] = useState<Out>()
  const [isOpen, setIsOpen] = useState(false)

  const found = useMemo(
    () => EGGS.map(({ key }) => key).filter((key) => saved.includes(key)),
    [saved]
  )
  const isFound = useCallback((key: EggKey) => found.includes(key), [found])

  const reveal = useCallback(
    (key: EggKey) => {
      if (isFound(key)) return
      // Nothing can be clicked behind an open dialog: the dog waits.
      const dialog = document.querySelector("dialog[open]")
      if (dialog) {
        dialog.addEventListener("close", () => setOut({ key }), { once: true })
      } else setOut({ key })
    },
    [isFound]
  )

  const flee = useCallback(
    (from: DOMRect) =>
      isFound("photo")
        ? undefined
        : new Promise<void>((onGone) => setOut({ key: "photo", from, onGone })),
    [isFound]
  )
  // Caught, gone, or replaced by another dog.
  useEffect(() => () => out?.onGone?.(), [out])

  const openCollection = useCallback(() => setIsOpen(true), [])

  // A dog that was not caught goes back into hiding with its page.
  useEffect(() => setOut(undefined), [pathname])

  // This one is about the whole site, so it is watched from here.
  const spoken = useRef(new Set<string>())
  useEffect(() => {
    if (locale) spoken.current.add(locale)
    // She must be there from her first drawing, which is shown only once.
    if (spoken.current.size === LOCALES.length - 1)
      void loadPicture("languages-loop")
    if (spoken.current.size < LOCALES.length) return
    spoken.current = new Set()
    reveal("languages")
  }, [locale, reveal])

  const context = useMemo(
    () => ({ found, texts, isFound, reveal, flee, openCollection }),
    [found, texts, isFound, reveal, flee, openCollection]
  )
  const egg = EGGS.find(({ key }) => key === out?.key)
  const dog = egg &&
    texts && {
      label: texts.catch,
      onEscape: () => setOut(undefined),
      onCatch: () => {
        setOut(undefined)
        setSaved((keys) => [...keys, egg.key])
      },
    }

  return (
    <EasterEggsContext.Provider value={context}>
      {children}

      {texts && (
        <MotionConfig reducedMotion="user">
          <AnimatePresence>
            {dog &&
              (out?.from ? (
                <Thief key={egg.key} from={out.from} {...dog} />
              ) : (
                <HiddenDog key={egg.key} egg={egg} {...dog} />
              ))}
          </AnimatePresence>
          <p className="sr-only" aria-live="polite">
            {egg && texts.catch}
          </p>
          {isOpen && (
            <Collection
              texts={texts}
              found={found}
              onRestart={() => setSaved([])}
              onClose={() => setIsOpen(false)}
            />
          )}
        </MotionConfig>
      )}
    </EasterEggsContext.Provider>
  )
}
