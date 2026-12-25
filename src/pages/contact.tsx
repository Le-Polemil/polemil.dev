import { motion as m } from "framer-motion"
import { InferGetStaticPropsType } from "next"
import dynamic from "next/dynamic"
import { FormEventHandler, useEffect, useState } from "react"

import mailSentAnimation from "@/animations/mailSent.json"
import Button, { Colors } from "@/components/Button"
import PageTitle from "@/components/PageTitle"
import PageTransition from "@/components/PageTransition"
import Title from "@/components/Title"
import { getPage } from "@/content"
import { staticProps } from "@/content/staticProps"
import Feat from "@/features/Contact"
import { useEasterEggs } from "@/features/EasterEggs"
import { AUTHOR, cN } from "@/lib"
import { trackEvent } from "@/lib/visits"
import { IPageProps } from "@/types"
import Link from "next/link"
import { useRouter } from "next/router"
import { useLocalStorage } from "usehooks-ts"

const Lottie = dynamic(() => import("lottie-react"), { ssr: false })

export default function Contact({
  previousRoute,
  page,
  legalLink,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  const [showThanks, setShowThanks] = useState(false)
  /** Otherwise the thanks are those of an earlier visit. */
  const [hasJustWritten, setHasJustWritten] = useState(false)
  const router = useRouter()
  const { reveal } = useEasterEggs()
  const [lastContactId, saveLastContactId] = useLocalStorage(
    "lastContactId",
    ""
  )

  useEffect(() => {
    setShowThanks(!!lastContactId)
  }, [lastContactId])

  const [loading, setLoading] = useState(false)
  /** Set when the message could not be sent: a mail that already contains it. */
  const [mailto, setMailto] = useState<string>()

  const onSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault()
    const contact = Object.fromEntries(
      new FormData(event.currentTarget)
    ) as Record<string, string>

    setLoading(true)
    setMailto(undefined)
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contact),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const { id } = await response.json()
      trackEvent("contact-sent")
      saveLastContactId(id)
      setHasJustWritten(true)
      setShowThanks(true)
      reveal("letter")
    } catch {
      // Nothing is lost: the visitor's mail app opens with the message in it,
      // and the page says so to those who have no mail app.
      const { firstname, lastname, email, phone, message } = contact
      const subject = `${page.mailSubject} ${firstname} ${lastname}`
      const body = [message, "", email, phone].join("\n").trim()
      const url = `mailto:${AUTHOR.email}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`
      setMailto(url)
      window.location.href = url
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageTransition
      headTitle={page.title}
      previousRoute={previousRoute}
      className="page:contact bg-red-400 overflow-hidden"
    >
      <m.main
        className={cN(
          "grid gap-x-6 md:gap-x-10 gap-y-4 lg:gap-y-8 2xl:gap-y-10",
          "template-[base]",
          "h-full overflow-x-hidden overflow-y-auto 2xl:overflow-y-hidden no-scrollbar",
          "px-8 lg:px-[8vw] 2xl:px-[5rem] pb-8"
        )}
      >
        <PageTitle
          className="area-[pagetitle]"
          titleClassName="contact-title before:left-0 before:top-0"
        >
          {page.title}
        </PageTitle>

        <div className="area-[close] flex items-center ">
          <button
            onClick={router.back}
            data-helper="close"
            className={cN(
              "material-icons text-4xl lg:text-5xl 2xl:text-6xl text-stone-50",
              "masked-border before:border-blue-500"
            )}
          >
            close
          </button>
        </div>

        {!showThanks ? (
          <>
            <Button
              type="button"
              borderless
              color={Colors.BLUE}
              data-helper="copy"
              className="area-[copyBtn] justify-self-center group tooltiped overflow-visible w-full mt-4 mb-4 max-w-80"
              onClick={() => {
                void navigator.clipboard.writeText(AUTHOR.email)
                trackEvent("email-copied")
              }}
            >
              <div className="flex gap-2 items-center">
                <span className="material-icons">mail</span>
                <div className="">
                  <span className="font-rubikBold whitespace-nowrap">
                    {page.copyEmail}
                  </span>
                </div>
              </div>
              <span className="tooltip-active:bottom font-rubikReg text-base text-stone-800 ">
                {page.emailCopied}
              </span>
            </Button>

            <Title.h3
              text={page.or}
              className="area-[or] justify-self-center"
            />

            <div className="area-[form] flex flex-col gap-4">
              {mailto && (
                <p
                  role="alert"
                  className="bg-stone-50 md:mx-20 p-4 rounded-xl text-center"
                >
                  {page.error}{" "}
                  <a className="font-bold underline" href={mailto}>
                    {AUTHOR.email}
                  </a>
                </p>
              )}
              <Feat.Helper lines={page.said} hasFailed={!!mailto}>
                <Feat.Form
                  onSubmit={onSubmit}
                  loading={loading}
                  text={page.form}
                />
              </Feat.Helper>
              <Link
                href="/legal"
                className="self-center py-2 font-bold underline"
              >
                {legalLink}
              </Link>
            </div>
          </>
        ) : (
          <div className="area-[form] flex flex-col">
            <Feat.Helper
              lines={page.said}
              welcome={hasJustWritten ? "sent" : "again"}
            >
              <div
                data-egg="letter"
                className="flex flex-col gap-4 items-center bg-stone-50 md:mx-20 my-auto p-12 rounded-xl"
              >
                <Title.h1
                  className="pb-6 justify-self-center mt-auto"
                  text={`#${lastContactId} - ${page.thanks.message}`}
                />
                <div className="relative md:py-12 md:px-32 -m-4">
                  <div className="absolute inset-0 bg-indigo-200 rounded-full blur-2xl"></div>
                  <Lottie
                    animationData={mailSentAnimation}
                    className="w-[14rem] -m-4"
                  />
                </div>

                <div className=" mt-12">
                  <Title.h6
                    className="inline mr-2"
                    text={
                      page.thanks.questions[
                        Math.floor(Math.random() * page.thanks.questions.length)
                      ]
                    }
                  />
                  <Title.h6 className="inline-flex items-center gap-2 text-left">
                    {page.thanks.resend}
                    <span className="material-icons text-3xl text-indigo-500">
                      south_west
                    </span>
                  </Title.h6>
                </div>

                <div className="mb-auto">
                  <Button
                    type="button"
                    onClick={() => setShowThanks(false)}
                    text={page.thanks.resendButton}
                  />
                </div>
              </div>
            </Feat.Helper>
          </div>
        )}
      </m.main>
    </PageTransition>
  )
}

export const getStaticProps = staticProps("contact", (locale) => ({
  legalLink: getPage("legal", locale).link,
}))
