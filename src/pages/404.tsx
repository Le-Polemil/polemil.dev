import { type InferGetStaticPropsType } from "next"

import { staticProps } from "@/content/staticProps"
import { NotFound } from "@/features/LostAndFound"
import { type IPageProps } from "@/types"

export default function Error404({
  previousRoute,
  page,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  return <NotFound page={page} previousRoute={previousRoute} />
}
Error404.hasOwnHeader = true

export const getStaticProps = staticProps("404")
