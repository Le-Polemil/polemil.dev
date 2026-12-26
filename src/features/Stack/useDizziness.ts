import { useEffect, useRef, useState } from "react"

/** Notches crossed within this time make the wheel dizzy. */
const WINDOW_MS = 1500
/** At this many notches it starts to show, and at this many it is complete. */
const FROM = 3
const TO = 7
/** The entrance of the page also turns the wheel. */
const ENTRANCE_MS = 2500

/** From 0 to 1: how much too fast the wheel turns. */
export default function useDizziness(current: number) {
  const [level, setLevel] = useState(0)
  const start = useRef(0)
  const last = useRef(current)
  const moves = useRef<Array<{ time: number; notches: number }>>([])

  useEffect(() => {
    const time = performance.now()
    start.current ||= time
    const notches = Math.abs(current - last.current)
    last.current = current
    if (!notches || time - start.current < ENTRANCE_MS) return

    moves.current = [...moves.current, { time, notches }].filter(
      (move) => time - move.time < WINDOW_MS
    )
    const total = moves.current.reduce((sum, move) => sum + move.notches, 0)
    setLevel(Math.max(0, Math.min(1, (total - FROM) / (TO - FROM))))

    // It recovers once it stops.
    const timer = setTimeout(() => setLevel(0), 900)
    return () => clearTimeout(timer)
  }, [current])

  return level
}
