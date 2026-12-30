import { type InferGetStaticPropsType } from "next"

import { getPage, getSituation } from "@/content"
import { staticProps } from "@/content/staticProps"
import Contact from "@/features/Contact"
import { type IPageProps } from "@/types"

export default function ContactPage({
  previousRoute,
  page,
  legalLink,
  situation,
  job,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <Contact
      page={page}
      previousRoute={previousRoute}
      legalLink={legalLink}
      situation={situation}
      job={job}
    />
  )
}
ContactPage.hasOwnHeader = true

export const getStaticProps = staticProps("contact", (locale) => ({
  legalLink: getPage("legal", locale).link,
  situation: getSituation(locale),
  // The one of the home page, which is written once.
  job: getPage("profile", locale).items.job.lines.join(" "),
}))
