import { type InferGetStaticPropsType } from "next"

import BlocksPage from "@/components/BlocksPage"
import { staticProps } from "@/content/staticProps"
import Legal from "@/features/Legal"
import { type IPageProps } from "@/types"

export default function LegalPage({
  previousRoute,
  page,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <BlocksPage
      headTitle={page.headTitle}
      previousRoute={previousRoute}
      background="#fafaf9"
      color="#1c1917"
      dot="#1c1917"
    >
      <Legal page={page} />
    </BlocksPage>
  )
}
LegalPage.hasOwnHeader = true

export const getStaticProps = staticProps("legal")
