import { type InferGetStaticPropsType } from "next"

import { getPage } from "@/content"
import { staticProps } from "@/content/staticProps"
import Contact from "@/features/Contact"
import { type IPageProps } from "@/types"

export default function ContactPage({
  previousRoute,
  page,
  legalLink,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <Contact page={page} previousRoute={previousRoute} legalLink={legalLink} />
  )
}
ContactPage.hasOwnHeader = true

export const getStaticProps = staticProps("contact", (locale) => ({
  legalLink: getPage("legal", locale).link,
}))
