import { type InferGetStaticPropsType } from "next"

import BlocksPage from "@/components/BlocksPage"
import { getSkillWheel } from "@/content"
import { staticProps } from "@/content/staticProps"
import Stack from "@/features/Stack"
import { type IPageProps } from "@/types"

export default function StackPage({
  previousRoute,
  page,
  items,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <BlocksPage
      headTitle={page.title}
      previousRoute={previousRoute}
      background="#3b82f6"
      color="#1c1917"
    >
      <Stack page={page} items={items} />
    </BlocksPage>
  )
}
StackPage.hasOwnHeader = true

export const getStaticProps = staticProps("stack", (locale) => ({
  items: getSkillWheel(locale),
}))
