import { type InferGetStaticPropsType } from "next"

import { staticProps } from "@/content/staticProps"
import { OutOfOrder } from "@/features/LostAndFound"
import { type IPageProps } from "@/types"

export default function Error500({
  previousRoute,
  page,
}: IPageProps & InferGetStaticPropsType<typeof getStaticProps>) {
  return <OutOfOrder page={page} previousRoute={previousRoute} />
}
Error500.hasOwnHeader = true

export const getStaticProps = staticProps("500")
