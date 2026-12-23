import { type InferGetStaticPropsType } from "next"

import BlocksPage from "@/components/BlocksPage"
import { staticProps } from "@/content/staticProps"
import Workflow from "@/features/Workflow"
import { type IPageProps } from "@/types"

export default function HowIWork({
  previousRoute,
  page,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <BlocksPage
      headTitle={page.headTitle}
      previousRoute={previousRoute}
      background="#312e81"
      color="#fafaf9"
    >
      <Workflow page={page} />
    </BlocksPage>
  )
}
HowIWork.hasOwnHeader = true

export const getStaticProps = staticProps("workflow")
