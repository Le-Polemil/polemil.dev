import { useEffect, useState } from "react"
import { useIsomorphicLayoutEffect, useReadLocalStorage } from "usehooks-ts"

import BlocksPage from "@/components/BlocksPage"
import { type Pages, type Situation } from "@/content/types"
import { AUTHOR, cN } from "@/lib"
import { setSound } from "@/lib/sound"
import css from "./contact.module.scss"
import { DEVICE_KEYS, type DeviceKey, DEVICES, isDeviceKey } from "./devices"
import { Failure } from "./parts"
import Picker from "./Picker"
import Polemil from "./Polemil"
import DRAWINGS from "./drawings"
import useContact, { ContactProvider } from "./useContact"

const STORAGE_KEY = "contact-device"

/** Never the same twice in a row. An address like /contact#minitel chooses. */
function drawDevice(): DeviceKey {
  const asked = window.location.hash.slice(1)
  if (isDeviceKey(asked)) return asked
  const last = sessionStorage.getItem(STORAGE_KEY)
  const others = DEVICE_KEYS.filter((key) => key !== last)
  return others[Math.floor(Math.random() * others.length)]
}

/** The message shortens the letters: they get smaller in three steps. */
const getSize = ({ length }: string) => (length >= 170 ? 2 : length >= 70 ? 1 : 0)

interface IContactProps {
  page: Pages["contact"]
  previousRoute: string
  /** Text of the link to the legal page. */
  legalLink: string
  situation: Situation
  /** "Lead front-end chez Elao_". */
  job: string
}

/**
 * The form is written on an old or new device, drawn at random at each visit.
 * The visitor can take another one: what is already written follows.
 *
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#page-contact
 */
export default function Contact({
  page,
  previousRoute,
  legalLink,
  situation,
  job,
}: IContactProps) {
  /** Unknown on the server, which makes the same page for everyone. */
  const [device, setDevice] = useState<DeviceKey>()
  const contact = useContact(page, device)
  const { stage, values, struck, status, isSent, mailto, cursor } = contact

  // The switch is on the home page.
  const hasSound = useReadLocalStorage<boolean>("sound", {
    initializeWithValue: false,
  })
  useEffect(() => setSound(hasSound ?? true), [hasSound])

  // Before the first paint, so that the page never shows without a device.
  useIsomorphicLayoutEffect(() => setDevice(drawDevice()), [])
  useEffect(() => {
    if (device) sessionStorage.setItem(STORAGE_KEY, device)
  }, [device])

  function pick(next: DeviceKey) {
    if (next === device) return
    setDevice(next)
    if (isSent) contact.writeAgain()
    contact.hush()
  }

  const look = device && DEVICES[device]
  const Drawing = device && DRAWINGS[device]

  return (
    <BlocksPage
      headTitle={page.title}
      previousRoute={previousRoute}
      background={look?.background ?? "#fafaf9"}
      color={look?.color ?? "#1c1917"}
      dot={look?.dot}
      className={cN(css.page, device && css[device])}
      headerClassName={css.header}
    >
      <main className={css.main}>
        <noscript>
          <a href={`mailto:${AUTHOR.email}`}>{AUTHOR.email}</a>
        </noscript>

        {look && Drawing && (
          <ContactProvider value={{ ...contact, legalLink, situation, job }}>
            <div
              ref={stage}
              className={css.stage}
              onMouseMove={({ clientX, clientY }) =>
                cursor.watch(clientX, clientY)
              }
            >
              <form
                key={device}
                noValidate
                onSubmit={contact.handleSubmit}
                className={css.form}
                aria-busy={status === "sending"}
                data-state={status}
                data-size={getSize(values.message)}
                data-chore={cursor.chore}
                data-beat={struck && struck.count % 2}
              >
                <input
                  className={css.trap}
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden
                />
                <Drawing />
              </form>

              {look.cursor && <Polemil />}
              <Picker text={page} current={device} onPick={pick} />

              <p role="alert" className="sr-only">
                {contact.problem}
              </p>
              {mailto && <Failure mailto={mailto} />}
            </div>
          </ContactProvider>
        )}
      </main>
    </BlocksPage>
  )
}
