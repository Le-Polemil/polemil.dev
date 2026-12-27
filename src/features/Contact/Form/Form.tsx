import { type CSSProperties, type FormEventHandler, useState } from "react"

import Button, { Colors } from "@/components/Button"
import Inputs from "@/components/inputs"
import Title from "@/components/Title"
import { CONTACT_MAX_LENGTHS } from "@/constants"
import { type Pages } from "@/content/types"
import { useEasterEggs } from "@/features/EasterEggs"
import { cN } from "@/lib"

/** A dog answers to these, in the three languages. */
const BARK = /\b(wouf|ouaf|waf|woof|arf|bark)|гав/i

interface IForm {
  loading: boolean
  text: Pages["contact"]["form"]
  onSubmit: FormEventHandler<HTMLFormElement>
  className?: string
}
/**
 * @design https://claude.ai/artifact/4nNrae4B8PibTDkFpiUBQ1#Form.dc.html
 */
export default function Form({
  className,
  onSubmit,
  loading = false,
  text,
}: IForm) {
  const { reveal } = useEasterEggs()
  // One way to answer is enough: each makes the other optional.
  const [hasEmail, setHasEmail] = useState(false)
  const [hasPhone, setHasPhone] = useState(false)

  return (
    <form
      className={cN(
        "template-[form] z-10 grid gap-4 bg-stone-50 md:mx-20 mb-auto p-8 md:p-12 rounded-xl",
        className
      )}
      onSubmit={onSubmit}
      style={
        {
          "--color-accent": "rgb(59 130 246)",
        } as CSSProperties
      }
    >
      <Title.h1 className="area-[title] pb-6 justify-self-center">
        <span className="hidden md:inline">{text.title}</span>
        <span className="md:hidden inline">{text.titleMobile}</span>
      </Title.h1>

      <Inputs.Text
        className="area-[firstname]"
        name="firstname"
        maxLength={CONTACT_MAX_LENGTHS.firstname}
        label={`${text.firstname} *`}
        required
      />

      <Inputs.Text
        className="area-[lastname]"
        name="lastname"
        maxLength={CONTACT_MAX_LENGTHS.lastname}
        label={`${text.lastname} *`}
        required
      />

      <p id="contact-reach" className="area-[reach] font-bold -mb-2">
        {text.reach}
      </p>

      <Inputs.Text
        className="area-[email]"
        name="email"
        maxLength={CONTACT_MAX_LENGTHS.email}
        label={text.email}
        type="email"
        aria-describedby="contact-reach"
        onInput={(event) => setHasEmail(!!event.currentTarget.value.trim())}
        required={!hasPhone}
      />

      <Inputs.Text
        className="area-[phone]"
        name="phone"
        maxLength={CONTACT_MAX_LENGTHS.phone}
        label={text.phone}
        type="tel"
        aria-describedby="contact-reach"
        onInput={(event) => setHasPhone(!!event.currentTarget.value.trim())}
        required={!hasEmail}
        pattern="\+?[0-9 \(\).\-]{6,30}"
      />

      <Inputs.Area
        className="area-[message] self-stretch"
        name="message"
        maxLength={CONTACT_MAX_LENGTHS.message}
        label={text.message}
        data-egg="bark"
        onChange={(event) => BARK.test(event.target.value) && reveal("bark")}
        inputClassName="resize-none"
      />

      {/* Trap for bots: the API drops the messages that fill it. */}
      <input
        className="hidden"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
      />

      <div className="order-1 lg:order-2 2xl:order-1 flex gap-4 items-center group-hover:text-stone-50 transition-colors"></div>

      <Button
        color={Colors.BLUE}
        className="area-[submit]"
        type="submit"
        borderless
        disabled={loading}
      >
        {loading ? (
          <span className="material-icons text-3xl">pending</span>
        ) : (
          text.submit
        )}
      </Button>
    </form>
  )
}
