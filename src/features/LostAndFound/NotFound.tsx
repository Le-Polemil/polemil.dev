import Link from "next/link"
import { useRouter } from "next/router"
import { useEffect, useLayoutEffect, useRef, useState } from "react"

import { type Pages } from "@/content/types"
import { useEasterEggs } from "@/features/EasterEggs"
import useNavigation from "@/hooks/useNavigation"
import { DOMAIN } from "@/lib"
import Arrow from "./Arrow"
import createFilms, {
  AT_REST,
  isDog,
  MIRROR_DRAWINGS,
  THINGS,
  type ShelfState,
  type Thing,
} from "./films"
import Label from "./Label"
import css from "./lostAndFound.module.scss"
import Scene from "./Scene"

const getDrawing = (name: string) => `/images/lost-and-found/${name}.webp`
const getFilm = (thing: Thing) => getDrawing(`${thing}-film`)

const loadFilm = (thing: Thing) => {
  const image = new Image()
  image.src = getFilm(thing)
  return image.decode()
}

/** How long the bell and its notes last, in milliseconds: see the styles. */
const RING_MS = 2100
/** The dog comes once the bell has rung, not on top of it. */
const DOG_MS = 750

/** The drawings of notes.webp, side by side. */
const NOTES = 4
const NOTES_PER_RING = 3

interface INotFoundProps {
  page: Pages["404"]
  previousRoute: string
}

/**
 * The page was not handed in, but the others are on the shelves: the objects
 * are the menu.
 *
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#page-suggestions-validees
 */
export default function NotFound({ page, previousRoute }: INotFoundProps) {
  const navigation = useNavigation()
  const { texts, isFound, reveal, keep } = useEasterEggs()
  const [shelf, setShelf] = useState<ShelfState>(AT_REST)
  /** Until the films are there, the objects are still drawings. */
  const [isReady, setIsReady] = useState(false)
  const films = useRef<ReturnType<typeof createFilms>>()
  const address = useAddress()

  useEffect(() => {
    let isGone = false
    const player = createFilms(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      setShelf
    )
    films.current = player
    Promise.all(Object.values(THINGS).map(loadFilm)).then(
      () => {
        if (isGone) return
        setIsReady(true)
        player.start()
      },
      () => {} // the drawings stay still
    )
    return () => {
      isGone = true
      player.stop()
    }
  }, [])

  const enter = (thing: Thing) => isReady && films.current?.enter(thing)
  const leave = () => films.current?.leave()

  return (
    <Scene
      headTitle={page.headTitle}
      previousRoute={previousRoute}
      sign={page.counter}
      onCounter={
        <>
          <span className={css.landing} data-egg="lost" />
          <span className={css.nameplate} aria-hidden>
            Polémil
          </span>
          <Bell label={page.bell} onRing={() => reveal("lost")} />
        </>
      }
    >
      <div className={css.board}>
        <h1>
          <span className={css.code}>404</span> <span>{page.title}</span>
        </h1>
        {address && (
          <p className={css.address} title={address}>
            {address}
          </p>
        )}
      </div>

      <nav aria-label="Menu">
        <ul
          data-film={shelf.film}
          data-undone={shelf.isUndone || undefined}
          data-turned={shelf.isTurned || undefined}
        >
          {navigation.map(({ key, url, label }) => {
            const thing = THINGS[key]
            if (!thing) return null
            const isMirror = thing === "mirror"

            return (
              <li key={key} className={css.object} data-thing={thing}>
                <Link
                  href={url}
                  className={css.link}
                  onPointerEnter={({ pointerType }) =>
                    pointerType === "mouse" && enter(thing)
                  }
                  onPointerLeave={leave}
                  onFocus={() => enter(thing)}
                  onBlur={leave}
                >
                  <span className={css.thing}>
                    {(isMirror || !isReady) && (
                      <Drawing
                        className={css.drawing}
                        src={getDrawing(thing)}
                      />
                    )}
                    {isReady &&
                      (isMirror ? (
                        <span
                          className={css.glass}
                          style={{
                            backgroundImage: `url(${getFilm(thing)})`,
                            backgroundPositionX: `${(shelf.mirror * 100) / (MIRROR_DRAWINGS - 1)}%`,
                          }}
                        />
                      ) : (
                        <span className={css.film}>
                          <span>
                            <Drawing src={getFilm(thing)} />
                          </span>
                        </span>
                      ))}
                  </span>
                  <Label>{label}</Label>
                </Link>
                {isMirror &&
                  texts &&
                  isDog(shelf.mirror) &&
                  !isFound("mirror") && (
                    <Reflection
                      label={texts.catch}
                      onCatch={() => {
                        keep("mirror")
                        films.current?.catchDog()
                      }}
                    />
                  )}
              </li>
            )
          })}
        </ul>
      </nav>

      <Arrow />
      <p className={css.speech}>{page.lost}</p>
    </Scene>
  )
}

