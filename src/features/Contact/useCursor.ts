import { type RefObject, useCallback, useEffect, useRef, useState } from "react"
import { useEventCallback } from "usehooks-ts"

import { type Chore, type DeviceKey, DEVICES } from "./devices"

/** Width of the mockup, on which all the places are given. */
const MOCKUP_WIDTH = 1440
/** The arrow points to the upper left when it is not turned. */
const TIP = 131
/** Elsewhere than on the Minitel, he only leans: lying down, he looks dead. */
const MAX_LEAN = 22
/** Smaller moves are not worth a turn, in degrees. */
const STEP = 5

/** Seconds without a word before he finds something to do, then comes back. */
const BORED_S = 5
const BACK_S = 10
const TRIP_MS = 550

interface ICursorOptions {
  stage: RefObject<HTMLElement>
  device?: DeviceKey
  /** Nothing is left to watch once the message is gone. */
  isWatching: boolean
  onBored: () => void
  /** He presses a key of the device himself. */
  onStrike: (letter: string) => void
}

/** Where Polémil is, where he looks, and what he does when nobody writes. */
export default function useCursor({
  stage,
  device,
  isWatching,
  onBored,
  onStrike,
}: ICursorOptions) {
  const [place, setPlace] = useState({ x: 0, y: 0 })
  const [turn, setTurn] = useState(0)
  const [chore, setChore] = useState<Chore>()
  const isAway = useRef(false)
  const idle = useRef(0)
  const nextChore = useRef(0)
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([])

  const goHome = useCallback(() => {
    const cursor = device && DEVICES[device].cursor
    if (cursor) setPlace({ x: cursor.x, y: cursor.y })
    setTurn(0)
  }, [device])

  /** Leaves what he was doing. Tells whether he was doing something. */
  const stop = useCallback(() => {
    idle.current = 0
    if (!isAway.current) return false
    isAway.current = false
    timers.current.forEach(clearTimeout)
    setChore(undefined)
    setTurn(0)
    return true
  }, [])

  useEffect(() => {
    stop()
    nextChore.current = 0
    goHome()
    return () => timers.current.forEach(clearTimeout)
  }, [stop, goHome])

  /** Turns to a point of the window, from `from` when he is on his way there. */
  const lookAt = useCallback(
    (x: number, y: number, from?: { x: number; y: number }) => {
      const { x: ownX, y: ownY } = from ?? getEye(stage.current!, place)
      const angle = (Math.atan2(y - ownY, x - ownX) * 180) / Math.PI + TIP
      const lean = ((((angle + 180) % 360) + 360) % 360) - 180
      const next =
        device === "minitel"
          ? angle
          : Math.max(-MAX_LEAN, Math.min(MAX_LEAN, lean))
      setTurn((last) => (Math.abs(next - last) > STEP ? next : last))
    },
    [stage, device, place]
  )

  /** Comes level with an element, and looks at it. */
  const goTo = useCallback(
    (element: HTMLElement) => {
      const cursor = device && DEVICES[device].cursor
      const root = stage.current!.getBoundingClientRect()
      const box = element.getBoundingClientRect()
      const middle = box.top + box.height / 2
      const target = { x: box.left + Math.min(box.width, 160), y: middle }
      if (!cursor) return lookAt(target.x, target.y)

      const scale = root.width / MOCKUP_WIDTH
      const y = Math.max(
        cursor.from,
        Math.min(cursor.to, (middle - root.top) / scale + 20)
      )
      setPlace({ x: cursor.x, y })
      const eye = getEye(stage.current!, { x: cursor.x, y })
      lookAt(target.x, target.y, eye)
    },
    [stage, device, lookAt]
  )

  /** To call at each move of the mouse. */
  const watch = useCallback(
    (x: number, y: number) => {
      if (!isWatching) return
      // The big arrow of the Minitel never misses a move.
      if (device === "minitel") stop()
      if (!isAway.current) lookAt(x, y)
    },
    [device, isWatching, lookAt, stop]
  )

  const work = useEventCallback(() => {
    const { chores } = DEVICES[device!]
    const [next, x, y] = chores[nextChore.current++ % chores.length]
    const later = (ms: number, run: () => void) =>
      timers.current.push(setTimeout(run, TRIP_MS + ms))

    isAway.current = true
    timers.current = []
    onBored()
    setTurn(0)
    if (x !== undefined && y !== undefined) setPlace({ x, y })
    later(0, () => setChore(next))

    if (next === "type") {
      Array.from("POLEMIL").forEach((letter, i) =>
        later(50 + i * 260, () => onStrike(letter))
      )
    }
    if (next === "tap") {
      for (const ms of [0, 220, 620, 1100]) later(50 + ms, () => onStrike("E"))
    }
    if (next === "spin") {
      for (let i = 1; i <= 24; i++) later(50 + i * 90, () => setTurn(i * 15))
    }
    if (next === "wave") {
      const turns = [20, -20, 20, -20, 0]
      turns.forEach((lean, i) => later(50 + i * 200, () => setTurn(lean)))
    }
  })

  const comeBack = useEventCallback(() => {
    if (!stop()) return
    const field = document.activeElement
    if (
      field instanceof HTMLElement &&
      field.matches("input, textarea") &&
      stage.current!.contains(field)
    ) {
      goTo(field)
    } else goHome()
  })

  useEffect(() => {
    if (!device || !isWatching) return
    const canMove = window.matchMedia(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)"
    )
    const clock = setInterval(() => {
      if (!canMove.matches || document.hidden) return
      idle.current++
      if (idle.current === BORED_S) work()
      if (idle.current >= BACK_S) comeBack()
    }, 1000)
    return () => clearInterval(clock)
  }, [device, isWatching, work, comeBack])

  return { place, turn, chore, stop, goTo, goHome, watch }
}

/**
 * The middle of the arrow in the window. On the mockup when he moves freely,
 * since he may still be on his way.
 */
function getEye(stage: HTMLElement, place: { x: number; y: number }) {
  const drawn = Array.from(
    stage.querySelectorAll<HTMLElement>("[data-eye]")
  ).find((element) => element.getClientRects().length > 0)
  const isFree = window.matchMedia("(min-width: 1024px)").matches
  if (drawn && !(isFree && drawn.dataset.eye === "free")) {
    const box = drawn.getBoundingClientRect()
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  }
  const root = stage.getBoundingClientRect()
  const scale = root.width / MOCKUP_WIDTH
  return {
    x: root.left + (place.x + 12) * scale,
    y: root.top + (place.y + 12) * scale,
  }
}
