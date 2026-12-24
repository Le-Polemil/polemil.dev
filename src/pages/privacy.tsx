import { type InferGetStaticPropsType } from "next"

import BlocksPage from "@/components/BlocksPage"
import { staticProps } from "@/content/staticProps"
import Privacy from "@/features/Privacy"
import { type IPageProps } from "@/types"

export default function PrivacyPage({
  previousRoute,
  page,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <BlocksPage
      headTitle={page.headTitle}
      previousRoute={previousRoute}
      background="#14532d"
      color="#fafaf9"
    >
      <Privacy page={page} />
    </BlocksPage>
  )
}
PrivacyPage.hasOwnHeader = true

export const getStaticProps = staticProps("privacy")
