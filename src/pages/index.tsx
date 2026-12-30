import { type InferGetStaticPropsType } from "next"

import BlocksPage from "@/components/BlocksPage"
import { getJobs, getSituation } from "@/content"
import { staticProps } from "@/content/staticProps"
import Profile from "@/features/Profile"
import { type IPageProps } from "@/types"

export default function Home({
  previousRoute,
  page,
  jobs,
  situation,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <BlocksPage
      headTitle={page.headTitle}
      previousRoute={previousRoute}
      background="#fdba74"
      color="#292524"
    >
      <Profile page={page} jobs={jobs} situation={situation} />
    </BlocksPage>
  )
}
Home.hasOwnHeader = true

export const getStaticProps = staticProps("profile", (locale) => ({
  jobs: getJobs(locale),
  situation: getSituation(locale),
}))
