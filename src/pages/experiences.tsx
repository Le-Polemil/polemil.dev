import { type InferGetStaticPropsType } from "next"

import BlocksPage from "@/components/BlocksPage"
import { getEducations, getJobs } from "@/content"
import { staticProps } from "@/content/staticProps"
import Experience from "@/features/Experience"
import { type IPageProps } from "@/types"

export default function ExperiencesPage({
  previousRoute,
  page,
  educations,
  jobs,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <BlocksPage
      headTitle={page.headTitle}
      previousRoute={previousRoute}
      background="#e9594f"
      color="#1c1917"
    >
      <Experience jobs={jobs} educations={educations} labels={page} />
    </BlocksPage>
  )
}
ExperiencesPage.hasOwnHeader = true

export const getStaticProps = staticProps("experiences", (locale) => ({
  educations: getEducations(locale),
  jobs: getJobs(locale),
}))
