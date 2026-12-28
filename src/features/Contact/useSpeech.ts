import { useCallback, useEffect, useRef, useState } from "react"

import { type ContactLines } from "@/content/types"

export type Topic = keyof ContactLines

/** He says these once: hearing them at each visit of a field is tiring. */
const ONCE: Topic[] = ["reach", "message"]
/** The answer to a mistake, which stays until the visitor does something. */
const WARNINGS: Topic[] = [
  "badReach",
  "typo",
  "notYet",
  "firstname",
  "lastname",
  "noReach",
  "failed",
]
/** About the field just left: arriving in the next one does not hide it. */
const PARTING: Topic[] = ["badReach", "typo", "phoneOnly"]

const SILENCE_MS = 6000
const REACTION_MS = 1200
const PARTING_MS = 300

/** What Polémil says. He takes the sentences of a subject in turn. */
export default function useSpeech(said: ContactLines) {
  const [line, setLine] = useState("")
  /** The subject, for as long as he shows a reaction to it. */
  const [mood, setMood] = useState<Topic>()
  const counts = useRef<Partial<Record<Topic, number>>>({})
  const partedAt = useRef(0)
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([])

  const stopTimers = useCallback(() => timers.current.forEach(clearTimeout), [])
  useEffect(() => stopTimers, [stopTimers])

  const hush = useCallback(() => {
    stopTimers()
    setLine("")
    setMood(undefined)
  }, [stopTimers])

  /** `name` replaces `{name}`. */
  const say = useCallback(
    (topic: Topic, name = "") => {
      const isRecent = Date.now() - partedAt.current < PARTING_MS
      if (PARTING.includes(topic)) partedAt.current = Date.now()
      else if (isRecent && ONCE.includes(topic)) return

      const count = counts.current[topic] ?? 0
      if (count && ONCE.includes(topic)) return hush()
      counts.current[topic] = count + 1

      stopTimers()
      const lines = said[topic]
      setLine(lines[count % lines.length].replace("{name}", name))
      setMood(topic)
      timers.current = [setTimeout(() => setMood(undefined), REACTION_MS)]
      if (!WARNINGS.includes(topic)) {
        timers.current.push(setTimeout(() => setLine(""), SILENCE_MS))
      }
    },
    [said, hush, stopTimers]
  )

  return { line, mood, say, hush }
}