/**
 * The address the visitor asked for. Unknown until the page is in the browser:
 * it is built in advance, and is the same for all of them.
 */
function useAddress() {
  const { asPath } = useRouter()
  const [address, setAddress] = useState("")

  useEffect(() => {
    const { pathname } = window.location
    try {
      setAddress(DOMAIN + decodeURI(pathname))
    } catch {
      setAddress(DOMAIN + pathname) // a lone % sign
    }
  }, [asPath])

  return address
}

const Drawing = ({ src, className }: { src: string; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" className={className} draggable={false} />
)

/** Grishka is in the mirror, in place of the visitor: over it, a button. */
function Reflection({
  label,
  onCatch,
}: {
  label: string
  onCatch: () => void
}) {
  const ref = useRef<HTMLButtonElement>(null)

  // When she goes, the keyboard goes back to the link of the mirror.
  useLayoutEffect(() => {
    const button = ref.current!
    const link = button.previousElementSibling
    return () => {
      if (button === document.activeElement && link instanceof HTMLElement) {
        link.focus({ preventScroll: true })
      }
    }
  }, [])

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      className={css.reflection}
      onClick={onCatch}
    />
  )
}

function Bell({ label, onRing }: { label: string; onRing: () => void }) {
  /** How many times it was rung: each one plays the animation again. */
  const [count, setCount] = useState(0)
  const [isRinging, setIsRinging] = useState(false)

  const ring = useRef(onRing)
  ring.current = onRing

  useEffect(() => {
    if (!count) return
    setIsRinging(true)
    const isStill = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    const dog = setTimeout(() => ring.current(), isStill ? 0 : DOG_MS)
    const end = setTimeout(() => setIsRinging(false), RING_MS)
    return () => {
      clearTimeout(dog)
      clearTimeout(end)
    }
  }, [count])

  return (
    <button
      type="button"
      aria-label={label}
      className={css.bell}
      data-ringing={isRinging || undefined}
      onClick={() => setCount(count + 1)}
    >
      <span key={count}>
        {isRinging && <Notes count={count} />}
        <Drawing className={css.base} src={getDrawing("bell-base")} />
        <Drawing className={css.dome} src={getDrawing("bell-dome")} />
        <Drawing className={css.down} src={getDrawing("bell-down")} />
      </span>
    </button>
  )
}

/** What comes out of the bell: not the same notes from one time to the next. */
const Notes = ({ count }: { count: number }) => (
  <span className={css.notes} data-mirrored={count % 2 === 0 || undefined}>
    {Array.from({ length: NOTES_PER_RING }, (_, index) => {
      const note = (count * NOTES_PER_RING + index) % NOTES
      return (
        <span key={index}>
          <i
            style={{ backgroundPositionX: `${(note * 100) / (NOTES - 1)}%` }}
          />
        </span>
      )
    })}
  </span>
)
