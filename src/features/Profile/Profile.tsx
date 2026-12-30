import { useRouter } from "next/router"
import { useEffect, useMemo, useRef } from "react"
import { useLocalStorage } from "usehooks-ts"

import { type Job, type Pages, type Situation } from "@/content/types"
import { useEasterEggs } from "@/features/EasterEggs"
import { loadPicture } from "@/features/EasterEggs/eggs"
import { BITE, getLeap } from "@/features/EasterEggs/leap"
import { AUTHOR } from "@/lib"
import createCanvas from "./canvas/canvas"
import { getBlocks, getCareerJobs } from "./canvas/items"
import { setSound } from "@/lib/sound"
import css from "./profile.module.scss"

interface IProfileProps {
  page: Pages["profile"]
  jobs: Job[]
  situation: Situation
}

/**
 * A CV to rearrange like a mockup. The canvas only runs in the browser: the
 * dialog says the same things in plain text, for everyone else.
 *
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#profile
 */
export default function Profile({ page, jobs, situation }: IProfileProps) {
  const { header, links, sections, career } = page
  const root = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const { push, prefetch } = useRouter()
  const { flee, isFound, reveal } = useEasterEggs()
  const [hasSound, setHasSound] = useLocalStorage("sound", true, {
    initializeWithValue: false,
  })
  const [lastContactId] = useLocalStorage("lastContactId", "", {
    initializeWithValue: false,
  })
  const careerJobs = useMemo(
    () => getCareerJobs(jobs, career.jobs),
    [jobs, career]
  )

  // Read by the canvas when it needs them: a change must not start it again.
  const latest = useRef({ push, flee, isFound, reveal, hasWritten: false })
  useEffect(() => {
    latest.current = {
      push,
      flee,
      isFound,
      reveal,
      hasWritten: !!lastContactId,
    }
  }, [push, flee, isFound, reveal, lastContactId])

  useEffect(() => setSound(hasSound), [hasSound])
  useEffect(() => void prefetch("/contact"), [prefetch])

  useEffect(
    () =>
      createCanvas(root.current!, {
        text: page,
        blocks: getBlocks(
          page,
          careerJobs,
          situation,
          [AUTHOR.firstname, AUTHOR.lastname],
          "/picture.jpg"
        ),
        jobs: careerJobs,
        hasWritten: () => latest.current.hasWritten,
        dog: {
          isIn: () => !latest.current.isFound("photo"),
          wake: () => loadPicture("gallop"),
          bite: (from) => ({ ...getLeap(from).bite, ms: BITE * 1000 }),
          steal: (from) => latest.current.flee(from),
          call: () => latest.current.reveal("hello"),
        },
        openContact: () => void latest.current.push("/contact"),
      }),
    [page, careerJobs, situation]
  )

  return (
    <main className={css.main}>
      <h1 className="sr-only">
        {AUTHOR.firstname} {AUTHOR.lastname}, {page.items.job.lines.join(" ")}
      </h1>

      <div className={css.actions}>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          {header.read}
        </button>
        <button type="button" onClick={() => setHasSound((on) => !on)}>
          {hasSound ? header.sound.on : header.sound.off}
        </button>
        <a href={links.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a href={links.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
      </div>

      <div ref={root} className={css.canvas} />

      <dialog
        ref={dialog}
        aria-label={header.read}
        className={css.dialog}
        // The dialog itself is only hit around its content, on the backdrop.
        onClick={(event) =>
          event.target === event.currentTarget && event.currentTarget.close()
        }
      >
        <section className={css.situation}>
          <div className={css.title}>
            <h2>{situation.title}</h2>
            <p>{page.items.job.lines.join(" ")}</p>
          </div>
          {situation.cv && (
            <a href={situation.cv.file} download className={css.download}>
              {situation.cv.download}
            </a>
          )}
          <dl>
            {Object.entries(situation.list).map(([key, { label, text }]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className={css.sheet}>
          <div className={css.sections}>
            {sections.map(({ title, list }) => (
              <Section key={title} title={title} list={list} />
            ))}
            <Section
              title={page.items.career.label}
              list={[...careerJobs].reverse()}
            />
          </div>
          <button
            type="button"
            className={css.close}
            onClick={() => dialog.current?.close()}
          >
            {header.close}
          </button>
        </div>
      </dialog>
    </main>
  )
}

interface ISectionProps {
  title: string
  list: Array<{ name: string; text: string }>
}

const Section = ({ title, list }: ISectionProps) => (
  <section>
    <h2>{title}</h2>
    <ul>
      {list.map(({ name, text }) => (
        <li key={name}>
          <strong>{name}</strong> {text}
        </li>
      ))}
    </ul>
  </section>
)
