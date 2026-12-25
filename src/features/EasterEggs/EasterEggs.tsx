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
import { EGGS } from "./eggs"

interface IEasterEggsContext {
  found: EggKey[]
  texts?: EasterEggsTexts
  isFound: (key: EggKey) => boolean
  /** Brings a dog out of hiding, unless it was already caught. */
  reveal: (key: EggKey) => void
  openCollection: () => void
}

const EasterEggsContext = createContext<IEasterEggsContext>({
  found: [],
  isFound: () => true,
  reveal: () => {},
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
  const [out, setOut] = useState<EggKey>()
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
        dialog.addEventListener("close", () => setOut(key), { once: true })
      } else setOut(key)
    },
    [isFound]
  )

  const openCollection = useCallback(() => setIsOpen(true), [])

  // A dog that was not caught goes back into hiding with its page.
  useEffect(() => setOut(undefined), [pathname])

  // This one is about the whole site, so it is watched from here.
  const spoken = useRef(new Set<string>())
  useEffect(() => {
    if (locale) spoken.current.add(locale)
    if (spoken.current.size < LOCALES.length) return
    spoken.current = new Set()
    reveal("languages")
  }, [locale, reveal])

  const context = useMemo(
    () => ({ found, texts, isFound, reveal, openCollection }),
    [found, texts, isFound, reveal, openCollection]
  )
  const egg = EGGS.find(({ key }) => key === out)

  return (
    <EasterEggsContext.Provider value={context}>
      {children}

      {texts && (
        <MotionConfig reducedMotion="user">
          <AnimatePresence>
            {egg && (
              <HiddenDog
                key={egg.key}
                egg={egg}
                label={texts.catch}
                onEscape={() => setOut(undefined)}
                onCatch={() => {
                  setOut(undefined)
                  setSaved((keys) => [...keys, egg.key])
                }}
              />
            )}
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
